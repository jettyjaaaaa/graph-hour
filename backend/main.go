package main

import (
	"context"
	"log"
	"math/rand"
	"net/http"
	"os"
	"strconv"
	"time"

	"github.com/joho/godotenv"
)

func main() {
	// Load .env file
	_ = godotenv.Load(".env")

	ctx := context.Background()
	rand.Seed(time.Now().UnixNano())
	if err := connectMongo(ctx); err != nil {
		log.Fatalf("mongo connect: %v", err)
	}

	// seed initial 24 points
	seedInitial(ctx)

	// start generator ticker (simulated hourly job)
	interval := 3600
	if s := os.Getenv("SIMULATE_INTERVAL_SECONDS"); s != "" {
		if v, err := strconv.Atoi(s); err == nil && v > 0 {
			interval = v
		}
	}
	go startGenerator(ctx, time.Duration(interval)*time.Second)

	r := setupRouter()
	srv := &http.Server{
		Addr:    ":8080",
		Handler: r,
	}
	log.Println("Backend listening on :8080")
	if err := srv.ListenAndServe(); err != nil {
		log.Fatalf("server: %v", err)
	}
}

func seedInitial(ctx context.Context) {
	// ensure there are 24 hourly records
	for i := 1; i <= 24; i++ {
		p := GraphPoint{
			Hour:      i,
			Label:     formatHour(i),
			ValueA:    randInt(20, 90),
			ValueB:    randInt(-60, 60),
			ValueC:    randInt(0, 10),
			Timestamp: time.Now(),
		}
		_ = savePoint(ctx, p)
	}
}

func startGenerator(ctx context.Context, interval time.Duration) {
	ticker := time.NewTicker(interval)
	defer ticker.Stop()
	for {
		<-ticker.C
		// generate one new set for current hour
		now := time.Now()
		hour := now.Hour()
		if hour == 0 {
			hour = 24
		}
		p := GraphPoint{
			Hour:      hour,
			Label:     formatHour(hour),
			ValueA:    randInt(0, 100),
			ValueB:    randInt(-100, 100),
			ValueC:    randInt(0, 10),
			Timestamp: time.Now(),
		}
		if err := savePoint(ctx, p); err != nil {
			log.Printf("save point: %v", err)
		} else {
			log.Printf("generated point for hour %d", hour)
		}
	}
}

func randInt(min, max int) int {
	if min >= max {
		return min
	}
	return rand.Intn(max-min+1) + min
}
