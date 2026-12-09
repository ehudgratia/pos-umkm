package models

import (
	"time"

	"gorm.io/gorm"
)

type Users struct {
	ID           int64   `json:"id" gorm:"primaryKey;autoIncrement;type:bigint"`
	Name         string  `json:"name" gorm:"type:varchar(255)"`
	Email        string  `json:"email" gorm:"type:varchar(255);uniqueIndex"`
	Phone        *string `json:"phone" gorm:"type:varchar(50);uniqueIndex"`
	PasswordHash string  `json:"-" gorm:"type:varchar(255)"`

	IsActive  bool           `json:"is_active" gorm:"type:boolean"`
	CreatedAt time.Time      `json:"created_at" gorm:"autoCreateTime"`
	UpdatedAt *time.Time     `json:"updated_at" gorm:"autoUpdateTime"`
	DeletedAt gorm.DeletedAt `json:"-" gorm:"index;type:timestamp"`

	Businesses []Business `json:"businesses,omitempty" gorm:"foreignKey:UserID;references:ID"`
}

type RegisterUser struct {
	Name     string  `json:"name" validate:"required"`
	Email    string  `json:"email" validate:"required"`
	Phone    *string `json:"phone"`
	Password string  `json:"password" validate:"required,password"`
}

type LoginRequest struct {
	Email    string `json:"email" validate:"required"`
	Password string `json:"password" validate:"required"`
}

type LoginResp struct {
	Token string `json:"token"`
}

type EditMe struct {
	Name  string  `json:"name" validate:"required,max=255"`
	Phone *string `json:"phone" validate:"omitempty,max=50"`
}
