package controllers

import (
	"ehudgratia/pos-umkm/libs/auth"
	"ehudgratia/pos-umkm/libs/general"
	"ehudgratia/pos-umkm/models"
	"ehudgratia/pos-umkm/repository"
	"errors"
	"strings"

	"github.com/gofiber/fiber/v3"
	"gorm.io/gorm"
)

func (c *controller) Register(ctx fiber.Ctx) error {
	var request models.RegisterUser
	if err := ctx.Bind().Body(&request); err != nil {
		return ctx.Status(fiber.StatusBadRequest).JSON(general.RespErr("Invalid request"))
	}
	if err := general.ValidateStruct(request); err != nil {
		return ctx.Status(fiber.StatusBadRequest).JSON(general.RespErr(err.Error()))
	}

	passwordHash, err := general.HashPassword(request.Password)
	if err != nil {
		return ctx.Status(fiber.StatusInternalServerError).JSON(general.RespErr("Internal server error"))
	}

	db := c.database.WithContext(ctx.RequestCtx())
	userRepo := repository.NewUserRepository()

	user, err := userRepo.Register(db, request, passwordHash)
	if err != nil {
		switch {
		case errors.Is(err, repository.ErrDuplicateEmail):
			return ctx.Status(fiber.StatusConflict).JSON(general.RespErr(err.Error()))
		case errors.Is(err, repository.ErrDuplicatePhone):
			return ctx.Status(fiber.StatusConflict).JSON(general.RespErr(err.Error()))
		default:
			return ctx.Status(fiber.StatusInternalServerError).JSON(general.RespErr("Internal server error"))
		}
	}

	return ctx.Status(fiber.StatusCreated).JSON(general.RespOk(user))
}

func (c *controller) Login(ctx fiber.Ctx) error {
	var request models.LoginRequest
	if err := ctx.Bind().Body(&request); err != nil {
		return ctx.Status(fiber.StatusBadRequest).JSON(general.RespErr("Invalid request"))
	}
	if err := general.ValidateStruct(request); err != nil {
		return ctx.Status(fiber.StatusBadRequest).JSON(general.RespErr(err.Error()))
	}

	db := c.database.WithContext(ctx.RequestCtx())
	userRepo := repository.NewUserRepository()

	user, err := userRepo.FindByEmail(db, request.Email)
	if err != nil {
		if errors.Is(err, repository.ErrDataNotFound) {
			return ctx.Status(fiber.StatusUnauthorized).JSON(general.RespErr("invalid email or password"))
		}
		return ctx.Status(fiber.StatusInternalServerError).JSON(general.RespErr("Internal server error"))
	}

	if !general.CheckPassword(user.PasswordHash, request.Password) {
		return ctx.Status(fiber.StatusUnauthorized).JSON(general.RespErr("invalid email or password"))
	}

	if !user.IsActive {
		return ctx.Status(fiber.StatusForbidden).JSON(general.RespErr(repository.ErrUserInactive.Error()))
	}

	token, err := auth.UserCreateToken(user.ID, user.Name)
	if err != nil {
		return serverError(ctx, err)
	}

	return ctx.Status(fiber.StatusOK).JSON(general.RespOk(models.LoginResp{
		Token: token,
	}))
}

func (c *controller) GetMe(ctx fiber.Ctx) error {
	userID, ok := authUserID(ctx)
	if !ok {
		return ctx.Status(fiber.StatusUnauthorized).JSON(general.RespErr("Unauthorized"))
	}

	var user models.Users
	db := c.database.WithContext(ctx.RequestCtx())
	err := repository.NewGlobalRepository().GetByIDWhere(db, &user, "id = ?", []interface{}{userID}, []string{"Businesses"})
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return ctx.Status(fiber.StatusNotFound).JSON(general.RespErr("Data user tidak ditemukan"))
		}
		return serverError(ctx, err)
	}

	return ctx.Status(fiber.StatusOK).JSON(general.RespOk(&user))
}

func (c *controller) EditMe(ctx fiber.Ctx) error {
	userID, ok := authUserID(ctx)
	if !ok {
		return ctx.Status(fiber.StatusUnauthorized).JSON(general.RespErr("Unauthorized"))
	}

	var request models.EditMe
	if err := ctx.Bind().Body(&request); err != nil {
		return ctx.Status(fiber.StatusBadRequest).JSON(general.RespErr("Format data yang Anda kirimkan tidak valid"))
	}
	request.Name = strings.TrimSpace(request.Name)
	if err := general.ValidateStruct(request); err != nil {
		return ctx.Status(fiber.StatusUnprocessableEntity).JSON(general.RespErr(err.Error()))
	}

	db := c.database.WithContext(ctx.RequestCtx())
	user, err := repository.NewUserRepository().Edit(db, userID, request)
	if err != nil {
		switch {
		case errors.Is(err, repository.ErrDuplicatePhone):
			return ctx.Status(fiber.StatusConflict).JSON(general.RespErr(err.Error()))
		case errors.Is(err, repository.ErrDataNotFound):
			return ctx.Status(fiber.StatusNotFound).JSON(general.RespErr("Data user tidak ditemukan"))
		}
		return serverError(ctx, err)
	}

	return ctx.Status(fiber.StatusOK).JSON(general.RespOk(user))
}
