package models

import "github.com/shopspring/decimal"

type DashboardStats struct {
	TotalProductsSold int64              `json:"total_products_sold"`
	DailySales        []DailySalesFigure `json:"daily_sales"`
}

type DailySalesFigure struct {
	Day        string          `json:"day"`
	DayOfWeek  int             `json:"day_of_week"`
	Total      decimal.Decimal `json:"total"`
	OrderCount int64           `json:"order_count"`
}
