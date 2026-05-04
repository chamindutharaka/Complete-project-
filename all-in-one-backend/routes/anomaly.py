from flask import Blueprint, request, jsonify
import numpy as np
import pandas as pd
import joblib
import os
from config import Config
from services.anomaly_detector import AnomalyDetector
from services.data_processor import DataProcessor

anomaly_bp = Blueprint('anomaly', __name__)

SEQUENCE_LENGTH = Config.SEQUENCE_LENGTH
N_FEATURES = 6
FEATURES   = ['temperature', 'humidity', 'heartRate', 'distance', 'hour', 'day_of_week']
MODELS_DIR = "models_data/iot_models"

processor = DataProcessor(sequence_length=SEQUENCE_LENGTH, features=FEATURES)
detector  = AnomalyDetector(
    sequence_length=SEQUENCE_LENGTH,
    n_features=N_FEATURES,
    model_path_prefix=os.path.join(MODELS_DIR, "cattle_"),
    threshold_path_prefix=os.path.join(MODELS_DIR, "threshold_cattle_"),
    global_model_path=os.path.join(MODELS_DIR, "global_model.h5"),
    global_threshold_path=os.path.join(MODELS_DIR, "global_threshold.joblib"),
)

scalers_path = os.path.join(MODELS_DIR, "scalers.joblib")
try:
    processor.scalers = joblib.load(scalers_path)
    print(f"✅  Scalers loaded: {list(processor.scalers.keys())}")
except FileNotFoundError:
    print("⚠️  Scalers not found. Run: python dl_service/train.py")

@anomaly_bp.route('/health', methods=['GET'])
def health():
    global_ready = os.path.exists(os.path.join(MODELS_DIR, "global_model.h5"))
    return jsonify({
        "status": "ok",
        "global_model_ready": global_ready,
        "scalers_loaded": len(processor.scalers),
    })

@anomaly_bp.route('/detect_anomaly', methods=['POST'])
def detect_anomaly():
    data = request.get_json()
    cattle_id = data.get('cattleId')
    current_reading = {
        'temperature': data.get('temperature'),
        'humidity':    data.get('humidity'),
        'heartRate':   data.get('heartRate'),
        'distance':    data.get('distance', 0),
        'createdAt':   data.get('createdAt'),
    }
    recent_history = data.get('recentHistory', [])

    required = ['temperature', 'humidity', 'heartRate', 'createdAt']
    missing  = [k for k in required if current_reading.get(k) is None]
    if not cattle_id or missing:
        return jsonify({"error": f"Missing fields: {missing or 'cattleId'}"}), 400

    if len(recent_history) < SEQUENCE_LENGTH - 1:
        return jsonify({
            "error": f"Need {SEQUENCE_LENGTH - 1} history readings, got {len(recent_history)}"
        }), 400

    full_sequence = recent_history[-(SEQUENCE_LENGTH - 1):] + [current_reading]
    df = pd.DataFrame(full_sequence)
    df['createdAt']   = pd.to_datetime(df['createdAt'])
    df['hour']        = df['createdAt'].dt.hour
    df['day_of_week'] = df['createdAt'].dt.dayofweek

    if 'distance' not in df.columns:
        df['distance'] = 0
    df['distance'] = df['distance'].fillna(0)
    df = df.sort_values('createdAt').reset_index(drop=True)

    missing_cols = [c for c in FEATURES if c not in df.columns]
    if missing_cols:
        return jsonify({"error": f"Missing features in payload: {missing_cols}"}), 400

    sequence_array = df[FEATURES].values.astype(np.float32)
    if len(sequence_array) != SEQUENCE_LENGTH:
        return jsonify({"error": f"Sequence length mismatch"}), 400

    try:
        normalised = processor.normalize_data(cattle_id=cattle_id, data=np.array([sequence_array]), fit=False)
    except ValueError as e:
        return jsonify({"error": str(e)}), 500

    is_anomaly, recon_error = detector.predict_anomaly(cattle_id, normalised[0])

    if recon_error is None:
        return jsonify({"error": "No model available."}), 503

    return jsonify({
        "cattleId": cattle_id,
        "is_anomaly": bool(is_anomaly),
        "reconstruction_error": float(recon_error),
        "model_used": "per_cow" if detector.load_model(cattle_id) else "global",
    })
