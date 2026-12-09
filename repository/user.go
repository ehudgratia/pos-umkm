package repository

import (
	"ehudgratia/pos-umkm/models"
	"errors"
	"strings"

	"gorm.io/gorm"
)

type userRepository struct{}

func NewUserRepository() *userRepository {
	return &userRepository{}
}

func (r *userRepository) Register(db *gorm.DB, param models.RegisterUser, passwordHash string) (*models.Users, error) {
	// cek duplikat email
	var existing models.Users
	if err := db.Where("email = ?", param.Email).First(&existing).Error; err == nil {
		return nil, ErrDuplicateEmail
	} else if !errors.Is(err, gorm.ErrRecordNotFound) {
		return nil, err
	}

	// phone kosong disimpan NULL (seperti Edit), bukan "", agar unique index tidak bentrok
	if param.Phone != nil {
		if p := strings.TrimSpace(*param.Phone); p == "" {
			param.Phone = nil
		} else {
			param.Phone = &p
		}
	}

	// cek duplikat phone
	if param.Phone != nil {
		if err := db.Where("phone = ?", *param.Phone).First(&existing).Error; err == nil {
			return nil, ErrDuplicatePhone
		} else if !errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, err
		}
	}

	user := &models.Users{
		Name:         param.Name,
		Email:        param.Email,
		Phone:        param.Phone,
		PasswordHash: passwordHash,
		IsActive:     true,
	}

	if err := db.Create(user).Error; err != nil {
		return nil, err
	}

	return user, nil
}

func (r *userRepository) FindByEmail(db *gorm.DB, email string) (*models.Users, error) {
	var user models.Users
	err := db.Where("email = ?", email).
		First(&user).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, ErrDataNotFound
		}
		return nil, err
	}
	return &user, nil
}

func (r *userRepository) Edit(db *gorm.DB, id int64, param models.EditMe) (*models.Users, error) {
	updates := map[string]any{"name": param.Name}

	if param.Phone != nil {
		phone := strings.TrimSpace(*param.Phone)
		if phone == "" {
			updates["phone"] = nil
		} else {
			var count int64
			if err := db.Model(&models.Users{}).Where("phone = ? AND id <> ?", phone, id).Count(&count).Error; err != nil {
				return nil, err
			}
			if count > 0 {
				return nil, ErrDuplicatePhone
			}
			updates["phone"] = phone
		}
	}

	result := db.Model(&models.Users{}).Where("id = ?", id).Updates(updates)
	if result.Error != nil {
		if errors.Is(result.Error, gorm.ErrDuplicatedKey) {
			return nil, ErrDuplicatePhone
		}
		return nil, result.Error
	}
	if result.RowsAffected == 0 {
		return nil, ErrDataNotFound
	}

	var user models.Users
	if err := db.First(&user, id).Error; err != nil {
		return nil, err
	}
	return &user, nil
}
