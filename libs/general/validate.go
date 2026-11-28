package general

import (
	"fmt"
	"reflect"
	"regexp"

	"github.com/go-playground/locales/en"
	ut "github.com/go-playground/universal-translator"
	"github.com/go-playground/validator/v10"
	en_translations "github.com/go-playground/validator/v10/translations/en"
)

var (
	uni      *ut.UniversalTranslator
	trans    ut.Translator
	validate *validator.Validate
)

func init() {
	enLoc := en.New()
	uni = ut.New(enLoc, enLoc)

	trans, _ = uni.GetTranslator("en")

	validate = validator.New()
	en_translations.RegisterDefaultTranslations(validate, trans)
	validate.RegisterValidation("password", passwordValidator)
}

func ValidateStruct(s any) error {
	if err := validate.Struct(s); err != nil {
		errs := err.(validator.ValidationErrors)

		val := reflect.TypeOf(s)

		// handle pointer
		if val.Kind() == reflect.Ptr {
			val = val.Elem()
		}

		for _, e := range errs {
			field, _ := val.FieldByName(e.StructField())

			label := field.Tag.Get("label")
			if label == "" {
				label = e.Field()
			}

			switch e.Tag() {
			case "required":
				return fmt.Errorf("%s is required field", label)

			case "max":
				return fmt.Errorf(
					"%s exceeded the %s character limit",
					label,
					e.Param(),
				)

			case "password":
				return fmt.Errorf("%s must be at least 8 characters and include uppercase, lowercase, digit, and symbol", label)

			default:
				return fmt.Errorf("Please double-check your input and make sure the data is correct.")
			}
		}
	}

	return nil
}

func passwordValidator(fl validator.FieldLevel) bool {
	password := fl.Field().String()

	if len(password) < 8 {
		return false
	}

	hasUpper := regexp.MustCompile(`[A-Z]`).MatchString(password)
	hasLower := regexp.MustCompile(`[a-z]`).MatchString(password)
	hasDigit := regexp.MustCompile(`[0-9]`).MatchString(password)
	hasSymbol := regexp.MustCompile(`[!@#$&*~]`).MatchString(password)

	return hasUpper && hasLower && hasDigit && hasSymbol
}
