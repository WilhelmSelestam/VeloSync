from fastapi import FastAPI, HTTPException, Depends
from pydantic import BaseModel
import numpy as np
from sklearn.cluster import KMeans
from pydantic import BaseModel
from typing import List, Optional
import os
from supabase import create_client, Client
import re
from dotenv import load_dotenv

app = FastAPI()

class StreamSummary(BaseModel):
    stream_id: str
    average_value: float
    datapoints_in_range: int

dummy_training_data = np.array([[50, 10], [55, 12], [120, 80], [125, 85]])
model = KMeans(n_clusters=2, random_state=42, n_init="auto").fit(dummy_training_data)


@app.get("/health")
def health_check():
    return {"status": "healthy"}

@app.post("/predict-cluster")
def predict_cluster(data: StreamSummary):
    try:
        features = np.array([[data.average_value, data.datapoints_in_range]])
        
        cluster_id = model.predict(features)[0]
        
        return {
            "stream_id": data.stream_id,
            "assigned_cluster": int(cluster_id)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
    



def parse_workout_duration(description: str) -> int:
    total_seconds = 0
    current_multiplier = 1
    
    lines = [line.strip() for line in description.split('\n') if line.strip()]
    
    for line in lines:
        if re.match(r'^\d+x$', line.lower()):
            current_multiplier = int(line[:-1])
            continue
            
        minutes_match = re.search(r'(\d+)m', line.lower())
        seconds_match = re.search(r'(\d+)s', line.lower())
        
        step_seconds = 0
        if minutes_match:
            step_seconds += int(minutes_match.group(1)) * 60
        if seconds_match:
            step_seconds += int(seconds_match.group(1))
            
        if step_seconds > 0:
            total_seconds += (step_seconds * current_multiplier)
            
    return total_seconds

load_dotenv()

url: str = os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
key: str = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
supabase: Client = create_client(url, key)

class RouteRecommendation(BaseModel):
    activity_id: str
    name: str
    distance: float
    duration: int
    match_score: float

@app.get("/api/workouts/{workout_id}/recommend-routes", response_model=List[RouteRecommendation])
async def recommend_routes(workout_id: str, user_id: str):
    workout_res = supabase.table("planned_workouts").select("*").eq("id", workout_id).eq("user_id", user_id).single().execute()
    
    if not workout_res.data:
        raise HTTPException(status_code=404, detail="Workout not found")
        
    workout = workout_res.data
    description = workout.get("description", "")
    
    # 2. Parse total target duration
    target_duration_sec = parse_workout_duration(description)
    
    if target_duration_sec == 0:
        raise HTTPException(status_code=400, detail="Could not parse duration from workout description")

    # Define acceptable time bounds (± 15%)
    min_duration = target_duration_sec * 0.85
    max_duration = target_duration_sec * 1.15

    # 3. Fetch candidate activities from Supabase
    # In production, you might want to fetch only the last 6-12 months of activities 
    # to account for current fitness and road conditions.
    activities_res = supabase.table("activities") \
        .select("id, provider_activity_id, name, distance, moving_time, average_power, normalized_power, type") \
        .eq("user_id", user_id) \
        .gte("moving_time", min_duration) \
        .lte("moving_time", max_duration) \
        .execute()
        
    candidates = activities_res.data

    # 4. Rank the candidates
    # Detect if workout is "punchy" (Z6) or "steady" (Z2/Sweetspot)
    is_interval_heavy = "z5" in description.lower() or "z6" in description.lower()
    
    recommendations = []
    for act in candidates:
        # Calculate Variability Index (VI) = NP / AP
        # A perfectly steady ride has a VI of 1.0. Crits/punchy rides are 1.10+
        vi = act["normalized_power"] / act["average_power"] if act["average_power"] > 0 else 1.0
        
        # Base score based on how close the duration is
        duration_diff_percent = abs(act["moving_time"] - target_duration_sec) / target_duration_sec
        score = 100 - (duration_diff_percent * 100)
        
        # Adjust score based on workout character
        if is_interval_heavy and vi > 1.05:
            score += 15 # Bonus for routes that allowed high variability
        elif not is_interval_heavy and vi <= 1.05:
            score += 15 # Bonus for steady routes for Z2/Sweetspot days
            
        recommendations.append(
            RouteRecommendation(
                activity_id=act["provider_activity_id"],
                name=act["name"],
                distance=act["distance"],
                duration=act["moving_time"],
                match_score=round(score, 1)
            )
        )
        
    # 5. Sort by best score and return top 3
    recommendations.sort(key=lambda x: x.match_score, reverse=True)
    return recommendations[:3]