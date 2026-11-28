package controllers

import "gorm.io/gorm"

type controller struct {
	database *gorm.DB
}

func NewController(db *gorm.DB) *controller {
	return &controller{database: db}
}
