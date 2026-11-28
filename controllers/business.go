package controllers

import (
	"ehudgratia/pos-umkm/libs/general"
	"ehudgratia/pos-umkm/models"
	repository "ehudgratia/pos-umkm/repositories"
	"errors"
	"strconv"
	"strings"

	"github.com/gofiber/fiber/v3"
	"gorm.io/gorm"
)

func businessUserID(ctx fiber.Ctx) (int64, bool) {
	userID, ok := ctx.Locals("user_id").(int64)
	return userID, ok && userID > 0
}

func businessID(ctx fiber.Ctx) (int64, error) {
	id, err := strconv.ParseInt(ctx.Params("id"), 10, 64)
	if err != nil || id < 1 {
		return 0, errors.New("invalid business ID")
	}
	return id, nil
}

func (c *controller) AddBusiness(ctx fiber.Ctx) error {
	userID, ok := businessUserID(ctx)
	if !ok {
		return ctx.Status(fiber.StatusUnauthorized).JSON(general.RespErr("Unauthorized"))
	}

	var request models.AddBusiness
	if err := ctx.Bind().Body(&request); err != nil {
		return ctx.Status(fiber.StatusBadRequest).JSON(general.RespErr("Format data yang Anda kirimkan tidak valid"))
	}
	request.Name = strings.TrimSpace(request.Name)
	if err := general.ValidateStruct(request); err != nil {
		return ctx.Status(fiber.StatusUnprocessableEntity).JSON(general.RespErr(err.Error()))
	}

	db := c.database.WithContext(ctx.RequestCtx())
	businessRepo := repository.NewbusinessRepository()
	business, err := businessRepo.Add(db, models.AddBusinessDTO{
		UserID:      userID,
		Name:        request.Name,
		Description: request.Description,
		ImageURL:    request.ImageURL,
	})
	if err != nil {
		return ctx.Status(fiber.StatusInternalServerError).JSON(general.RespErr(err.Error()))
	}

	return ctx.Status(fiber.StatusCreated).JSON(general.RespOk(business))
}

func (c *controller) GetListBusiness(ctx fiber.Ctx) error {
	userID, ok := businessUserID(ctx)
	if !ok {
		return ctx.Status(fiber.StatusUnauthorized).JSON(general.RespErr("Unauthorized"))
	}

	filter := map[string]any{
		"user_id = ?": userID,
	}

	name := strings.TrimSpace(ctx.Query("name"))
	if name != "" {
		filter["name LIKE ?"] = "%" + name + "%"
	}

	isActive := ctx.Query("is_active")
	if isActive != "" {
		value, err := strconv.ParseBool(isActive)
		if err != nil {
			return ctx.Status(fiber.StatusBadRequest).JSON(general.RespErr("is_active harus bernilai true atau false"))
		}
		filter["is_active = ?"] = value
	}

	sortBy := "created_at DESC"
	switch strings.ToLower(ctx.Query("sort_by")) {
	case "name":
		sortBy = "name ASC"
	case "created_at":
		sortBy = "created_at DESC"
	}

	db := c.database.WithContext(ctx.RequestCtx())
	businessRepo := repository.NewbusinessRepository()
	businesses, total, err := businessRepo.List(db, filter, nil, sortBy)
	if err != nil {
		return ctx.Status(fiber.StatusInternalServerError).JSON(general.RespErr(err.Error()))
	}

	return ctx.Status(fiber.StatusOK).JSON(general.RespPageOk(businesses, total))
}

func (c *controller) GetBusinessDetail(ctx fiber.Ctx) error {
	userID, ok := businessUserID(ctx)
	if !ok {
		return ctx.Status(fiber.StatusUnauthorized).JSON(general.RespErr("Unauthorized"))
	}
	id, err := businessID(ctx)
	if err != nil {
		return ctx.Status(fiber.StatusBadRequest).JSON(general.RespErr("ID bisnis tidak valid"))
	}

	var business models.Business
	db := c.database.WithContext(ctx.RequestCtx())
	err = repository.NewGlobalRepository().GetByIDWhere(
		db,
		&business,
		"id = ? AND user_id = ?",
		[]interface{}{id, userID},
		nil,
	)
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return ctx.Status(fiber.StatusNotFound).JSON(general.RespErr("Data bisnis tidak ditemukan"))
		}
		return ctx.Status(fiber.StatusInternalServerError).JSON(general.RespErr(err.Error()))
	}

	return ctx.Status(fiber.StatusOK).JSON(general.RespOk(&business))
}

func (c *controller) EditBusiness(ctx fiber.Ctx) error {
	userID, ok := businessUserID(ctx)
	if !ok {
		return ctx.Status(fiber.StatusUnauthorized).JSON(general.RespErr("Unauthorized"))
	}
	id, err := businessID(ctx)
	if err != nil {
		return ctx.Status(fiber.StatusBadRequest).JSON(general.RespErr("ID bisnis tidak valid"))
	}

	var request models.EditBusiness
	if err := ctx.Bind().Body(&request); err != nil {
		return ctx.Status(fiber.StatusBadRequest).JSON(general.RespErr("Format data yang Anda kirimkan tidak valid"))
	}
	if err := general.ValidateStruct(request); err != nil {
		return ctx.Status(fiber.StatusUnprocessableEntity).JSON(general.RespErr(err.Error()))
	}

	request.Name = strings.TrimSpace(request.Name)
	db := c.database.WithContext(ctx.RequestCtx())
	businessRepo := repository.NewbusinessRepository()
	business, err := businessRepo.Edit(db, id, models.EditBusinessDTO{
		UserID:      userID,
		Name:        request.Name,
		Description: request.Description,
		ImageURL:    request.ImageURL,
	})
	if err != nil {
		if errors.Is(err, repository.ErrDataNotFound) {
			return ctx.Status(fiber.StatusNotFound).JSON(general.RespErr("Data bisnis tidak ditemukan"))
		}
		return ctx.Status(fiber.StatusInternalServerError).JSON(general.RespErr(err.Error()))
	}

	return ctx.Status(fiber.StatusOK).JSON(general.RespOk(business))
}

func (c *controller) DeleteBusiness(ctx fiber.Ctx) error {
	userID, ok := businessUserID(ctx)
	if !ok {
		return ctx.Status(fiber.StatusUnauthorized).JSON(general.RespErr("Unauthorized"))
	}
	id, err := businessID(ctx)
	if err != nil {
		return ctx.Status(fiber.StatusBadRequest).JSON(general.RespErr("ID bisnis tidak valid"))
	}

	db := c.database.WithContext(ctx.RequestCtx())
	err = repository.NewbusinessRepository().Delete(db, id, userID)
	if err != nil {
		if errors.Is(err, repository.ErrDataNotFound) {
			return ctx.Status(fiber.StatusNotFound).JSON(general.RespErr("Data bisnis tidak ditemukan"))
		}
		return ctx.Status(fiber.StatusInternalServerError).JSON(general.RespErr(err.Error()))
	}

	return ctx.Status(fiber.StatusOK).JSON(general.RespMsgOk("Bisnis berhasil dihapus"))
}
