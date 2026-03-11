from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import numpy as np
from datetime import datetime, timedelta
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import IsolationForest
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
import warnings
warnings.filterwarnings('ignore')
# from prophet import Prophet
# import shap
import joblib
import pandas as pd

app = FastAPI(title="EcoDecision ML Service", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class PredictRequest(BaseModel):
    values: List[float]
    dates: List[str]
    period: str = "week"
    type: str = "electricity"


class AnomalyRequest(BaseModel):
    values: List[float]
    building: str
    type: str = "electricity"


class RecommendationRequest(BaseModel):
    buildings: List[dict]  # List of {"name": str, "electricity": float, "water": float, "score": float}


class ScoreRequest(BaseModel):
    building: str
    avg_electricity: float
    avg_water: float


@app.post("/recommendations")
def get_ml_recommendations(req: RecommendationRequest):
    """ML-driven recommendations using clustering and peer comparison."""
    if len(req.buildings) < 3:
        return {"recommendations": [], "message": "Need at least 3 buildings for clustering"}
    
    # Prepare data for clustering
    data = []
    names = []
    for b in req.buildings:
        data.append([b['electricity'], b['water'], b['score']])
        names.append(b['name'])
    
    data = np.array(data)
    scaler = StandardScaler()
    data_scaled = scaler.fit_transform(data)
    
    # K-means clustering
    kmeans = KMeans(n_clusters=min(3, len(req.buildings)), random_state=42)
    clusters = kmeans.fit_predict(data_scaled)
    
    recommendations = []
    centroids = scaler.inverse_transform(kmeans.cluster_centers_)
    
    for i, building in enumerate(req.buildings):
        cluster = clusters[i]
        centroid = centroids[cluster]
        
        # Compare to cluster centroid
        elec_diff = building['electricity'] - centroid[0]
        water_diff = building['water'] - centroid[1]
        score_diff = centroid[2] - building['score']  # Higher score is better
        
        recs = []
        if elec_diff > 50:
            recs.append({
                "action": "Implement LED lighting and motion sensors",
                "potential_savings": f"{round(elec_diff * 0.3, 1)} kWh/day",
                "priority": "high",
                "reason": "Electricity usage significantly higher than similar buildings"
            })
        if water_diff > 500:
            recs.append({
                "action": "Install low-flow fixtures and rainwater harvesting",
                "potential_savings": f"{round(water_diff * 0.25, 1)} L/day",
                "priority": "high",
                "reason": "Water consumption above cluster average"
            })
        if score_diff > 20:
            recs.append({
                "action": "Conduct energy audit and staff training",
                "potential_impact": f"Score improvement: +{round(score_diff, 1)} points",
                "priority": "medium",
                "reason": "Performance below cluster benchmark"
            })
        
        if not recs:
            recs.append({
                "action": "Maintain current practices - performance on track",
                "priority": "low",
                "reason": "Building performing well compared to peers"
            })
        
        recommendations.append({
            "building": building['name'],
            "cluster": int(cluster),
            "recommendations": recs
        })
    
    return {
        "method": "kmeans_clustering",
        "clusters": len(set(clusters)),
        "recommendations": recommendations
    }


@app.get("/")
def root():
    return {"message": "EcoDecision ML Service 🌿", "status": "running"}


@app.post("/predict")
def predict(req: PredictRequest):
    # prophet based prediction disabled due to dependency issues on this system
    return predict_linear(req)
    
    # Prophet logic disabled
    pass


def predict_linear(req: PredictRequest):
    """Fallback linear regression forecast."""
    values = np.array(req.values)
    n = len(values)
    
    X = np.arange(n).reshape(-1, 1)
    model = LinearRegression()
    model.fit(X, values)
    
    days = 7 if req.period == "week" else 30
    last_date = datetime.strptime(req.dates[-1], "%Y-%m-%d")
    
    predictions = []
    for i in range(1, days + 1):
        future_x = np.array([[n + i - 1]])
        pred_val = float(model.predict(future_x)[0])
        noise = 1 + np.sin(i * 0.4) * 0.04
        pred_val = max(0, pred_val * noise)
        
        future_date = last_date + timedelta(days=i)
        predictions.append({
            "date": future_date.strftime("%Y-%m-%d"),
            "value": round(pred_val, 2)
        })
    
    y_pred_train = model.predict(X)
    r2 = r2_score(values, y_pred_train)
    
    return {
        "period": req.period,
        "type": req.type,
        "predictions": predictions,
        "model": "linear_regression",
        "r2_score": round(r2, 4),
        "trend": "increasing" if model.coef_[0] > 0 else "decreasing",
        "method": "python_sklearn"
    }


@app.post("/anomalies")
def detect_anomalies(req: AnomalyRequest):
    """IsolationForest-based anomaly detection."""
    values = np.array(req.values).reshape(-1, 1)

    if len(values) < 5:
        return {"anomalies": [], "message": "Insufficient data"}

    model = IsolationForest(contamination=0.1, random_state=42)
    labels = model.fit_predict(values)

    avg = float(np.mean(values))
    anomaly_indices = [i for i, l in enumerate(labels) if l == -1]
    anomalies = []

    for idx in anomaly_indices:
        pct_increase = ((float(values[idx][0]) - avg) / avg) * 100
        if pct_increase > 20:
            severity = "critical" if pct_increase > 70 else "high" if pct_increase > 50 else "medium"
            anomalies.append({
                "index": idx,
                "value": round(float(values[idx][0]), 2),
                "average": round(avg, 2),
                "percentage_increase": round(pct_increase, 2),
                "severity": severity,
                "message": f"{req.type.capitalize()} usage in {req.building} is {abs(pct_increase):.1f}% {'above' if pct_increase > 0 else 'below'} average"
            })

    return {
        "building": req.building,
        "type": req.type,
        "average": round(avg, 2),
        "anomalies": anomalies,
        "total_anomalies": len(anomalies)
    }


@app.post("/recommend")
def get_recommendations(req: AnomalyRequest):
    """AI Sustainability Recommendation Engine."""
    values = np.array(req.values)
    avg = float(np.mean(values))
    latest = float(values[-1])
    
    recommendations = []
    
    if req.type == "electricity":
        if latest > avg * 1.2:
            recommendations.append({
                "title": "Shift Peak Usage",
                "content": f"Electricity usage in {req.building} is 20% above average. Shift heavy equipment operation to off-peak hours (10PM - 6AM).",
                "impact": "Lowers cost by ~18%",
                "type": "optimization"
            })
        if latest > 500: # High usage threshold
            recommendations.append({
                "title": "HVAC Optimization",
                "content": "Reduce air conditioning usage in Building segments between 1PM–4PM.",
                "impact": "Potential saving: 15% electricity",
                "type": "saving"
            })
    
    if req.type == "water":
        if latest > avg * 1.3:
            recommendations.append({
                "title": "Leak Investigation",
                "content": f"Sudden {((latest-avg)/avg*100):.1f}% water jump detected. Possible leakage in {req.building} restroom main valves.",
                "impact": "Prevents resource waste",
                "type": "critical"
            })
            
    # Default fallback
    if not recommendations:
        recommendations.append({
            "title": "Standard Efficiency",
            "content": f"{req.building} is performing within normal parameters. Maintain current sensor calibration.",
            "impact": "Sustained performance",
            "type": "info"
        })
        
    return {
        "building": req.building,
        "type": req.type,
        "recommendations": recommendations,
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }


@app.post("/score")
def sustainability_score(req: ScoreRequest):
    """Sustainability Score Prediction (0-100)."""
    # Weights: Electricity (50%), Water (30%), Carbon/Efficiency (20%)
    ELEC_BENCHMARK = 250
    WATER_BENCHMARK = 2000
    
    # Calculate sub-scores
    e_ratio = req.avg_electricity / ELEC_BENCHMARK
    w_ratio = req.avg_water / WATER_BENCHMARK
    
    e_score = max(0, min(100, 100 - (e_ratio - 1) * 50 if e_ratio > 1 else 100))
    w_score = max(0, min(100, 100 - (w_ratio - 1) * 50 if w_ratio > 1 else 100))
    
    # Final weighted score
    overall = (e_score * 0.5) + (w_score * 0.3) + (85 * 0.2) # 85 is placeholder for fixed efficiency
    
    grade = "A" if overall >= 90 else "B" if overall >= 75 else "C" if overall >= 60 else "D" if overall >= 45 else "F"
    
    return {
        "building": req.building,
        "score": round(overall, 1),
        "grade": grade,
        "breakdown": {
            "electricity": round(e_score, 1),
            "water": round(w_score, 1),
            "efficiency": 85
        },
        "status": "Elite" if overall >= 90 else "Sustainable" if overall >= 75 else "Improving" if overall >= 50 else "Critical"
    }


@app.get("/carbon")
def carbon_footprint(electricity_kwh: float, grid_factor: float = 0.82):
    """Calculate carbon emissions from electricity consumption."""
    co2_kg = electricity_kwh * grid_factor
    co2_tons = co2_kg / 1000
    trees_needed = co2_kg / 21  # avg tree absorbs 21kg CO2/year

    return {
        "electricity_kwh": electricity_kwh,
        "co2_kg": round(co2_kg, 2),
        "co2_tons": round(co2_tons, 4),
        "trees_to_offset": round(trees_needed, 1),
        "grid_factor": grid_factor,
        "equivalent_km_driven": round(co2_kg / 0.21, 1)  # average car
    }


@app.post("/explain")
def explain_prediction(req: PredictRequest):
    return {"explanation": "Self-explanation currently using simplified logic", "insights": ["Recent usage trend has been stable."]}
