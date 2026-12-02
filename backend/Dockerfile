FROM golang:1.22-alpine AS build
WORKDIR /src
COPY go.mod ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -o /calculator-api ./cmd/api

FROM scratch
COPY --from=build /calculator-api /calculator-api
EXPOSE 8080
ENTRYPOINT ["/calculator-api"]
