package controllers

import (
	"ehudgratia/pos-umkm/libs/general"
	"ehudgratia/pos-umkm/models"
	"ehudgratia/pos-umkm/repository"
	"strconv"
	"strings"

	"github.com/gofiber/fiber/v3"
)

func (c *controller) AddCategory(ctx fiber.Ctx) error {
	userID, ok := authUserID(ctx)
	if !ok {
		return ctx.Status(fiber.StatusUnauthorized).JSON(general.RespErr("Unauthorized"))
	}

	var request models.AddCategory
	if err := ctx.Bind().Body(&request); err != nil {
		return ctx.Status(fiber.StatusBadRequest).JSON(general.RespErr("Format data yang Anda kirimkan tidak valid"))
	}
	request.Name = strings.TrimSpace(request.Name)
	if err := general.ValidateStruct(request); err != nil {
		return ctx.Status(fiber.StatusUnprocessableEntity).JSON(general.RespErr(err.Error()))
	}

	db := c.database.WithContext(ctx.RequestCtx())
	category, err := repository.NewCategoryRepository().Add(db, userID, request)
	if err != nil {
		return repoError(ctx, err, "kategori")
	}

	return ctx.Status(fiber.StatusCreated).JSON(general.RespOk(category))
}

func (c *controller) GetListCategory(ctx fiber.Ctx) error {
	userID, ok := authUserID(ctx)
	if !ok {
		return ctx.Status(fiber.StatusUnauthorized).JSON(general.RespErr("Unauthorized"))
	}

	filter := map[string]any{}
	if v := ctx.Query("business_id"); v != "" {
		id, err := strconv.ParseInt(v, 10, 64)
		if err != nil || id < 1 {
			return ctx.Status(fiber.StatusBadRequest).JSON(general.RespErr("business_id tidak valid"))
		}
		filter["business_id = ?"] = id
	}
	if name := strings.TrimSpace(ctx.Query("name")); name != "" {
		filter["name ILIKE ?"] = "%" + name + "%"
	}

	limit, offset := pageParams(ctx)
	db := c.database.WithContext(ctx.RequestCtx())
	categories, total, err := repository.NewCategoryRepository().List(db, userID, filter, limit, offset)
	if err != nil {
		return serverError(ctx, err)
	}

	return ctx.Status(fiber.StatusOK).JSON(general.RespPageOk(categories, total))
}

func (c *controller) GetCategoryDetail(ctx fiber.Ctx) error {
	userID, ok := authUserID(ctx)
	if !ok {
		return ctx.Status(fiber.StatusUnauthorized).JSON(general.RespErr("Unauthorized"))
	}
	id, err := idParam(ctx)
	if err != nil {
		return ctx.Status(fiber.StatusBadRequest).JSON(general.RespErr("ID kategori tidak valid"))
	}

	db := c.database.WithContext(ctx.RequestCtx())
	category, err := repository.NewCategoryRepository().Get(db, id, userID)
	if err != nil {
		return repoError(ctx, err, "kategori")
	}

	return ctx.Status(fiber.StatusOK).JSON(general.RespOk(category))
}

func (c *controller) EditCategory(ctx fiber.Ctx) error {
	userID, ok := authUserID(ctx)
	if !ok {
		return ctx.Status(fiber.StatusUnauthorized).JSON(general.RespErr("Unauthorized"))
	}
	id, err := idParam(ctx)
	if err != nil {
		return ctx.Status(fiber.StatusBadRequest).JSON(general.RespErr("ID kategori tidak valid"))
	}

	var request models.EditCategory
	if err := ctx.Bind().Body(&request); err != nil {
		return ctx.Status(fiber.StatusBadRequest).JSON(general.RespErr("Format data yang Anda kirimkan tidak valid"))
	}
	request.Name = strings.TrimSpace(request.Name)
	if err := general.ValidateStruct(request); err != nil {
		return ctx.Status(fiber.StatusUnprocessableEntity).JSON(general.RespErr(err.Error()))
	}

	db := c.database.WithContext(ctx.RequestCtx())
	category, err := repository.NewCategoryRepository().Edit(db, id, userID, request)
	if err != nil {
		return repoError(ctx, err, "kategori")
	}

	return ctx.Status(fiber.StatusOK).JSON(general.RespOk(category))
}

func (c *controller) DeleteCategory(ctx fiber.Ctx) error {
	userID, ok := authUserID(ctx)
	if !ok {
		return ctx.Status(fiber.StatusUnauthorized).JSON(general.RespErr("Unauthorized"))
	}
	id, err := idParam(ctx)
	if err != nil {
		return ctx.Status(fiber.StatusBadRequest).JSON(general.RespErr("ID kategori tidak valid"))
	}

	db := c.database.WithContext(ctx.RequestCtx())
	if err := repository.NewCategoryRepository().Delete(db, id, userID); err != nil {
		return repoError(ctx, err, "kategori")
	}

	return ctx.Status(fiber.StatusOK).JSON(general.RespMsgOk("Kategori berhasil dihapus"))
}
