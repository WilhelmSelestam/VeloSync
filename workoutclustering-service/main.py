from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import numpy as np
from sklearn.cluster import KMeans

app = FastAPI(title="Stream Clustering API")

# 1. Define the shape of the data Next.js will send
class StreamSummary(BaseModel):
    stream_id: str
    average_value: float
    datapoints_in_range: int

# (Optional) Pre-train or load a model here. 
# For this example, we'll create a dummy K-Means model.
dummy_training_data = np.array([[50, 10], [55, 12], [120, 80], [125, 85]])
model = KMeans(n_clusters=2, random_state=42, n_init="auto").fit(dummy_training_data)

@app.get("/health")
def health_check():
    return {"status": "healthy"}

@app.post("/predict-cluster")
def predict_cluster(data: StreamSummary):
    try:
        # 2. Convert incoming data into a NumPy array
        features = np.array([[data.average_value, data.datapoints_in_range]])
        
        # 3. Run the clustering prediction
        cluster_id = model.predict(features)[0]
        
        # 4. Return the result to Next.js
        return {
            "stream_id": data.stream_id,
            "assigned_cluster": int(cluster_id)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))