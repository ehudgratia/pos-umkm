package models

import (
	"time"

	"gorm.io/gorm"
)

type Business struct {
	ID          int64   `json:"id" gorm:"primaryKey;autoIncrement;type:bigint"`
	UserID      int64   `json:"user_id" gorm:"type:bigint;not null"`
	Name        string  `json:"name" gorm:"type:varchar(255);not null"`
	Description *string `json:"description" gorm:"type:text"`
	ImageURL    *string `json:"image_url" gorm:"type:text"`
	IsActive    bool    `json:"is_active" gorm:"type:boolean"`

	CreatedAt time.Time      `json:"created_at" gorm:"autoCreateTime"`
	UpdatedAt *time.Time     `json:"updated_at" gorm:"autoUpdateTime"`
	DeletedAt gorm.DeletedAt `json:"-" gorm:"index;type:timestamp"`

	User *User `json:"owner,omitempty" gorm:"foreignKey:UserID;references:ID"`
}

type AddBusiness struct {
	Name        string  `json:"name" validate:"required"`
	Description *string `json:"description"`
	ImageURL    *string `json:"image_url"`
}

type AddBusinessDTO struct {
	UserID      int64   `json:"user_id"`
	Name        string  `json:"name" validate:"required"`
	Description *string `json:"description"`
	ImageURL    *string `json:"image_url"`
}

type EditBusiness struct {
	Name        string  `json:"name"`
	Description *string `json:"description"`
	ImageURL    *string `json:"image_url"`
}

type EditBusinessDTO struct {
	UserID      int64   `json:"user_id"`
	Name        string  `json:"name"`
	Description *string `json:"description"`
	ImageURL    *string `json:"image_url"`
}
