package calculator

import (
	"errors"
	"math"
)

var (
	ErrUnknownOperation   = errors.New("unknown operation")
	ErrDivisionByZero     = errors.New("division by zero")
	ErrNonFiniteNumber    = errors.New("numbers and results must be finite")
	ErrNegativeSquareRoot = errors.New("square root of a negative number")
)

// Calculate applies one of the supported arithmetic operations to a and b.
func Calculate(operation string, a, b float64) (float64, error) {
	if math.IsNaN(a) || math.IsInf(a, 0) || math.IsNaN(b) || math.IsInf(b, 0) {
		return 0, ErrNonFiniteNumber
	}

	var result float64

	switch operation {
	case "add":
		result = a + b
	case "subtract":
		result = a - b
	case "multiply":
		result = a * b
	case "divide":
		if b == 0 {
			return 0, ErrDivisionByZero
		}
		result = a / b
	case "power":
		result = math.Pow(a, b)
	case "sqrt":
		if a < 0 {
			return 0, ErrNegativeSquareRoot
		}
		result = math.Sqrt(a)
	case "percentage":
		result = a * b / 100
	default:
		return 0, ErrUnknownOperation
	}

	if math.IsNaN(result) || math.IsInf(result, 0) {
		return 0, ErrNonFiniteNumber
	}

	return result, nil
}
