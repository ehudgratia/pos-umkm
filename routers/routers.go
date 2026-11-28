package routers

import (
	"ehudgratia/pos-umkm/controllers"
	"ehudgratia/pos-umkm/middleware"
	"time"

	"github.com/gofiber/fiber/v3"
	"github.com/gofiber/fiber/v3/middleware/limiter"
	"gorm.io/gorm"
)

func UserRoutes(r fiber.Router, db *gorm.DB) {
	userController := controllers.NewController(db)

	loginLimiter := limiter.New(limiter.Config{
		Max:        10,
		Expiration: 1 * time.Minute,
		KeyGenerator: func(c fiber.Ctx) string {
			return c.IP() + ":user-login"
		},
		LimitReached: func(c fiber.Ctx) error {
			return c.Status(fiber.StatusTooManyRequests).
				JSON(fiber.Map{"status": false, "message": "Too many login attempts, please try again later"})
		},
	})

	user := r.Group("/user")

	public := user.Group("/public")
	{
		public.Post("/register", userController.Register)
		public.Post("/login", loginLimiter, userController.Login)
	}

	auth := user.Group("/auth", middleware.UserAuthorize())
	{
		auth.Post("/business", userController.AddBusiness)
		auth.Get("/business", userController.GetListBusiness)
		auth.Get("/business/:id", userController.GetBusinessDetail)
		auth.Put("/business/:id", userController.EditBusiness)
		auth.Delete("/business/:id", userController.DeleteBusiness)
	}

}
