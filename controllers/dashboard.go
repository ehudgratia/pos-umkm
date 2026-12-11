package controllers

import (
	"ehudgratia/pos-umkm/libs/general"
	"ehudgratia/pos-umkm/repository"

	"github.com/gofiber/fiber/v3"
)

func (c *controller) GetDashboard(ctx fiber.Ctx) error {
	userID, ok := authUserID(ctx)
	if !ok {
		return ctx.Status(fiber.StatusUnauthorized).JSON(general.RespErr("Unauthorized"))
	}

	db := c.database.WithContext(ctx.RequestCtx())
	stats, err := repository.NewDashboardRepository().GetStats(db, userID)
	if err != nil {
		return serverError(ctx, err)
	}

	return ctx.Status(fiber.StatusOK).JSON(general.RespOk(stats))
}