package main

import "time"

type GraphPoint struct {
	ID        string    `bson:"_id,omitempty" json:"id,omitempty"`
	Hour      int       `bson:"hour" json:"hour"`
	Label     string    `bson:"label" json:"label"`
	ValueA    int       `bson:"valueA" json:"valueA"`
	ValueB    int       `bson:"valueB" json:"valueB"`
	ValueC    int       `bson:"valueC" json:"valueC"`
	Timestamp time.Time `bson:"ts" json:"ts"`
}
