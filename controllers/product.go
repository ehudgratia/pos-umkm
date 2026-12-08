package controllers

import (
	"ehudgratia/pos-umkm/libs/general"
	"ehudgratia/pos-umkm/models"
	"ehudgratia/pos-umkm/repository"
	"errors"
	"strconv"
	"strings"

	"github.com/gofiber/fiber/v3"
	"github.com/shopspring/decimal"
)

var maxPrice = decimal.New(1, 13) // batas kolom numeric(15,2)

// validateVariants: dipakai add & edit. Trim nama in-place.
func validateVariants(variants []models.VariantInput) error {
	if len(variants) < 1 || len(variants) > 50 {
		return errors.New("Varian minimal 1 dan maksimal 50")
	}
	for i := range variants {
		v := &variants[i]
		v.Name = strings.TrimSpace(v.Name)
		switch {
		case v.Name == "" || len(v.Name) > 255:
			return errors.New("Nama varian wajib diisi (maksimal 255 karakter)")
		case v.Price == nil || v.Price.IsNegative() || v.Price.GreaterThanOrEqual(maxPrice):
			return errors.New("Harga varian wajib diisi dan harus bernilai wajar")
		case v.Qty < 0:
			return errors.New("Stok varian tidak boleh negatif")
		case v.ID != nil && (v.PrevQty == nil || *v.PrevQty < 0):
			return errors.New("prev_qty wajib diisi untuk varian yang sudah ada")
		}
	}
	return nil
}

func (c *controller) AddProduct(ctx fiber.Ctx) error {
	userID, ok := authUserID(ctx)
	if !ok {
		return ctx.Status(fiber.StatusUnauthorized).JSON(general.RespErr("Unauthorized"))
	}

	var request models.AddProduct
	if err := ctx.Bind().Body(&request); err != nil {
		return ctx.Status(fiber.StatusBadRequest).JSON(general.RespErr("Format data yang Anda kirimkan tidak valid"))
	}
	request.Name = strings.TrimSpace(request.Name)
	if err := general.ValidateStruct(request); err != nil {
		return ctx.Status(fiber.StatusUnprocessableEntity).JSON(general.RespErr(err.Error()))
	}
	if err := validateVariants(request.Variants); err != nil {
		return ctx.Status(fiber.StatusUnprocessableEntity).JSON(general.RespErr(err.Error()))
	}

	db := c.database.WithContext(ctx.RequestCtx())
	product, err := repository.NewProductRepository().Add(db, userID, request)
	if err != nil {
		return repoError(ctx, err, "produk")
	}

	return ctx.Status(fiber.StatusCreated).JSON(general.RespOk(product))
}

func (c *controller) GetListProduct(ctx fiber.Ctx) error {
	userID, ok := authUserID(ctx)
	if !ok {
		return ctx.Status(fiber.StatusUnauthorized).JSON(general.RespErr("Unauthorized"))
	}

	filter := map[string]any{}
	for _, key := range []string{"business_id", "category_id"} {
		if v := ctx.Query(key); v != "" {
			id, err := strconv.ParseInt(v, 10, 64)
			if err != nil || id < 1 {
				return ctx.Status(fiber.StatusBadRequest).JSON(general.RespErr(key + " tidak valid"))
			}
			filter[key+" = ?"] = id
		}
	}
	if name := strings.TrimSpace(ctx.Query("name")); name != "" {
		filter["name ILIKE ?"] = "%" + name + "%"
	}
	if v := ctx.Query("is_active"); v != "" {
		active, err := strconv.ParseBool(v)
		if err != nil {
			return ctx.Status(fiber.StatusBadRequest).JSON(general.RespErr("is_active harus bernilai true atau false"))
		}
		filter["is_active = ?"] = active
	}

	limit, offset := pageParams(ctx)
	db := c.database.WithContext(ctx.RequestCtx())
	products, total, err := repository.NewProductRepository().List(db, userID, filter, limit, offset)
	if err != nil {
		return serverError(ctx, err)
	}

	return ctx.Status(fiber.StatusOK).JSON(general.RespPageOk(products, total))
}

func (c *controller) GetProductDetail(ctx fiber.Ctx) error {
	userID, ok := authUserID(ctx)
	if !ok {
		return ctx.Status(fiber.StatusUnauthorized).JSON(general.RespErr("Unauthorized"))
	}
	id, err := idParam(ctx)
	if err != nil {
		return ctx.Status(fiber.StatusBadRequest).JSON(general.RespErr("ID produk tidak valid"))
	}

	db := c.database.WithContext(ctx.RequestCtx())
	product, err := repository.NewProductRepository().Get(db, id, userID)
	if err != nil {
		return repoError(ctx, err, "produk")
	}

	return ctx.Status(fiber.StatusOK).JSON(general.RespOk(product))
}

func (c *controller) EditProduct(ctx fiber.Ctx) error {
	userID, ok := authUserID(ctx)
	if !ok {
		return ctx.Status(fiber.StatusUnauthorized).JSON(general.RespErr("Unauthorized"))
	}
	id, err := idParam(ctx)
	if err != nil {
		return ctx.Status(fiber.StatusBadRequest).JSON(general.RespErr("ID produk tidak valid"))
	}

	var request models.EditProduct
	if err := ctx.Bind().Body(&request); err != nil {
		return ctx.Status(fiber.StatusBadRequest).JSON(general.RespErr("Format data yang Anda kirimkan tidak valid"))
	}
	request.Name = strings.TrimSpace(request.Name)
	if err := general.ValidateStruct(request); err != nil {
		return ctx.Status(fiber.StatusUnprocessableEntity).JSON(general.RespErr(err.Error()))
	}
	if err := validateVariants(request.Variants); err != nil {
		return ctx.Status(fiber.StatusUnprocessableEntity).JSON(general.RespErr(err.Error()))
	}

	db := c.database.WithContext(ctx.RequestCtx())
	product, err := repository.NewProductRepository().Edit(db, id, userID, request)
	if err != nil {
		return repoError(ctx, err, "produk")
	}

	return ctx.Status(fiber.StatusOK).JSON(general.RespOk(product))
}

func (c *controller) DeleteProduct(ctx fiber.Ctx) error {
	userID, ok := authUserID(ctx)
	if !ok {
		return ctx.Status(fiber.StatusUnauthorized).JSON(general.RespErr("Unauthorized"))
	}
	id, err := idParam(ctx)
	if err != nil {
		return ctx.Status(fiber.StatusBadRequest).JSON(general.RespErr("ID produk tidak valid"))
	}

	db := c.database.WithContext(ctx.RequestCtx())
	if err := repository.NewProductRepository().Delete(db, id, userID); err != nil {
		return repoError(ctx, err, "produk")
	}

	return ctx.Status(fiber.StatusOK).JSON(general.RespMsgOk("Produk berhasil dihapus"))
}
