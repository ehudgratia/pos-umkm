package models

import (
	"time"

	"gorm.io/gorm"
)

type Business struct {
	ID          int64   `json:"id" gorm:"primaryKey;autoIncrement;type:bigint"`
	UserID      int64   `json:"user_id" gorm:"type:bigint;not null;uniqueIndex:idx_businesses_user_name,where:deleted_at IS NULL"`
	Name        string  `json:"name" gorm:"type:varchar(255);not null;uniqueIndex:idx_businesses_user_name,where:deleted_at IS NULL"`
	Description *string `json:"description" gorm:"type:text"`
	ImageURL    *string `json:"image_url" gorm:"type:text"`
	IsActive    bool    `json:"is_active" gorm:"type:boolean;default:true"`

	CreatedAt time.Time      `json:"created_at" gorm:"autoCreateTime"`
	UpdatedAt *time.Time     `json:"updated_at" gorm:"autoUpdateTime"`
	DeletedAt gorm.DeletedAt `json:"-" gorm:"index;type:timestamp"`

	User *Users `json:"owner,omitempty" gorm:"foreignKey:UserID;references:ID"`
}

type AddBusiness struct {
	Name        string  `json:"name" validate:"required,max=255"`
	Description *string `json:"description"`
	ImageURL    *string `json:"image_url" validate:"omitempty,http_url,max=2048"`
}

type AddBusinessDTO struct {
	UserID      int64   `json:"user_id"`
	Name        string  `json:"name" validate:"required"`
	Description *string `json:"description"`
	ImageURL    *string `json:"image_url"`
}

type EditBusiness struct {
	Name        string  `json:"name" validate:"max=255"`
	Description *string `json:"description"`
	ImageURL    *string `json:"image_url" validate:"omitempty,http_url,max=2048"`
}

type EditBusinessDTO struct {
	UserID      int64   `json:"user_id"`
	Name        string  `json:"name"`
	Description *string `json:"description"`
	ImageURL    *string `json:"image_url"`
}
