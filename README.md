# Graph Hour

A modern, real-time hourly analytics dashboard with multi-layered line charts. Displays dynamic data across three metrics with interactive tooltips, PDF export, and a professional SaaS-style UI.

---

## 📊 Stack

### Frontend
- **React** (18.2.0) - UI framework
- **Vite** (5.0.0) - Build tool & dev server
- **Recharts** (2.6.2) - Chart visualization library
- **Tailwind CSS** (3.4.7) - Styling & design system
- **html2canvas** (1.4.1) - DOM to canvas conversion
- **jsPDF** (2.5.1) - PDF generation

### Backend
- **Go** (1.20+) - Backend language
- **Gin** (1.9.0) - HTTP router & web framework
- **MongoDB** (6) - Database
- **MongoDB Go Driver** (1.12.2) - Database client
- **godotenv** (1.5.1) - Environment configuration

### Infrastructure
- **Docker Compose** - Container orchestration
- **Node 18** - Frontend runtime

---

## 🏗️ Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                      Client Browser                          │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │             React Frontend (Vite)                       │ │
│  │  ┌───────────────────────────────────────────────────┐  │ │
│  │  │    Multi-Layer Chart (Recharts)                   │  │ │
│  │  │  - Green Line (0-100, Backend)                    │  │ │
│  │  │  - Yellow Line (-100 to 100, Middle)              │  │ │
│  │  │  - Blue Line (0-10, Front)                        │  │ │
│  │  │  - Interactive Tooltips & PDF Export              │  │ │
│  │  └───────────────────────────────────────────────────┘  │ │
│  └─────────────────────────────────────────────────────────┘ │
└──────────────────────────┬───────────────────────────────────┘
                           │ HTTP (REST API)
                           │ CORS Enabled
                           ▼
┌──────────────────────────────────────────────────────────────┐
│              Backend Server (Go + Gin)                       │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │  API Endpoints:                                         │ │
│  │  - GET /api/graph-data → Returns hourly data (24 pts)   │ │
│  │  - CORS middleware for cross-origin requests            │ │
│  └─────────────────────────────────────────────────────────┘ │
│                           │                                  │
│              ┌────────────┴─────────────┐                    │
│              │                          │                    │
│  ┌───────────▼──────────┐   ┌────────────▼──────────┐        │
│  │  Data Generator      │   │  Database (MongoDB)   │        │
│  │  (Hourly Job)        │   │                       │        │
│  │  - Updates every     │   │  Collections:         │        │
│  │    1hr (configurable)│   │  - graph_points       │        │
│  │  - Generates random  │   │                       │        │
│  │    values            │   │  Schema:              │        │
│  │  - Seeds 24 points   │   │  {hour, label,        │        │
│  │    on startup        │   │   valueA, valueB,     │        │
│  │                      │   │   valueC, timestamp}  │        │
│  └──────────────────────┘   └───────────────────────┘        │
└──────────────────────────────────────────────────────────────┘
```

---

## 📈 Frontend - Chart Implementation

### Libraries Used for Graphs

1. **Recharts** (2.6.2)
   - Composable React chart library
   - Provides: `ComposedChart`, `Area`, `XAxis`, `YAxis`, `CartesianGrid`, `Tooltip`
   - Enables multi-layered overlapping area charts with custom rendering

2. **Tailwind CSS** (3.4.7)
   - Utility-first CSS framework
   - Custom styling for dashboard layout, typography, spacing
   - Responsive design utilities

3. **html2canvas** (1.4.1)
   - Converts DOM elements to canvas
   - Used for PDF preview generation

4. **jsPDF** (2.5.1)
   - Generates PDF files from canvas data
   - Creates landscape A4 PDFs with proper margins

### Chart Architecture

```javascript
// Three overlapping area charts with independent Y-axes

// Green Chart (Back Layer)
- Y-Axis: 0 → 100 (left)
- Color: #22C55E (emerald green)
- Data: valueA
- Stroke: 2px
- Fill: Gradient with 12% opacity

// Yellow Chart (Middle Layer)
- Y-Axis: -100 → 100 (right)
- Color: #F59E0B (golden yellow)
- Data: valueB
- Stroke: 2px
- Fill: Gradient with 10% opacity

