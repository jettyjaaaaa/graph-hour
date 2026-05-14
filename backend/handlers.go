package main

import (
	"context"
	"fmt"
	"net/http"
	"os"

	"github.com/gin-gonic/gin"
)

func getGraphData(c *gin.Context) {
	ctx := context.Background()
	pts, err := getAllPoints(ctx)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	// Ensure 24 ordered points by hour
	out := make([]map[string]interface{}, 0, 24)
	// build a map
	m := map[int]GraphPoint{}
	for _, p := range pts {
		m[p.Hour] = p
	}
	for i := 1; i <= 24; i++ {
		if p, ok := m[i]; ok {
			out = append(out, map[string]interface{}{
				"hour":   p.Hour,
				"label":  p.Label,
				"valueA": p.ValueA,
				"valueB": p.ValueB,
				"valueC": p.ValueC,
			})
		} else {
			// placeholder 0s
			out = append(out, map[string]interface{}{
				"hour":   i,
				"label":  formatHour(i),
				"valueA": 0,
				"valueB": 0,
				"valueC": 0,
			})
		}
	}
	c.JSON(http.StatusOK, out)
}

func formatHour(h int) string {
	if h < 10 {
		return "0" + intToString(h) + ":00"
	}
	return intToString(h) + ":00"
}

func intToString(i int) string { return fmt.Sprintf("%d", i) }

func setupRouter() *gin.Engine {
	r := gin.Default()
	// CORS
	vercel := os.Getenv("VERCEL_URL")
	if vercel == "" {
		r.Use(func(c *gin.Context) {
			c.Writer.Header().Set("Access-Control-Allow-Origin", "*")
			c.Writer.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
			c.Writer.Header().Set("Access-Control-Allow-Headers", "Origin, Content-Type")
			if c.Request.Method == "OPTIONS" {
				c.AbortWithStatus(200)
				return
			}
			c.Next()
		})
	} else {
		r.Use(func(c *gin.Context) {
			c.Writer.Header().Set("Access-Control-Allow-Origin", vercel)
			c.Writer.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
			c.Writer.Header().Set("Access-Control-Allow-Headers", "Origin, Content-Type")
			if c.Request.Method == "OPTIONS" {
				c.AbortWithStatus(200)
				return
			}
			c.Next()
		})
	}

	r.GET("/api/graph-data", getGraphData)
	return r
}
