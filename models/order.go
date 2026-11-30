package models

import (
	"time"

	"github.com/shopspring/decimal"
	"gorm.io/gorm"
)

const (
	OrderStatusCompleted = "completed"
	OrderStatusCancelled = "cancelled"
)

type Order struct {
	ID         int64           `json:"id" gorm:"primaryKey;autoIncrement;type:bigint"`
	BusinessID int64           `json:"business_id" gorm:"type:bigint;not null;index"`
	Total      decimal.Decimal `json:"total" gorm:"type:numeric(15,2);not null"`
	Status     string          `json:"status" gorm:"type:varchar(20);not null;default:completed;index"`

	CreatedAt time.Time      `json:"created_at" gorm:"autoCreateTime"`
	UpdatedAt *time.Time     `json:"updated_at" gorm:"autoUpdateTime"`
	DeletedAt gorm.DeletedAt `json:"-" gorm:"index;type:timestamp"`

	Business *Business   `json:"business,omitempty" gorm:"foreignKey:BusinessID;references:ID"`
	Items    []OrderItem `json:"items,omitempty" gorm:"foreignKey:OrderID;references:ID"`
}

type OrderItem struct {
	ID               int64           `json:"id" gorm:"primaryKey;autoIncrement;type:bigint"`
	OrderID          int64           `json:"order_id" gorm:"type:bigint;not null;index"`
	ProductVariantID int64           `json:"product_variant_id" gorm:"type:bigint;not null;index"`
	ProductName      string          `json:"product_name" gorm:"type:varchar(255);not null"`
	VariantName      string          `json:"variant_name" gorm:"type:varchar(255);not null"`
	Price            decimal.Decimal `json:"price" gorm:"type:numeric(15,2);not null"`
	Qty              int64           `json:"qty" gorm:"type:bigint;not null"`

	CreatedAt time.Time      `json:"created_at" gorm:"autoCreateTime"`
	UpdatedAt *time.Time     `json:"updated_at" gorm:"autoUpdateTime"`
	DeletedAt gorm.DeletedAt `json:"-" gorm:"index;type:timestamp"`

	ProductVariant *ProductVariant `json:"-" gorm:"foreignKey:ProductVariantID;references:ID"`
}

type OrderItemInput struct {
	ProductVariantID int64 `json:"product_variant_id"`
	Qty              int64 `json:"qty"`
}

type AddOrder struct {
	BusinessID int64            `json:"business_id" validate:"required" label:"business_id"`
	Items      []OrderItemInput `json:"items"`
}
