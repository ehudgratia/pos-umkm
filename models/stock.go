package models

import (
	"time"
)

type Stock struct {
	ID               int64 `json:"id" gorm:"primaryKey;autoIncrement;type:bigint"`
	ProductVariantID int64 `json:"product_variant_id" gorm:"type:bigint;not null;uniqueIndex"`
	Qty              int64 `json:"qty" gorm:"type:bigint"`

	CreatedAt time.Time  `json:"created_at" gorm:"autoCreateTime"`
	UpdatedAt *time.Time `json:"updated_at" gorm:"autoUpdateTime"`

	ProductVariant *ProductVariant `json:"product_variant,omitempty" gorm:"foreignKey:ProductVariantID;references:ID"`
}
