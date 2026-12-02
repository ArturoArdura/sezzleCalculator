package calculator

import (
	"errors"
	"math"
	"testing"
)

func TestCalculate(t *testing.T) {
	tests := []struct {
		name      string
		operation string
		a         float64
		b         float64
		want      float64
	}{
		{name: "addition", operation: "add", a: 2, b: 3, want: 5},
		{name: "subtraction", operation: "subtract", a: 7, b: 4, want: 3},
		{name: "multiplication", operation: "multiply", a: 3, b: 4, want: 12},
		{name: "division", operation: "divide", a: 12, b: 4, want: 3},
		{name: "power", operation: "power", a: 2, b: 3, want: 8},
		{name: "square root", operation: "sqrt", a: 81, want: 9},
		{name: "percentage", operation: "percentage", a: 200, b: 15, want: 30},
	}

	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			got, err := Calculate(test.operation, test.a, test.b)
			if err != nil {
				t.Fatalf("Calculate() returned unexpected error: %v", err)
			}
			if got != test.want {
				t.Errorf("Calculate() = %v, want %v", got, test.want)
			}
		})
	}
}

func TestCalculateErrors(t *testing.T) {
	tests := []struct {
		name      string
		operation string
		a         float64
		b         float64
		wantErr   error
	}{
		{name: "division by zero", operation: "divide", a: 5, b: 0, wantErr: ErrDivisionByZero},
		{name: "unknown operation", operation: "modulo", a: 5, b: 2, wantErr: ErrUnknownOperation},
		{name: "infinite input", operation: "add", a: math.Inf(1), b: 2, wantErr: ErrNonFiniteNumber},
		{name: "infinite result", operation: "multiply", a: math.MaxFloat64, b: 2, wantErr: ErrNonFiniteNumber},
		{name: "negative square root", operation: "sqrt", a: -1, wantErr: ErrNegativeSquareRoot},
	}

	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			_, err := Calculate(test.operation, test.a, test.b)
			if !errors.Is(err, test.wantErr) {
				t.Errorf("Calculate() error = %v, want %v", err, test.wantErr)
			}
		})
	}
}
