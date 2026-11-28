package models

import (
	"time"

	"gorm.io/gorm"
)

type Product struct {
	ID          int64   `json:"id" gorm:"primaryKey;autoIncrement;type:bigint"`
	BusinessID  int64   `json:"business_id" gorm:"type:bigint;not null"`
	CategoryID  *int64  `json:"category_id" gorm:"type:bigint"`
	Name        string  `json:"name" gorm:"type:varchar(255)"`
	Description *string `json:"description" gorm:"type:text"`
	ImageURL    *string `json:"image_url" gorm:"type:text"`
	IsActive    bool    `json:"is_active" gorm:"not null;default:true"`

	CreatedAt time.Time      `json:"created_at" gorm:"autoCreateTime"`
	UpdatedAt *time.Time     `json:"updated_at" gorm:"autoUpdateTime"`
	DeletedAt gorm.DeletedAt `json:"-" gorm:"index;type:timestamp"`

	Category *Category        `json:"category,omitempty" gorm:"foreignKey:CategoryID;references:ID"`
	Variants []ProductVariant `json:"variants,omitempty" gorm:"foreignKey:ProductID;references:ID"`
}
