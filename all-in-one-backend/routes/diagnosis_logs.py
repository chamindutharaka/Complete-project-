from datetime import datetime, time

from flask import Blueprint, jsonify, request

from models import Cattle, DiagnosisLog, SensorReading

diagnosis_logs_bp = Blueprint('diagnosis_logs', __name__)

LUMPY_LABELS = {"Lumpy", "Lumpy Disease", "Lumpy Skin Disease"}


def serialize_log(log):
    return {
        "id": str(log.id),
        "device_id": log.device_id,
        "prediction": log.prediction,
        "confidence": log.confidence,
        "temperature": log.temperature,
        "humidity": log.humidity,
        "created_at": log.created_at.isoformat() if log.created_at else None
    }


def parse_date(value, end_of_day=False):
    if not value:
        return None

    parsed = datetime.fromisoformat(value)
    if len(value) == 10:
        parsed_time = time.max if end_of_day else time.min
        parsed = datetime.combine(parsed.date(), parsed_time)
    return parsed


def latest_sensor_values(device_id=None):
    query = {}
    if device_id:
        cattle = Cattle.objects(device_id=device_id).first()
        if cattle:
            query["cattle"] = cattle

    latest = SensorReading.objects(**query).order_by('-created_at').first()
    if not latest:
        return None, None
    return latest.temperature, latest.humidity


@diagnosis_logs_bp.route('/api/diagnosis-logs', methods=['GET'])
def get_diagnosis_logs():
    start_date = parse_date(request.args.get('start_date'))
    end_date = parse_date(request.args.get('end_date'), end_of_day=True)

    filters = {}
    if start_date or end_date:
        filters["created_at"] = {}
        if start_date:
            filters["created_at"]["$gte"] = start_date
        if end_date:
            filters["created_at"]["$lte"] = end_date

    logs = DiagnosisLog.objects(__raw__=filters).order_by('-created_at')
    return jsonify([serialize_log(log) for log in logs]), 200


@diagnosis_logs_bp.route('/api/diagnosis-logs', methods=['POST'])
def create_diagnosis_log():
    data = request.get_json() or {}
    prediction = data.get("prediction")

    if prediction not in LUMPY_LABELS:
        return jsonify({"message": "Only lumpy diagnosis results are logged."}), 200

    device_id = data.get("device_id")
    temperature = data.get("temperature")
    humidity = data.get("humidity")

    if temperature is None or humidity is None:
        latest_temperature, latest_humidity = latest_sensor_values(device_id)
        temperature = latest_temperature if temperature is None else temperature
        humidity = latest_humidity if humidity is None else humidity

    log = DiagnosisLog(
        device_id=device_id,
        prediction="Lumpy Skin Disease" if prediction == "Lumpy" else prediction,
        confidence=float(data.get("confidence", 0) or 0),
        temperature=float(temperature) if temperature is not None else None,
        humidity=float(humidity) if humidity is not None else None
    )
    log.save()

    return jsonify(serialize_log(log)), 201
