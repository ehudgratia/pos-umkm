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
		auth.Get("/dashboard", userController.GetDashboard)

		auth.Post("/business", userController.AddBusiness)
		auth.Get("/business", userController.GetListBusiness)
		auth.Get("/business/:id", userController.GetBusinessDetail)
		auth.Put("/business/:id", userController.EditBusiness)
		auth.Delete("/business/:id", userController.DeleteBusiness)

		auth.Get("/me", userController.GetMe)
		auth.Put("/me", userController.EditMe)

		auth.Post("/category", userController.AddCategory)
		auth.Get("/category", userController.GetListCategory)
		auth.Get("/category/:id", userController.GetCategoryDetail)
		auth.Put("/category/:id", userController.EditCategory)
		auth.Delete("/category/:id", userController.DeleteCategory)

		auth.Post("/order", userController.AddOrder)
		auth.Get("/order", userController.GetListOrder)
		auth.Get("/order/:id", userController.GetOrderDetail)
		auth.Post("/order/:id/cancel", userController.CancelOrder)

		auth.Post("/product", userController.AddProduct)
		auth.Get("/product", userController.GetListProduct)
		auth.Get("/product/:id", userController.GetProductDetail)
		auth.Put("/product/:id", userController.EditProduct)
		auth.Delete("/product/:id", userController.DeleteProduct)
	}

}
