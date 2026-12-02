# Calcubichito

Calcubichito is a small full-stack calculator with a cartoon-inspired React interface and a Go REST API. The frontend sends arithmetic requests to the backend; the backend validates them, performs the calculation, and returns JSON.

## Features

- Addition, subtraction, multiplication, and division.
- Exponentiation, square root, and percentage calculations.
- Decimal and negative number input.
- Division-by-zero and invalid-request handling.
- Responsive layout with CSS-only interaction animations.
- Go unit tests for arithmetic and HTTP handler behavior.

## Project structure

```text
backend/
  cmd/api/                 HTTP server entry point
  internal/calculator/     Arithmetic operations and unit tests
  internal/httpapi/        REST endpoint and handler tests
frontend/
  src/components/          Reusable UI components
  src/services/            Frontend API client
  src/styles/              Application styles
  src/App.tsx               Calculator interface and interaction state
```

The calculator package contains pure arithmetic logic, independent of HTTP. The HTTP handler validates requests and calls that package. The frontend keeps input and display state, while the backend remains the source of truth for calculation results.

## Requirements

- Go 1.22 or newer.
- Node.js 20.19+ or 22.12+, and npm. These versions satisfy the current Vite requirement.

## Run locally

Start the backend in one terminal:

```sh
cd backend
go run ./cmd/api
```

The API listens on `http://localhost:8080`.

Start the frontend in a second terminal:

```sh
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`. During development, Vite proxies requests under `/api` to the Go server on port `8080`.

To make a production frontend build:

```sh
cd frontend
npm run build
```

## Run with Docker

With Docker Compose installed, build and start the frontend and backend together from the repository root:

```sh
docker compose up --build
```

Open `http://localhost:5173`. The API is also available at `http://localhost:8080`. Stop the services with `Ctrl+C`, or run `docker compose down` in another terminal.

## REST API

### `POST /api/calculate`

Request JSON:

```json
{
  "operation": "add",
  "a": 2,
  "b": 3
}
```

Supported operation values are `add`, `subtract`, `multiply`, `divide`, `power`, `sqrt`, and `percentage`. Square root accepts only `a`; the other operations accept `a` and `b`.

Examples:

```sh
curl -X POST http://localhost:8080/api/calculate -H "Content-Type: application/json" -d '{"operation":"power","a":2,"b":3}'
curl -X POST http://localhost:8080/api/calculate -H "Content-Type: application/json" -d '{"operation":"sqrt","a":81}'
curl -X POST http://localhost:8080/api/calculate -H "Content-Type: application/json" -d '{"operation":"percentage","a":200,"b":15}'
```

Percentage means `a × b / 100` (for example, 15 percent of 200 is 30). Square root rejects negative inputs.

Example with curl:

```sh
curl -X POST http://localhost:8080/api/calculate \
  -H "Content-Type: application/json" \
  -d '{"operation":"add","a":2,"b":3}'
```

Successful response (`200 OK`):

```json
{
  "operation": "add",
  "a": 2,
  "b": 3,
  "result": 5
}
```

Errors use a JSON object with an `error` message. For example, division by zero returns `400 Bad Request`:

```json
{
  "error": "division by zero"
}
```

The endpoint also returns `400 Bad Request` for malformed JSON, missing operands, unknown fields, unsupported operations, or non-finite calculation results. It returns `404 Not Found` for an unknown path and `405 Method Not Allowed` for methods other than `POST`.

## Tests and coverage

Run the Go unit and HTTP handler tests:

```sh
cd backend
go test ./...
```

Generate and inspect Go coverage:

```sh
go test -coverprofile=coverage.out ./...
go tool cover -func=coverage.out
```

The frontend currently has a TypeScript and production-build check:

```sh
cd frontend
npm run build
```

Frontend unit tests and a combined frontend/backend coverage report are not configured yet.

## Design decisions and assumptions

- The repository is a monorepo so the frontend and backend can be reviewed and run together.
- React with TypeScript and Vite provides a small, typed frontend toolchain.
- Go's standard library (`net/http`, `encoding/json`, and `testing`) keeps the API dependency-free.
- The API uses one `POST /api/calculate` endpoint with an operation name and two numeric operands.
- Percentage is defined as a percent of the first operand: `a × b / 100`.
- The API accepts finite floating-point values and rejects division by zero. JSON numbers are represented as Go `float64`; results that overflow to infinity are rejected.
- CSS is handwritten, with reduced-motion support and responsive layout. No animation or component library is required at runtime.
- Docker Compose runs the Go API and Vite frontend as separate containers; Vite forwards API requests to the backend service over the Compose network.