// Blue Chart (Front Layer)
- Y-Axis: 0 → 10 (left)
- Color: #3B82F6 (bright blue)
- Data: valueC
- Stroke: 2.5px (thickest)
- Fill: Gradient with 12% opacity
```

### Key Features

- ✅ **Custom Y-Axis Labels** - Positioned manually outside chart (not using default Recharts Y-axis)
- ✅ **Interactive Tooltips** - Glassmorphism effect with blur & semi-transparency
- ✅ **Hover Dots** - 3px circles at each hourly data point per value
- ✅ **PDF Export** - Captures title + chart + legend with proper pagination
- ✅ **Smooth Animations** - Monotone bezier curves for elegant visualization
- ✅ **Responsive Layout** - Adapts to container width

### Design System

- **Colors**:
  - Green: #22C55E (Value A)
  - Yellow: #F59E0B (Value C)
  - Blue: #3B82F6 (Value B)
  
- **Typography**:
  - Title: 1.25rem (20px), semi-bold, gray-800
  - Labels: 0.75rem (12px), light, 80% opacity
  - Tooltip: 0.75rem, compact
  
- **Spacing**: 
  - Chart container: 340px height (compact horizontal)
  - Card padding: 24px
  - Legend gap: 24px

---

## 🔧 Backend - Principles

### Core Responsibilities

1. **REST API Server**
   - Single endpoint: `GET /api/graph-data`
   - Returns 24 hourly data points sorted by hour (1-24)
   - CORS enabled for frontend consumption

2. **Data Generation**
   - Background job runs at configurable intervals (default: 1 hour)
   - Generates random values for current hour:
     - Value A (valueA): 0-100
     - Value B (valueB): -100 to 100
     - Value C (valueC): 0-10
   - Updates MongoDB collection with new data

3. **Data Persistence**
   - MongoDB stores hourly graph points
   - Each document contains: hour, label, valueA, valueB, valueC, timestamp
   - Maintains rolling 24-hour window of data

4. **Initialization**
   - Seeds 24 initial data points on startup
   - Ensures dashboard always has complete hourly data
   - Simulates interval configurable via `SIMULATE_INTERVAL_SECONDS` env var

### API Response Format

```json
[
  {
    "hour": 1,
    "label": "01:00",
    "valueA": 45,
    "valueB": -20,
    "valueC": 5.2
  },
  ...
  {
    "hour": 24,
    "label": "24:00",
    "valueA": 78,
    "valueB": 35,
    "valueC": 8.1
  }
]
```

### Environment Variables

```env
MONGO_URI=mongodb://mongo:27017          # MongoDB connection string
MONGO_DB=graph_hour                      # Database name
SIMULATE_INTERVAL_SECONDS=3600           # Data generation interval (seconds)
VITE_API_BASE=http://localhost:8080      # Backend API base URL
```

---

## 🚀 Getting Started

### Prerequisites
- Docker & Docker Compose
- Or: Node 18+, Go 1.20+, MongoDB 6

### With Docker (Recommended)

```bash
# Clone repository
git clone <repo-url>
cd graph-hour

# Create .env file
cp .env.example .env

# Start all services
docker-compose up --build

# Access:
# - Frontend: http://localhost:5173
# - Backend API: http://localhost:8080/api/graph-data
# - MongoDB: mongodb://localhost:27017
```

### Without Docker

**Backend:**
```bash
cd backend
go mod download
go run main.go handlers.go model.go db.go
```

**Frontend:**
```bash
cd frontend
npm install --legacy-peer-deps
VITE_API_BASE=http://localhost:8080 npm run dev
```

---

## 📁 Project Structure

```
graph-hour/
├── backend/
│   ├── main.go           # Server setup & data generator
│   ├── handlers.go       # API endpoints
│   ├── db.go             # MongoDB connection & queries
│   ├── model.go          # GraphPoint struct
│   ├── Dockerfile        # Go build image
│   └── go.mod            # Dependencies
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx       # Main layout & container
│   │   ├── index.css     # Tailwind & global styles
│   │   ├── main.jsx      # React entry point
│   │   └── components/
│   │       └── HourlyGraph.jsx  # Chart component
│   ├── package.json      # Dependencies
│   ├── vite.config.js    # Build config
│   └── tailwind.config.cjs
│
├── docker-compose.yml    # Services orchestration
├── .env                  # Configuration
└── README.md
```

---

## 🎨 Dashboard Features

- ✨ **Modern SaaS Design** - Clean white background, subtle shadows, professional spacing
- 📊 **Multi-Layer Charts** - 3 independent data series with overlapping transparent fills
- 🎯 **Interactive Tooltips** - Glassmorphic design with color-coded values
- 📄 **PDF Export** - High-quality landscape PDF with title, chart, and legend
- 🔄 **Real-time Updates** - Data refreshes via background job every hour
- 📱 **Responsive Layout** - Adapts to different screen sizes

---

## 🔌 API Documentation

### GET /api/graph-data

Returns 24 hourly data points for the dashboard.

**Response:**
```http
HTTP/1.1 200 OK
Content-Type: application/json

[
  {
    "hour": 1,
    "label": "01:00",
    "valueA": 45,
    "valueB": -20,
    "valueC": 5
  },
  ...
]
```

**Error:**
```http
HTTP/1.1 500 Internal Server Error
Content-Type: application/json

{"error": "database error"}
```

---

## 🛠️ Development

### Adding New Chart Data Series

1. **Backend** (`model.go`): Add new field to `GraphPoint` struct
2. **Backend** (`handlers.go`): Include new field in response
3. **Frontend** (`HourlyGraph.jsx`): Add new `<Area />` component
4. **Frontend**: Update tooltip & legend

### Modifying Data Generation Interval

Set `SIMULATE_INTERVAL_SECONDS` in `.env`:
```env
SIMULATE_INTERVAL_SECONDS=60  # Generate data every 60 seconds
```

### Customizing Chart Colors

Edit color constants in `HourlyGraph.jsx`:
```javascript
// Green: #22C55E
// Yellow: #F59E0B
// Blue: #3B82F6
```

