package repository

import (
	"ehudgratia/pos-umkm/models"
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

	ErrDuplicateBusiness = errors.New("business name already used")
	ErrBusinessNotFound  = errors.New("business not found")
	ErrCategoryNotFound  = errors.New("category not found")
	ErrVariantNotFound   = errors.New("variant not found")

	ErrInsufficientStock   = errors.New("stok tidak mencukupi")
	ErrStockChanged        = errors.New("stok berubah sejak data dimuat, muat ulang lalu coba lagi")
	ErrOrderNotCancellable = errors.New("pesanan sudah dibatalkan")
	ErrOrderTooLarge       = errors.New("total pesanan terlalu besar")
)

const ownedByUser = "business_id IN (SELECT id FROM businesses WHERE user_id = ? AND deleted_at IS NULL)"

func ownsBusiness(db *gorm.DB, businessID, userID int64) error {
	var count int64
	if err := db.Model(&models.Business{}).Where("id = ? AND user_id = ?", businessID, userID).Count(&count).Error; err != nil {
		return err
	}
	if count == 0 {
		return ErrBusinessNotFound
	}
	return nil
}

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
