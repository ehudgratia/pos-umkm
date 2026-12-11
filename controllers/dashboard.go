package controllers

import (
	"ehudgratia/pos-umkm/libs/general"
	"ehudgratia/pos-umkm/repository"
	"strconv"

	"github.com/gofiber/fiber/v3"
)

func (c *controller) GetDashboard(ctx fiber.Ctx) error {
	userID, ok := authUserID(ctx)
	if !ok {
		return ctx.Status(fiber.StatusUnauthorized).JSON(general.RespErr("Unauthorized"))
	}

	var businessID, categoryID, productID *int64
	filters := []struct {
		key    string
		target **int64
	}{
		{key: "business_id", target: &businessID},
		{key: "category_id", target: &categoryID},
		{key: "product_id", target: &productID},
	}
	for _, filter := range filters {
		if value := ctx.Query(filter.key); value != "" {
			id, err := strconv.ParseInt(value, 10, 64)
			if err != nil || id < 1 {
				return ctx.Status(fiber.StatusBadRequest).JSON(general.RespErr(filter.key + " tidak valid"))
			}
			*filter.target = &id
		}
	}

	db := c.database.WithContext(ctx.RequestCtx())
	stats, err := repository.NewDashboardRepository().GetStats(db, userID, categoryID, productID, businessID)
	if err != nil {
		entity := "filter"
		if productID != nil {
			entity = "produk"
		}
		return repoError(ctx, err, entity)
	}

	return ctx.Status(fiber.StatusOK).JSON(general.RespOk(stats))
}
