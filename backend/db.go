package main

import (
	"context"
	"log"
	"os"
	"time"

	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
)

var client *mongo.Client
var collection *mongo.Collection

func connectMongo(ctx context.Context) error {
	uri := os.Getenv("MONGO_URI")
	if uri == "" {
		uri = "mongodb://localhost:27017"
	}
	dbName := os.Getenv("MONGO_DB")
	if dbName == "" {
		dbName = "graph_hour"
	}

	var err error
	client, err = mongo.NewClient(options.Client().ApplyURI(uri))
	if err != nil {
		return err
	}
	ctx2, cancel := context.WithTimeout(ctx, 10*time.Second)
	defer cancel()
	err = client.Connect(ctx2)
	if err != nil {
		return err
	}
	// ping
	_ = client.Ping(ctx2, nil)

	collection = client.Database(dbName).Collection("points")
	log.Printf("Connected to MongoDB: %s/%s", uri, dbName)
	return nil
}

func getAllPoints(ctx context.Context) ([]GraphPoint, error) {
	cur, err := collection.Find(ctx, map[string]interface{}{})
	if err != nil {
		return nil, err
	}
	defer cur.Close(ctx)
	var out []GraphPoint
	for cur.Next(ctx) {
		var p GraphPoint
		if err := cur.Decode(&p); err == nil {
			out = append(out, p)
		}
	}
	return out, nil
}

func savePoint(ctx context.Context, p GraphPoint) error {
	// upsert by hour
	filter := map[string]interface{}{"hour": p.Hour}
	update := map[string]interface{}{"$set": p}
	opts := options.Update().SetUpsert(true)
	_, err := collection.UpdateOne(ctx, filter, update, opts)
	return err
}
