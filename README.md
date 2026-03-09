# 🌿 EcoDecision AI – Intelligent Sustainability Decision Platform

A full-stack AI-powered web application for monitoring, analyzing, and optimizing campus resource consumption (electricity & water), with ML predictions, anomaly detection, carbon footprint tracking, and an AI chatbot.

---

## 📁 Project Structure

```
SUSTAINABILITY/
├── frontend/          # React + Tailwind + Chart.js (port 5173)
├── backend/           # Node.js + Express + MongoDB (port 5000)
├── ml-service/        # Python + FastAPI + Scikit-learn (port 5001)
├── sample-data/       # CSV seed data
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.9+
- MongoDB (running locally on port 27017)

---

### 1. Backend Setup

```bash
cd backend
npm install
```

**Configure environment** (`.env` already created):
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/ecodecision
JWT_SECRET=ecodecision_super_secret_key_2024
ML_SERVICE_URL=http://localhost:5001
GEMINI_API_KEY=   # optional – paste your Gemini key here for AI chat
```

**Seed the database:**
```bash
npm run seed
```

**Start the backend:**
```bash
npm run dev
```

---

### 2. ML Service Setup

```bash
cd ml-service
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 5001 --reload
```

> The ML service is optional – the backend has a built-in JS linear regression fallback.

---

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## 🔐 Login Credentials

| Role    | Username  | Password   |
|---------|-----------|------------|
| Admin   | admin     | admin123   |
| Manager | manager   | manager123 |

---

## 📱 Pages

| Page | Description |
|------|-------------|
| 🏠 Dashboard | KPI cards, trend charts, sustainability score |
| 📊 Data Entry | Add & manage resource readings |
| 📈 Analytics | Interactive charts, building comparisons |
| 🤖 Predictions | ML forecast for next 7/30 days |
| 🚨 Alerts | Anomaly detection & alerts |
| 📄 Reports | Sustainability report + AI recommendations |
| 💬 AI Chat | LLM-powered sustainability assistant |

---

## 🌍 API Endpoints

### Auth
- `POST /api/auth/login`
- `POST /api/auth/register`

### Resources
- `GET /api/resources`
- `POST /api/resources`
- `DELETE /api/resources/:id`

### Analytics
- `GET /api/analytics/summary`
- `GET /api/analytics/trends?period=daily|weekly|monthly`
- `GET /api/analytics/buildings`

### Predictions
- `GET /api/predictions?building=&type=electricity|water&period=week|month`

### Alerts
- `GET /api/alerts`
- `POST /api/alerts/detect`
- `PATCH /api/alerts/:id/resolve`

### Recommendations
- `GET /api/recommendations`

### Chatbot
- `POST /api/chatbot/message`

---

## 🧠 ML Service Endpoints (port 5001)

- `POST /predict` – Linear regression forecast
- `POST /anomalies` – IsolationForest anomaly detection
- `GET /carbon?electricity_kwh=N` – Carbon calculation
- `POST /score` – Sustainability score

---

## 🌱 Buildings Monitored

- Admin Block
- Library
- Science Lab
- Dormitory A
- Dormitory B

---

## ⚙️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Tailwind CSS, Chart.js, React Router |
| Backend | Node.js, Express, MongoDB, Mongoose, JWT |
| ML | Python, FastAPI, Scikit-learn, Pandas |
| AI Chat | Gemini API / Smart rule-based fallback |

---

## 📊 Sample Dataset

`sample-data/resource_data.csv` contains 50 rows of reference data. The seed script generates 180+ days of realistic data with seasonal patterns, weekend effects, and anomaly injections.

---

## 🤖 AI Chatbot

Works in two modes:
1. **Gemini API** – Add `GEMINI_API_KEY` to `.env` for full LLM responses
2. **Rule-based fallback** – Works out of the box with real database queries
