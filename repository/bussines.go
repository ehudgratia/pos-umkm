package repository

import (
	"ehudgratia/pos-umkm/models"
	"errors"

	"gorm.io/gorm"
)

type businessRepository struct{}

func NewbusinessRepository() *businessRepository {
	return &businessRepository{}
}

// nameTaken: nama bisnis unik per user, tanpa membedakan huruf besar/kecil.
// Unique index DB (user_id, name) jadi pengaman kalau ada request bersamaan.
func (r *businessRepository) nameTaken(db *gorm.DB, userID int64, name string, exceptID int64) (bool, error) {
	var count int64
	err := db.Model(&models.Business{}).
		Where("user_id = ? AND LOWER(name) = LOWER(?) AND id <> ?", userID, name, exceptID).
		Count(&count).Error
	return count > 0, err
}

func (r *businessRepository) Add(db *gorm.DB, param models.AddBusinessDTO) (*models.Business, error) {
	if taken, err := r.nameTaken(db, param.UserID, param.Name, 0); err != nil {
		return nil, err
	} else if taken {
		return nil, ErrDuplicateBusiness
	}

	business := &models.Business{
		UserID:      param.UserID,
		Name:        param.Name,
		Description: param.Description,
		ImageURL:    param.ImageURL,
	}

	if err := db.Create(business).Error; err != nil {
		if errors.Is(err, gorm.ErrDuplicatedKey) {
			return nil, ErrDuplicateBusiness
		}
		return nil, err
	}

	return business, nil
}

func (r *businessRepository) List(db *gorm.DB, filter map[string]any, preload []string, sortBy string) ([]*models.Business, int64, error) {
	var business []*models.Business
	var total int64

	query := db.Model(&models.Business{})

	for key, value := range filter {
		if value == nil {
			query = query.Where(key)
		} else {
			query = query.Where(key, value)
		}
	}
	if err := query.Count(&total).Error; err != nil {
		return nil, 0, err
	}

	for _, v := range preload {
		query = query.Preload(v, func(db *gorm.DB) *gorm.DB {
			return db.Unscoped()
		})
	}

	if err := query.Order(sortBy).Find(&business).Error; err != nil {
		return nil, 0, err
	}

	return business, total, nil
}

func (r *businessRepository) Edit(db *gorm.DB, id int64, param models.EditBusinessDTO) (*models.Business, error) {
	var business models.Business
	if err := db.Where("id = ? AND user_id = ?", id, param.UserID).First(&business).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, ErrDataNotFound
		}
		return nil, err
	}

	updates := map[string]any{}
	if param.Name != "" {
		if taken, err := r.nameTaken(db, param.UserID, param.Name, id); err != nil {
			return nil, err
		} else if taken {
			return nil, ErrDuplicateBusiness
		}
		updates["name"] = param.Name
	}
	if param.Description != nil {
		updates["description"] = param.Description
	}
	if param.ImageURL != nil {
		updates["image_url"] = param.ImageURL
	}

	if len(updates) == 0 {
		return &business, nil
	}

	if err := db.Model(&business).Updates(updates).Error; err != nil {
		if errors.Is(err, gorm.ErrDuplicatedKey) {
			return nil, ErrDuplicateBusiness
		}
		return nil, err
	}

	if err := db.First(&business, id).Error; err != nil {
		return nil, err
	}
	return &business, nil
}

func (r *businessRepository) Delete(db *gorm.DB, id, userID int64) error {
	result := db.Where("id = ? AND user_id = ?", id, userID).Delete(&models.Business{})
	if result.Error != nil {
		return result.Error
	}
	if result.RowsAffected == 0 {
		return ErrDataNotFound
	}
	return nil
}
