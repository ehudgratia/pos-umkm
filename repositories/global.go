package repository

import (
	"errors"

	"gorm.io/gorm"
)

type globalRepository struct{}

func NewGlobalRepository() *globalRepository {
	return &globalRepository{}
}

var (
	ErrDuplicateEmail = errors.New("email already registered")
	ErrDuplicatePhone = errors.New("phone already registered")

	ErrDataNotFound    = errors.New("data not found")
	ErrInvalidPassword = errors.New("invalid email or password")
	ErrUserInactive    = errors.New("user is not active")
)

func (r *globalRepository) GetByID(db *gorm.DB, model interface{}, id int64, preload []string) error {
	query := db.Model(model)

	for _, v := range preload {
		query = query.Preload(v)
	}

	err := query.Where("id=?", id).First(model).Error
	if err != nil {
		return err
	}

	return nil
}

func (r *globalRepository) GetByIDWhere(db *gorm.DB, model interface{}, where string, args []interface{}, preload []string) error {
	query := db.Model(model)

	for _, v := range preload {
		query = query.Preload(v)
	}

	return query.Where(where, args...).First(model).Error
}

func (r *globalRepository) Delete(db *gorm.DB, model interface{}, id int64) error {
	if err := db.Where("id = ?", id).First(model).Error; err != nil {
		return err
	}

	if err := db.Delete(model).Error; err != nil {
		return err
	}

	return nil
}

func (r *globalRepository) DeleteWhere(db *gorm.DB, model interface{}, where string, args []interface{}) error {
	if err := db.Where(where, args...).First(model).Error; err != nil {
		return err
	}

	return db.Delete(model).Error
}
