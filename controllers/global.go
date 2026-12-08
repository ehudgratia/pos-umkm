package controllers

import (
	"ehudgratia/pos-umkm/libs/general"
	"ehudgratia/pos-umkm/repository"
	"errors"
	"log"
	"strconv"

	"github.com/gofiber/fiber/v3"
	"gorm.io/gorm"
)

type controller struct {
	database *gorm.DB
}

func NewController(db *gorm.DB) *controller {
	return &controller{database: db}
}

// authUserID: user_id selalu dari JWT (diisi middleware UserAuthorize), tidak pernah dari body/query.
func authUserID(ctx fiber.Ctx) (int64, bool) {
	userID, ok := ctx.Locals("user_id").(int64)
	return userID, ok && userID > 0
}

func idParam(ctx fiber.Ctx) (int64, error) {
	id, err := strconv.ParseInt(ctx.Params("id"), 10, 64)
	if err != nil || id < 1 {
		return 0, errors.New("invalid ID")
	}
	return id, nil
}

// pageParams: default 20 per halaman, maksimal 100.
func pageParams(ctx fiber.Ctx) (limit, offset int) {
	limit, _ = strconv.Atoi(ctx.Query("limit"))
	page, _ := strconv.Atoi(ctx.Query("page"))
	if limit < 1 || limit > 100 {
		limit = 20
	}
	if page < 1 {
		page = 1
	}
	return limit, (page - 1) * limit
}

// serverError: detail error hanya masuk log, tidak dikirim ke client.
func serverError(ctx fiber.Ctx, err error) error {
	log.Printf("ERROR %s %s: %v", ctx.Method(), ctx.Path(), err)
	return ctx.Status(fiber.StatusInternalServerError).JSON(general.RespErr("Internal server error"))
}

// repoError: data milik user lain dan data yang tidak ada dibalas sama (404) agar ID tidak bisa di-enumerasi.
func repoError(ctx fiber.Ctx, err error, entity string) error {
	switch {
	case errors.Is(err, repository.ErrStockChanged):
		return ctx.Status(fiber.StatusConflict).JSON(general.RespErr(err.Error()))
	case errors.Is(err, repository.ErrDataNotFound):
	case errors.Is(err, repository.ErrBusinessNotFound):
		entity = "bisnis"
	case errors.Is(err, repository.ErrCategoryNotFound):
		entity = "kategori"
	case errors.Is(err, repository.ErrVariantNotFound):
		entity = "varian"
	default:
		return serverError(ctx, err)
	}
	return ctx.Status(fiber.StatusNotFound).JSON(general.RespErr("Data " + entity + " tidak ditemukan"))
}
