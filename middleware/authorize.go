package middleware

import (
	"ehudgratia/pos-umkm/libs/auth"
	"ehudgratia/pos-umkm/libs/general"
	"strings"

	"github.com/gofiber/fiber/v3"
	"gorm.io/gorm"
)

type PermissionMiddleware struct {
	db *gorm.DB
}

func NewPermissionMiddleware(db *gorm.DB) *PermissionMiddleware {
	return &PermissionMiddleware{db: db}
}

func UserAuthorize() fiber.Handler {
	return func(ctx fiber.Ctx) error {
		authHeader := ctx.Get("Authorization")
		if authHeader == "" {
			return ctx.Status(fiber.StatusUnauthorized).JSON(general.RespErr("Missing authorization header"))
		}

		splitToken := strings.Split(authHeader, " ")
		if len(splitToken) != 2 || strings.ToLower(splitToken[0]) != "bearer" {
			return ctx.Status(fiber.StatusUnauthorized).JSON(general.RespErr("Invalid authorization format"))
		}

		tokenString := splitToken[1]
		claims, err := auth.UserValidateToken(tokenString)
		if err != nil {
			return ctx.Status(fiber.StatusUnauthorized).JSON(general.RespErr("Invalid or expired token"))
		}

		if claims.UserID == 0 {
			return ctx.Status(fiber.StatusUnauthorized).JSON(general.RespErr("Unauthorized"))
		}

		ctx.Locals("user_id", claims.UserID)
		ctx.Locals("name", claims.Name)

		return ctx.Next()
	}
}
