from datetime import datetime
from io import BytesIO

from flask import Blueprint, current_app, jsonify, request
from werkzeug.datastructures import FileStorage

from models import Cattle
from routes.cattle import LUMPY_PREDICTIONS, resolve_status, serialize_cattle

dashboard_bp = Blueprint('dashboard', __name__)


def is_alert_record(cattle):
    prediction = cattle.prediction or ""
    temperature = cattle.temperature if cattle.temperature is not None else 0
    return temperature > 39 or prediction in LUMPY_PREDICTIONS or cattle.status == "Lumpy Alert"


@dashboard_bp.route('/api/stats', methods=['GET'])
def get_stats():
    cattle = list(Cattle.objects())
    total = len(cattle)

    temperatures = [c.temperature for c in cattle if c.temperature is not None]
    weights = [c.weight for c in cattle if c.weight is not None]
    lumpy_alerts = sum(1 for c in cattle if (c.prediction or "") in LUMPY_PREDICTIONS or c.status == "Lumpy Alert")

    return jsonify({
        "total": total,
        "avg_temp": round(sum(temperatures) / len(temperatures), 1) if temperatures else 0,
        "avg_weight": round(sum(weights) / len(weights)) if weights else 0,
        "lumpy_alerts": lumpy_alerts
    }), 200


@dashboard_bp.route('/api/alerts', methods=['GET'])
def get_alerts():
    alerts = [c for c in Cattle.objects() if is_alert_record(c)]
    alerts.sort(key=lambda c: c.created_at or datetime.min, reverse=True)
    return jsonify([serialize_cattle(c) for c in alerts]), 200


@dashboard_bp.route('/api/predict-and-save', methods=['POST'])
def predict_and_save():
    if "file" not in request.files:
        return jsonify({"error": "Image file is required"}), 400

    tag_id = request.form.get("tag_id") or request.form.get("tagId") or request.form.get("id")
    breed = request.form.get("breed")
    weight = request.form.get("weight")
    temperature = request.form.get("temperature") or request.form.get("temp")

    if not tag_id or not breed:
        return jsonify({"error": "tag_id and breed are required"}), 400

    try:
        temperature_value = float(temperature) if temperature not in (None, "") else None
        weight_value = float(weight) if weight not in (None, "") else 0

        uploaded = request.files["file"]
        file_bytes = uploaded.read()
        prediction_file = FileStorage(
            stream=BytesIO(file_bytes),
            filename=uploaded.filename,
            content_type=uploaded.content_type
        )

        # Reuse the existing AI endpoint so prediction behavior stays identical.
        with current_app.test_client() as client:
            prediction_response = client.post(
                "/predict",
                data={"file": prediction_file},
                content_type="multipart/form-data"
            )

        prediction_payload = prediction_response.get_json() or {}
        if prediction_response.status_code >= 400:
            return jsonify(prediction_payload), prediction_response.status_code

        raw_prediction = prediction_payload.get("prediction", "Not Predicted")
        prediction = "Lumpy Skin Disease" if raw_prediction == "Lumpy" else raw_prediction
        status = resolve_status(temperature_value, prediction)

        cattle = Cattle.objects(tag_id=tag_id).first() or Cattle(tag_id=tag_id)
        cattle.device_id = cattle.device_id or tag_id
        cattle.name = cattle.name or breed
        cattle.breed = breed
        cattle.weight = weight_value
        cattle.temperature = temperature_value
        cattle.prediction = prediction
        cattle.status = status
        cattle.save()

        return jsonify({
            **prediction_payload,
            "prediction": prediction,
            "cattle": serialize_cattle(cattle)
        }), 201
    except ValueError:
        return jsonify({"error": "Weight and temperature must be valid numbers"}), 400
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500
