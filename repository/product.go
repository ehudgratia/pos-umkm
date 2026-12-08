package repository

import (
	"ehudgratia/pos-umkm/models"
	"errors"

	"gorm.io/gorm"
)

type productRepository struct{}

func NewProductRepository() *productRepository {
	return &productRepository{}
}

func withVariants(db *gorm.DB) *gorm.DB {
	return db.
		Preload("Variants", func(d *gorm.DB) *gorm.DB { return d.Order("id ASC") }).
		Preload("Variants.Stock")
}

// categoryInBusiness: kategori (jika diisi) harus milik bisnis yang sama dengan produk.
func categoryInBusiness(db *gorm.DB, categoryID *int64, businessID int64) error {
	if categoryID == nil {
		return nil
	}
	var count int64
	if err := db.Model(&models.Category{}).Where("id = ? AND business_id = ?", *categoryID, businessID).Count(&count).Error; err != nil {
		return err
	}
	if count == 0 {
		return ErrCategoryNotFound
	}
	return nil
}

func (r *productRepository) Add(db *gorm.DB, userID int64, param models.AddProduct) (*models.Product, error) {
	product := &models.Product{
		BusinessID:  param.BusinessID,
		CategoryID:  param.CategoryID,
		Name:        param.Name,
		Description: param.Description,
		ImageURL:    param.ImageURL,
		IsActive:    true,
	}
	for _, v := range param.Variants {
		product.Variants = append(product.Variants, models.ProductVariant{
			Name:     v.Name,
			Price:    *v.Price,
			IsActive: true,
			Stock:    &models.Stock{Qty: v.Qty},
		})
	}

	err := db.Transaction(func(tx *gorm.DB) error {
		if err := ownsBusiness(tx, param.BusinessID, userID); err != nil {
			return err
		}
		if err := categoryInBusiness(tx, param.CategoryID, param.BusinessID); err != nil {
			return err
		}
		return tx.Create(product).Error // product + variants + stocks dalam satu transaksi
	})
	if err != nil {
		return nil, err
	}
	return product, nil
}

func (r *productRepository) List(db *gorm.DB, userID int64, filter map[string]any, limit, offset int) ([]*models.Product, int64, error) {
	var products []*models.Product
	var total int64

	query := db.Model(&models.Product{}).Where(ownedByUser, userID)
	for key, value := range filter {
		query = query.Where(key, value)
	}
	if err := query.Count(&total).Error; err != nil {
		return nil, 0, err
	}
	if err := withVariants(query).Order("created_at DESC").Limit(limit).Offset(offset).Find(&products).Error; err != nil {
		return nil, 0, err
	}
	return products, total, nil
}

func (r *productRepository) Get(db *gorm.DB, id, userID int64) (*models.Product, error) {
	var product models.Product
	if err := withVariants(db).Where("id = ? AND "+ownedByUser, id, userID).First(&product).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, ErrDataNotFound
		}
		return nil, err
	}
	return &product, nil
}

func (r *productRepository) Edit(db *gorm.DB, id, userID int64, param models.EditProduct) (*models.Product, error) {
	err := db.Transaction(func(tx *gorm.DB) error {
		var product models.Product
		if err := tx.Where("id = ? AND "+ownedByUser, id, userID).First(&product).Error; err != nil {
			if errors.Is(err, gorm.ErrRecordNotFound) {
				return ErrDataNotFound
			}
			return err
		}
		if err := categoryInBusiness(tx, param.CategoryID, product.BusinessID); err != nil {
			return err
		}

		isActive := product.IsActive
		if param.IsActive != nil {
			isActive = *param.IsActive
		}
		err := tx.Model(&product).
			Select("CategoryID", "Name", "Description", "ImageURL", "IsActive").
			Updates(models.Product{
				CategoryID:  param.CategoryID,
				Name:        param.Name,
				Description: param.Description,
				ImageURL:    param.ImageURL,
				IsActive:    isActive,
			}).Error
		if err != nil {
			return err
		}
		return syncVariants(tx, id, param.Variants)
	})
	if err != nil {
		return nil, err
	}
	return r.Get(db, id, userID)
}

// syncVariants: ID kosong = buat baru (+stock), ID terisi = update nama/harga/qty,
// varian lama yang tidak dikirim = soft delete.
// qty hanya ditulis bila berubah dari prev_qty, dan hanya jika stok belum bergeser (penjualan paralel) -> ErrStockChanged.
func syncVariants(tx *gorm.DB, productID int64, in []models.VariantInput) error {
	var existing []models.ProductVariant
	if err := tx.Where("product_id = ?", productID).Find(&existing).Error; err != nil {
		return err
	}
	unseen := make(map[int64]bool, len(existing))
	for _, e := range existing {
		unseen[e.ID] = true
	}

	for _, v := range in {
		if v.ID == nil {
			err := tx.Create(&models.ProductVariant{
				ProductID: productID,
				Name:      v.Name,
				Price:     *v.Price,
				IsActive:  true,
				Stock:     &models.Stock{Qty: v.Qty},
			}).Error
			if err != nil {
				return err
			}
			continue
		}

		// hanya varian milik produk ini, dan tiap ID cuma boleh sekali
		if !unseen[*v.ID] {
			return ErrVariantNotFound
		}
		delete(unseen, *v.ID)

		err := tx.Model(&models.ProductVariant{}).
			Where("id = ? AND product_id = ?", *v.ID, productID).
			Updates(map[string]any{"name": v.Name, "price": *v.Price}).Error
		if err != nil {
			return err
		}
		if v.Qty == *v.PrevQty {
			continue
		}
		res := tx.Model(&models.Stock{}).
			Where("product_variant_id = ? AND COALESCE(qty, 0) = ?", *v.ID, *v.PrevQty).
			Update("qty", v.Qty)
		if res.Error != nil {
			return res.Error
		}
		if res.RowsAffected == 0 {
			return ErrStockChanged
		}
	}

	if len(unseen) == 0 {
		return nil
	}
	ids := make([]int64, 0, len(unseen))
	for id := range unseen {
		ids = append(ids, id)
	}
	return tx.Where("id IN ? AND product_id = ?", ids, productID).Delete(&models.ProductVariant{}).Error
}

func (r *productRepository) Delete(db *gorm.DB, id, userID int64) error {
	return db.Transaction(func(tx *gorm.DB) error {
		result := tx.Where("id = ? AND "+ownedByUser, id, userID).Delete(&models.Product{})
		if result.Error != nil {
			return result.Error
		}
		if result.RowsAffected == 0 {
			return ErrDataNotFound
		}
		return tx.Where("product_id = ?", id).Delete(&models.ProductVariant{}).Error
	})
}
