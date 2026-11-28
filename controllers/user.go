package controllers

import (
	"ehudgratia/pos-umkm/libs/auth"
	"ehudgratia/pos-umkm/libs/general"
	"ehudgratia/pos-umkm/models"
	repository "ehudgratia/pos-umkm/repositories"
	"errors"

	"github.com/gofiber/fiber/v3"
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

	token, err := auth.UserCreateToken(user.ID, user.Name)
	if err != nil {
		return ctx.Status(fiber.StatusInternalServerError).JSON(general.RespErr(err.Error()))
	}

	return ctx.Status(fiber.StatusOK).JSON(general.RespOk(models.LoginResp{
		Token: token,
	}))
}
