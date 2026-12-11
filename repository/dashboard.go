package repository

import (
	"ehudgratia/pos-umkm/models"

	"github.com/shopspring/decimal"
	"gorm.io/gorm"
)

type dashboardRepository struct{}

func NewDashboardRepository() *dashboardRepository {
	return &dashboardRepository{}
}

func (r *dashboardRepository) GetStats(db *gorm.DB, userID int64, categoryID, productID *int64, businessID *int64) (*models.DashboardStats, error) {
	if businessID != nil {
		if err := ownsBusiness(db, *businessID, userID); err != nil {
			return nil, err
		}
	}

	if categoryID != nil {
		query := db.Model(&models.Category{}).
			Where("id = ? AND "+ownedByUser, *categoryID, userID)
		if businessID != nil {
			query = query.Where("business_id = ?", *businessID)
		}
		var count int64
		if err := query.Count(&count).Error; err != nil {
			return nil, err
		}
		if count == 0 {
			return nil, ErrCategoryNotFound
		}
	}

	if productID != nil {
		query := db.Model(&models.Product{}).
			Where("id = ? AND "+ownedByUser, *productID, userID)
		if businessID != nil {
			query = query.Where("business_id = ?", *businessID)
		}
		if categoryID != nil {
			query = query.Where("category_id = ?", *categoryID)
		}
		var count int64
		if err := query.Count(&count).Error; err != nil {
			return nil, err
		}
		if count == 0 {
			return nil, ErrDataNotFound
		}
	}

	var stats models.DashboardStats
	filterSQL := ""
	filterArgs := []any{models.OrderStatusCompleted, userID}
	if businessID != nil {
		filterSQL += " AND businesses.id = ?"
		filterArgs = append(filterArgs, *businessID)
	}
	if categoryID != nil {
		filterSQL += " AND products.category_id = ?"
		filterArgs = append(filterArgs, *categoryID)
	}
	if productID != nil {
		filterSQL += " AND products.id = ?"
		filterArgs = append(filterArgs, *productID)
	}

	// Get total products qty purchased (sum of quantities from completed orders)
	var totalQty int64
	err := db.Model(&models.OrderItem{}).
		Joins("JOIN orders ON orders.id = order_items.order_id AND orders.deleted_at IS NULL").
		Joins("JOIN businesses ON businesses.id = orders.business_id AND businesses.deleted_at IS NULL").
		Joins("JOIN product_variants ON product_variants.id = order_items.product_variant_id").
		Joins("JOIN products ON products.id = product_variants.product_id").
		Where("orders.status = ? AND businesses.user_id = ?"+filterSQL, filterArgs...).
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
				COALESCE(SUM(order_items.price * order_items.qty), 0) as total,
				COUNT(DISTINCT orders.id) as order_count
			FROM orders
			JOIN businesses ON businesses.id = orders.business_id AND businesses.deleted_at IS NULL
			JOIN order_items ON order_items.order_id = orders.id AND order_items.deleted_at IS NULL
			JOIN product_variants ON product_variants.id = order_items.product_variant_id
			JOIN products ON products.id = product_variants.product_id
			WHERE orders.status = ? AND businesses.user_id = ? AND orders.deleted_at IS NULL` + filterSQL + `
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

	err = db.Raw(query, filterArgs...).Scan(&dailySales).Error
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
