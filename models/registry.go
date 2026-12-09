package models

func GetModels() []any {
	return []any{
		&Business{},
		&Category{},
		&Order{},
		&OrderItem{},
		&ProductVariant{},
		&Product{},
		&Stock{},
		&Users{},
	}
}
