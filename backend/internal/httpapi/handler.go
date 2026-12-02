package httpapi

import (
	"encoding/json"
	"errors"
	"io"
	"net/http"

	"example.com/calculator-sezzle/backend/internal/calculator"
)

type calculateRequest struct {
	Operation string   `json:"operation"`
	A         *float64 `json:"a"`
	B         *float64 `json:"b"`
}

type calculateResponse struct {
	Operation string  `json:"operation"`
	A         float64 `json:"a"`
	B         float64 `json:"b"`
	Result    float64 `json:"result"`
}

type errorResponse struct {
	Error string `json:"error"`
}

// NewHandler returns the HTTP handler for the calculator API.
func NewHandler() http.Handler {
	return http.HandlerFunc(handleCalculate)
}

func handleCalculate(w http.ResponseWriter, r *http.Request) {
	if r.URL.Path != "/api/calculate" {
		http.NotFound(w, r)
		return
	}

	if r.Method != http.MethodPost {
		w.Header().Set("Allow", http.MethodPost)
		writeJSON(w, http.StatusMethodNotAllowed, errorResponse{Error: "method not allowed"})
		return
	}

	decoder := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<20))
	decoder.DisallowUnknownFields()

	var request calculateRequest
	if err := decoder.Decode(&request); err != nil {
		writeJSON(w, http.StatusBadRequest, errorResponse{Error: "invalid JSON body"})
		return
	}

	var extra any
	if err := decoder.Decode(&extra); !errors.Is(err, io.EOF) {
		writeJSON(w, http.StatusBadRequest, errorResponse{Error: "request body must contain one JSON object"})
		return
	}

	if request.Operation == "" || request.A == nil || (request.Operation != "sqrt" && request.B == nil) {
		writeJSON(w, http.StatusBadRequest, errorResponse{Error: "operation and required operands are required"})
		return
	}
	if request.B == nil {
		zero := 0.0
		request.B = &zero
	}

	result, err := calculator.Calculate(request.Operation, *request.A, *request.B)
	if err != nil {
		writeJSON(w, http.StatusBadRequest, errorResponse{Error: err.Error()})
		return
	}

	writeJSON(w, http.StatusOK, calculateResponse{
		Operation: request.Operation,
		A:         *request.A,
		B:         *request.B,
		Result:    result,
	})
}

func writeJSON(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(value)
}
