package main

import (
	"crypto/rand"
	"ehudgratia/pos-umkm/libs/database"
	"ehudgratia/pos-umkm/routers"
	"encoding/base64"
	"fmt"
	"log"
	"os"
	"strings"

	"github.com/gofiber/fiber/v3"
	"github.com/gofiber/fiber/v3/middleware/cors"
	"github.com/gofiber/fiber/v3/middleware/logger"
	"github.com/gofiber/fiber/v3/middleware/recover"
)

func init() {
}

func main() {
	db, err := database.GetPostgresDB()
	if err != nil {
		log.Fatalf("database initialization failed: %v", err)
	}

	app := fiber.New()
	app.Use(recover.New())
	app.Use(logger.New())

	if origins := os.Getenv("CORS_ALLOWED_ORIGINS"); origins != "" {
		app.Use(cors.New(cors.Config{
			AllowOrigins: strings.Split(origins, ","),
		}))
	} else {
		app.Use(cors.New())
	}

	b := make([]byte, 32)
	if _, err := rand.Read(b); err != nil {
		panic(err)
	}
	fmt.Println(base64.StdEncoding.EncodeToString(b))

	api := app.Group("/api")
	routers.UserRoutes(api, db)

	port := os.Getenv("PORT")
	if port == "" {
		port = "8081"
	}

	log.Print("Listening on port " + port)
	log.Fatal(app.Listen(":" + port))
}
