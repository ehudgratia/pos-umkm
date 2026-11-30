package repository

import (
	"ehudgratia/pos-umkm/models"
	"errors"

	"gorm.io/gorm"
)

type categoryRepository struct{}

func NewCategoryRepository() *categoryRepository {
	return &categoryRepository{}
}

func (r *categoryRepository) Add(db *gorm.DB, userID int64, param models.AddCategory) (*models.Category, error) {
	if err := ownsBusiness(db, param.BusinessID, userID); err != nil {
		return nil, err
	}

	category := &models.Category{BusinessID: param.BusinessID, Name: param.Name}
	if err := db.Create(category).Error; err != nil {
		return nil, err
	}
	return category, nil
}

func (r *categoryRepository) List(db *gorm.DB, userID int64, filter map[string]any, limit, offset int) ([]*models.Category, int64, error) {
	var categories []*models.Category
	var total int64

	query := db.Model(&models.Category{}).Where(ownedByUser, userID)
	for key, value := range filter {
		query = query.Where(key, value)
	}
	if err := query.Count(&total).Error; err != nil {
		return nil, 0, err
	}
	if err := query.Order("name ASC").Limit(limit).Offset(offset).Find(&categories).Error; err != nil {
		return nil, 0, err
	}
	return categories, total, nil
}

func (r *categoryRepository) Get(db *gorm.DB, id, userID int64) (*models.Category, error) {
	var category models.Category
	if err := db.Where("id = ? AND "+ownedByUser, id, userID).First(&category).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, ErrDataNotFound
		}
		return nil, err
	}
	return &category, nil
}

func (r *categoryRepository) Edit(db *gorm.DB, id, userID int64, param models.EditCategory) (*models.Category, error) {
	result := db.Model(&models.Category{}).
		Where("id = ? AND "+ownedByUser, id, userID).
		Update("name", param.Name)
	if result.Error != nil {
		return nil, result.Error
	}
	if result.RowsAffected == 0 {
		return nil, ErrDataNotFound
	}
	return r.Get(db, id, userID)
}

func (r *categoryRepository) Delete(db *gorm.DB, id, userID int64) error {
	return db.Transaction(func(tx *gorm.DB) error {
		result := tx.Where("id = ? AND "+ownedByUser, id, userID).Delete(&models.Category{})
		if result.Error != nil {
			return result.Error
		}
		if result.RowsAffected == 0 {
			return ErrDataNotFound
		}
		// produk yang memakai kategori ini dilepas, bukan dihapus
		return tx.Model(&models.Product{}).Where("category_id = ?", id).Update("category_id", nil).Error
	})
}
