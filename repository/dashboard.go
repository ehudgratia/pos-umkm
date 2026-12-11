package repository

import (
	"ehudgratia/pos-umkm/models"
	"gorm.io/gorm"
	"github.com/shopspring/decimal"
)

type dashboardRepository struct{}

func NewDashboardRepository() *dashboardRepository {
	return &dashboardRepository{}
}

func (r *dashboardRepository) GetStats(db *gorm.DB, userID int64) (*models.DashboardStats, error) {
	var stats models.DashboardStats

	// Get total products qty purchased (sum of quantities from completed orders)
	var totalQty int64
	err := db.Model(&models.OrderItem{}).
		Joins("JOIN orders ON orders.id = order_items.order_id AND orders.deleted_at IS NULL").
		Where("orders.status = ? AND "+ownedByUser, models.OrderStatusCompleted, userID).
		Select("COALESCE(SUM(order_items.qty), 0)").
		Scan(&totalQty).Error
	if err != nil {
		return nil, err
	}
	stats.TotalProductsSold = totalQty

	// Get daily sales figures for the last 7 days (Monday through Sunday)
	// We'll use a CTE to generate days of week and left join with orders
	type dailySalesRaw struct {
		DayOfWeek  int             `gorm:"column:day_of_week"`
		DayName    string          `gorm:"column:day_name"`
		Total      decimal.Decimal `gorm:"column:total"`
		OrderCount int64           `gorm:"column:order_count"`
	}

	var dailySales []dailySalesRaw

	// Generate series of 0-6 for days of week (0=Sunday, 1=Monday, ..., 6=Saturday)
	// PostgreSQL: generate_series(0, 6)
	// MySQL: recursive CTE
	// Using raw SQL for cross-database compatibility
	query := `
		WITH days AS (
			SELECT 0 as day_of_week, 'Sunday' as day_name
			UNION ALL SELECT 1, 'Monday'
			UNION ALL SELECT 2, 'Tuesday'
			UNION ALL SELECT 3, 'Wednesday'
			UNION ALL SELECT 4, 'Thursday'
			UNION ALL SELECT 5, 'Friday'
			UNION ALL SELECT 6, 'Saturday'
		),
		order_sales AS (
			SELECT
				EXTRACT(DOW FROM orders.created_at)::int as day_of_week,
				COALESCE(SUM(orders.total), 0) as total,
				COUNT(DISTINCT orders.id) as order_count
			FROM orders
			JOIN businesses ON businesses.id = orders.business_id AND businesses.deleted_at IS NULL
			WHERE orders.status = ? AND businesses.user_id = ?
			GROUP BY EXTRACT(DOW FROM orders.created_at)
		)
		SELECT
			d.day_of_week,
			d.day_name,
			COALESCE(os.total, 0) as total,
			COALESCE(os.order_count, 0) as order_count
		FROM days d
		LEFT JOIN order_sales os ON os.day_of_week = d.day_of_week
		ORDER BY d.day_of_week
	`

	err = db.Raw(query, models.OrderStatusCompleted, userID).Scan(&dailySales).Error
	if err != nil {
		return nil, err
	}

	stats.DailySales = make([]models.DailySalesFigure, len(dailySales))
	for i, ds := range dailySales {
		stats.DailySales[i] = models.DailySalesFigure{
			Day:        ds.DayName,
			DayOfWeek:  ds.DayOfWeek,
			Total:      ds.Total,
			OrderCount: ds.OrderCount,
		}
	}

	return &stats, nil
}