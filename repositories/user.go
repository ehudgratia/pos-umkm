package repository

import (
	"ehudgratia/pos-umkm/models"
	"errors"

	"gorm.io/gorm"
)

type userRepository struct{}

func NewUserRepository() *userRepository {
	return &userRepository{}
}

func (r *userRepository) Register(db *gorm.DB, param models.RegisterUser, passwordHash string) (*models.User, error) {
	// cek duplikat email
	var existing models.User
	if err := db.Where("email = ?", param.Email).First(&existing).Error; err == nil {
		return nil, ErrDuplicateEmail
	} else if !errors.Is(err, gorm.ErrRecordNotFound) {
		return nil, err
	}

	// cek duplikat phone
	if param.Phone != nil && *param.Phone != "" {
		if err := db.Where("phone = ?", *param.Phone).First(&existing).Error; err == nil {
			return nil, ErrDuplicatePhone
		} else if !errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, err
		}
	}

	user := &models.User{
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

func (r *userRepository) FindByEmail(db *gorm.DB, email string) (*models.User, error) {
	var user models.User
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
