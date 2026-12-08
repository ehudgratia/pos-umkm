package models

import (
	"time"

	"github.com/shopspring/decimal"
	"gorm.io/gorm"
)

type ProductVariant struct {
	ID        int64           `json:"id" gorm:"primaryKey;autoIncrement;type:bigint"`
	ProductID int64           `json:"product_id" gorm:"type:bigint;not null;index"`
	Name      string          `json:"name" gorm:"type:varchar(255);not null"`
	Price     decimal.Decimal `json:"price" gorm:"type:numeric(15,2);not null"`
	IsActive  bool            `json:"is_active" gorm:"not null;default:true"`

	CreatedAt time.Time      `json:"created_at" gorm:"autoCreateTime"`
	UpdatedAt *time.Time     `json:"updated_at" gorm:"autoUpdateTime"`
	DeletedAt gorm.DeletedAt `json:"-" gorm:"index"`

	Product *Product `json:"product,omitempty" gorm:"foreignKey:ProductID;references:ID"`
	Stock   *Stock   `json:"stock,omitempty" gorm:"foreignKey:ProductVariantID;references:ID"`
}

type VariantInput struct {
	ID      *int64           `json:"id"`
	Name    string           `json:"name"`
	Price   *decimal.Decimal `json:"price"`
	Qty     int64            `json:"qty"`
	PrevQty *int64           `json:"prev_qty"`
}
