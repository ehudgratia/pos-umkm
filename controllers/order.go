package controllers

import (
	"ehudgratia/pos-umkm/libs/general"
	"ehudgratia/pos-umkm/models"
	"ehudgratia/pos-umkm/repository"
	"errors"
	"strconv"

	"github.com/gofiber/fiber/v3"
)

func validateOrderItems(items []models.OrderItemInput) error {
	if len(items) < 1 || len(items) > 100 {
		return errors.New("Item pesanan minimal 1 dan maksimal 100")
	}
	for _, it := range items {
		switch {
		case it.ProductVariantID < 1:
			return errors.New("product_variant_id tidak valid")
		case it.Qty < 1 || it.Qty > 10000:
			return errors.New("Qty harus antara 1 dan 10000")
		}
	}
	return nil
}

func orderError(ctx fiber.Ctx, err error) error {
	switch {
	case errors.Is(err, repository.ErrInsufficientStock), errors.Is(err, repository.ErrOrderNotCancellable):
		return ctx.Status(fiber.StatusConflict).JSON(general.RespErr(err.Error()))
	case errors.Is(err, repository.ErrOrderTooLarge):
		return ctx.Status(fiber.StatusUnprocessableEntity).JSON(general.RespErr(err.Error()))
	}
	return repoError(ctx, err, "pesanan")
}

func (c *controller) AddOrder(ctx fiber.Ctx) error {
	userID, ok := authUserID(ctx)
	if !ok {
		return ctx.Status(fiber.StatusUnauthorized).JSON(general.RespErr("Unauthorized"))
	}

	var request models.AddOrder
	if err := ctx.Bind().Body(&request); err != nil {
		return ctx.Status(fiber.StatusBadRequest).JSON(general.RespErr("Format data yang Anda kirimkan tidak valid"))
	}
	if err := general.ValidateStruct(request); err != nil {
		return ctx.Status(fiber.StatusUnprocessableEntity).JSON(general.RespErr(err.Error()))
	}
	if err := validateOrderItems(request.Items); err != nil {
		return ctx.Status(fiber.StatusUnprocessableEntity).JSON(general.RespErr(err.Error()))
	}

	db := c.database.WithContext(ctx.RequestCtx())
	order, err := repository.NewOrderRepository().Add(db, userID, request)
	if err != nil {
		return orderError(ctx, err)
	}

	return ctx.Status(fiber.StatusCreated).JSON(general.RespOk(order))
}

func (c *controller) GetListOrder(ctx fiber.Ctx) error {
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
	if status := ctx.Query("status"); status != "" {
		if status != models.OrderStatusCompleted && status != models.OrderStatusCancelled {
			return ctx.Status(fiber.StatusBadRequest).JSON(general.RespErr("status tidak valid"))
		}
		filter["status = ?"] = status
	}

	limit, offset := pageParams(ctx)
	db := c.database.WithContext(ctx.RequestCtx())
	orders, total, err := repository.NewOrderRepository().List(db, userID, filter, limit, offset)
	if err != nil {
		return serverError(ctx, err)
	}

	return ctx.Status(fiber.StatusOK).JSON(general.RespPageOk(orders, total))
}

func (c *controller) GetOrderDetail(ctx fiber.Ctx) error {
	userID, ok := authUserID(ctx)
	if !ok {
		return ctx.Status(fiber.StatusUnauthorized).JSON(general.RespErr("Unauthorized"))
	}
	id, err := idParam(ctx)
	if err != nil {
		return ctx.Status(fiber.StatusBadRequest).JSON(general.RespErr("ID pesanan tidak valid"))
	}

	db := c.database.WithContext(ctx.RequestCtx())
	order, err := repository.NewOrderRepository().Get(db, id, userID)
	if err != nil {
		return orderError(ctx, err)
	}

	return ctx.Status(fiber.StatusOK).JSON(general.RespOk(order))
}

func (c *controller) CancelOrder(ctx fiber.Ctx) error {
	userID, ok := authUserID(ctx)
	if !ok {
		return ctx.Status(fiber.StatusUnauthorized).JSON(general.RespErr("Unauthorized"))
	}
	id, err := idParam(ctx)
	if err != nil {
		return ctx.Status(fiber.StatusBadRequest).JSON(general.RespErr("ID pesanan tidak valid"))
	}

	db := c.database.WithContext(ctx.RequestCtx())
	order, err := repository.NewOrderRepository().Cancel(db, id, userID)
	if err != nil {
		return orderError(ctx, err)
	}

	return ctx.Status(fiber.StatusOK).JSON(general.RespOk(order))
}
