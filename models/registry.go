package models

func GetModels() []any {
	return []any{
		&Business{},
		&Category{},
		&ProductVariant{},
		&Product{},
		&Stock{},
		&User{},
	}
}
