package httpapi

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestCalculateHandlerSuccess(t *testing.T) {
	request := httptest.NewRequest(http.MethodPost, "/api/calculate", strings.NewReader(
		`{"operation":"add","a":2,"b":3}`,
	))
	response := httptest.NewRecorder()

	NewHandler().ServeHTTP(response, request)

	if response.Code != http.StatusOK {
		t.Fatalf("status = %d, want %d", response.Code, http.StatusOK)
	}
	if got := response.Header().Get("Content-Type"); got != "application/json" {
		t.Errorf("Content-Type = %q, want application/json", got)
	}

	var body calculateResponse
	if err := json.Unmarshal(response.Body.Bytes(), &body); err != nil {
		t.Fatalf("could not decode response: %v", err)
	}
	if body.Result != 5 || body.Operation != "add" || body.A != 2 || body.B != 3 {
		t.Errorf("unexpected response body: %+v", body)
	}
}

func TestCalculateHandlerErrors(t *testing.T) {
	tests := []struct {
		name       string
		method     string
		path       string
		body       string
		wantStatus int
	}{
		{name: "wrong method", method: http.MethodGet, path: "/api/calculate", wantStatus: http.StatusMethodNotAllowed},
		{name: "unknown path", method: http.MethodPost, path: "/unknown", wantStatus: http.StatusNotFound},
		{name: "invalid JSON", method: http.MethodPost, path: "/api/calculate", body: `{`, wantStatus: http.StatusBadRequest},
		{name: "missing operand", method: http.MethodPost, path: "/api/calculate", body: `{"operation":"add","a":2}`, wantStatus: http.StatusBadRequest},
		{name: "extra JSON value", method: http.MethodPost, path: "/api/calculate", body: `{"operation":"add","a":2,"b":3} {}`, wantStatus: http.StatusBadRequest},
		{name: "division by zero", method: http.MethodPost, path: "/api/calculate", body: `{"operation":"divide","a":5,"b":0}`, wantStatus: http.StatusBadRequest},
		{name: "unknown operation", method: http.MethodPost, path: "/api/calculate", body: `{"operation":"modulo","a":5,"b":2}`, wantStatus: http.StatusBadRequest},
	}

	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			request := httptest.NewRequest(test.method, test.path, strings.NewReader(test.body))
			response := httptest.NewRecorder()

			NewHandler().ServeHTTP(response, request)

			if response.Code != test.wantStatus {
				t.Errorf("status = %d, want %d; body: %s", response.Code, test.wantStatus, response.Body.String())
			}
		})
	}
}
