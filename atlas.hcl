data "external_schema" "gorm" {
  program = ["go", "run", "./libs/database/atlas/atlas.go"]
}

env "gorm" {
  src = data.external_schema.gorm.url
  dev = "postgres://pos-umkm:pos-umkm@localhost:5435/pos-umkm?sslmode=disable&search_path=atlas_dev"
  migration {
    dir = "file://libs/database/migrations"
  }
  format {
    migrate {
      diff = "{{ sql . \"  \" }}"
    }
  }
}