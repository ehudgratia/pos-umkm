package repository

import (
	"ehudgratia/pos-umkm/models"
	"errors"
	"fmt"
	"sort"

	"github.com/shopspring/decimal"
	"gorm.io/gorm"
)

type orderRepository struct{}

func NewOrderRepository() *orderRepository {
	return &orderRepository{}
}

var maxTotal = decimal.New(1, 13) // batas kolom numeric(15,2)

func (r *orderRepository) Add(db *gorm.DB, userID int64, param models.AddOrder) (*models.Order, error) {
	// varian yang sama dijumlahkan; urut by ID supaya urutan lock stok konsisten (anti deadlock)
	qtyByVariant := map[int64]int64{}
	for _, it := range param.Items {
		qtyByVariant[it.ProductVariantID] += it.Qty
	}
	ids := make([]int64, 0, len(qtyByVariant))
	for id := range qtyByVariant {
		ids = append(ids, id)
	}
	sort.Slice(ids, func(i, j int) bool { return ids[i] < ids[j] })

	order := &models.Order{BusinessID: param.BusinessID, Status: models.OrderStatusCompleted}

	err := db.Transaction(func(tx *gorm.DB) error {
		if err := ownsBusiness(tx, param.BusinessID, userID); err != nil {
			return err
		}

		// hanya varian aktif milik bisnis ini; harga & nama diambil dari DB, bukan dari client
		var variants []models.ProductVariant
		err := tx.Preload("Product").
			Joins("JOIN products ON products.id = product_variants.product_id AND products.deleted_at IS NULL").
			Where("product_variants.id IN ? AND product_variants.is_active = TRUE AND products.is_active = TRUE AND products.business_id = ?", ids, param.BusinessID).
			Find(&variants).Error
		if err != nil {
			return err
		}
		if len(variants) != len(ids) {
			return ErrVariantNotFound
		}
		byID := make(map[int64]models.ProductVariant, len(variants))
		for _, v := range variants {
			byID[v.ID] = v
		}

		total := decimal.Zero
		for _, id := range ids {
			v, qty := byID[id], qtyByVariant[id]

			// kurangi stok atomik: gagal bila stok kurang, tidak bisa minus walau request bersamaan
			res := tx.Model(&models.Stock{}).
				Where("product_variant_id = ? AND qty >= ?", id, qty).
				Update("qty", gorm.Expr("qty - ?", qty))
			if res.Error != nil {
				return res.Error
			}
			if res.RowsAffected == 0 {
				return fmt.Errorf("%w: %s - %s", ErrInsufficientStock, v.Product.Name, v.Name)
			}

			total = total.Add(v.Price.Mul(decimal.NewFromInt(qty)))
			order.Items = append(order.Items, models.OrderItem{
				ProductVariantID: id,
				ProductName:      v.Product.Name,
				VariantName:      v.Name,
				Price:            v.Price,
				Qty:              qty,
			})
		}
		if total.GreaterThanOrEqual(maxTotal) {
			return ErrOrderTooLarge
		}
		order.Total = total

		return tx.Create(order).Error // order + items
	})
	if err != nil {
		return nil, err
	}
	return order, nil
}

func (r *orderRepository) List(db *gorm.DB, userID int64, filter map[string]any, limit, offset int) ([]*models.Order, int64, error) {
	var orders []*models.Order
	var total int64

	query := db.Model(&models.Order{}).Where(ownedByUser, userID)
	for key, value := range filter {
		query = query.Where(key, value)
	}
	if err := query.Count(&total).Error; err != nil {
		return nil, 0, err
	}
	if err := query.Order("created_at DESC").Limit(limit).Offset(offset).Find(&orders).Error; err != nil {
		return nil, 0, err
	}
	return orders, total, nil
}

func (r *orderRepository) Get(db *gorm.DB, id, userID int64) (*models.Order, error) {
	var order models.Order
	err := db.Preload("Items", func(d *gorm.DB) *gorm.DB { return d.Order("id ASC") }).
		Where("id = ? AND "+ownedByUser, id, userID).
		First(&order).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, ErrDataNotFound
		}
		return nil, err
	}
	return &order, nil
}

// Cancel: completed -> cancelled sekali saja, stok dikembalikan. Update bersyarat status
// menjamin stok tidak dikembalikan dua kali walau request bersamaan.
func (r *orderRepository) Cancel(db *gorm.DB, id, userID int64) (*models.Order, error) {
	err := db.Transaction(func(tx *gorm.DB) error {
		order, err := r.Get(tx, id, userID)
		if err != nil {
			return err
		}

		res := tx.Model(&models.Order{}).
			Where("id = ? AND status = ?", id, models.OrderStatusCompleted).
			Update("status", models.OrderStatusCancelled)
		if res.Error != nil {
			return res.Error
		}
		if res.RowsAffected == 0 {
			return ErrOrderNotCancellable
		}

		for _, it := range order.Items { // sudah urut ID = urut varian, sama seperti saat Add
			err := tx.Model(&models.Stock{}).
				Where("product_variant_id = ?", it.ProductVariantID).
				Update("qty", gorm.Expr("COALESCE(qty, 0) + ?", it.Qty)).Error
			if err != nil {
				return err
			}
		}
		return nil
	})
	if err != nil {
		return nil, err
	}
	return r.Get(db, id, userID)
}
