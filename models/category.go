package models

import (
	"time"

	"gorm.io/gorm"
)

type Category struct {
	ID         int64  `json:"id" gorm:"primaryKey;autoIncrement;type:bigint"`
	BusinessID int64  `json:"business_id" gorm:"type:bigint;not null"`
	Name       string `json:"name" gorm:"type:varchar(255)"`

	CreatedAt time.Time      `json:"created_at" gorm:"autoCreateTime"`
	UpdatedAt *time.Time     `json:"updated_at" gorm:"autoUpdateTime"`
	DeletedAt gorm.DeletedAt `json:"-" gorm:"index;type:timestamp"`

	Business *Business `json:"business,omitempty" gorm:"foreignKey:BusinessID;references:ID"`
}

type AddCategory struct {
	BusinessID int64  `json:"business_id" validate:"required" label:"business_id"`
	Name       string `json:"name" validate:"required,max=255"`
}

type EditCategory struct {
	Name string `json:"name" validate:"required,max=255"`
}
