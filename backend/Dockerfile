# multi-stage build for Go backend
FROM golang:1.20-alpine AS builder
WORKDIR /src
RUN apk add --no-cache git
COPY go.mod .
RUN go env -w GOPROXY=https://proxy.golang.org && \
	go mod tidy && \
	go mod download && \
	go get github.com/gin-gonic/gin@v1.9.0 go.mongodb.org/mongo-driver@v1.12.2 github.com/rs/cors@v1.8.2
COPY . .
RUN go mod tidy && go build -o /app/backend ./

FROM alpine:3.18
RUN apk add --no-cache ca-certificates
COPY --from=builder /app/backend /backend
EXPOSE 8080
ENTRYPOINT ["/backend"]
