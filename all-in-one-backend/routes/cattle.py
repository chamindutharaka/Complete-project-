from flask import Blueprint, request, jsonify
from models import Cattle, SensorReading, Alert

cattle_bp = Blueprint('cattle', __name__)

LUMPY_PREDICTIONS = {"Lumpy Disease", "Lumpy Skin Disease", "Lumpy"}

def resolve_status(temperature, prediction=None):
    if prediction in LUMPY_PREDICTIONS:
        return "Lumpy Alert"
    if temperature is not None and float(temperature) > 39:
        return "Fever Alert"
    return "Healthy"

def serialize_cattle(c):
    latest = SensorReading.objects(cattle=c).order_by('-created_at').first()
    readings = []
    if latest:
        readings.append({
            "id": str(latest.id),
            "temperature": latest.temperature,
            "humidity": latest.humidity,
            "heartRate": latest.heart_rate,
            "distance": latest.distance,
            "createdAt": latest.created_at.isoformat()
        })

    return {
        "id": str(c.id),
        "tag_id": c.tag_id or c.device_id or str(c.id),
        "breed": c.breed or c.name or "Unknown",
        "weight": c.weight or 0,
        "temperature": c.temperature if c.temperature is not None else (latest.temperature if latest else 0),
        "status": c.status or "Healthy",
        "prediction": c.prediction or "Not Predicted",
        "created_at": c.created_at.isoformat() if c.created_at else None,
        # Existing API shape kept for current monitoring screens.
        "deviceId": c.device_id,
        "name": c.name,
        "sensorReadings": readings
    }

@cattle_bp.route('/', methods=['GET'])
def get_all_cattle():
    cattle_list = Cattle.objects()
    return jsonify([serialize_cattle(c) for c in cattle_list]), 200

@cattle_bp.route('/', methods=['POST'])
def add_cattle():
    data = request.get_json()

    tag_id = data.get('tag_id') or data.get('tagId') or data.get('id')
    breed = data.get('breed')
    weight = data.get('weight')
    temperature = data.get('temperature', data.get('temp'))

    if tag_id or breed or weight is not None or temperature is not None:
        if not tag_id or not breed:
            return jsonify({"message": "Tag ID and breed are required"}), 400
        if Cattle.objects(tag_id=tag_id).first():
            return jsonify({"message": "Tag ID already registered"}), 400

        temperature = float(temperature) if temperature not in (None, "") else None
        prediction = data.get('prediction') or "Not Predicted"
        new_cattle = Cattle(
            device_id=tag_id,
            name=breed,
            tag_id=tag_id,
            breed=breed,
            weight=float(weight) if weight not in (None, "") else 0,
            temperature=temperature,
            prediction=prediction,
            status=data.get('status') or resolve_status(temperature, prediction)
        )
    else:
        name = data.get('name')
        device_id = data.get('deviceId')

        if not name or not device_id:
            return jsonify({"message": "Name and Device ID required"}), 400
        if Cattle.objects(device_id=device_id).first():
            return jsonify({"message": "Device ID already registered"}), 400

        new_cattle = Cattle(name=name, device_id=device_id)

    new_cattle.save()
    return jsonify(serialize_cattle(new_cattle)), 201

@cattle_bp.route('/<id>', methods=['GET'])
def get_cattle(id):
    try:
        cattle = Cattle.objects.get(id=id)
    except Exception:
        return jsonify({"message": "Cattle not found"}), 404
        
    readings = SensorReading.objects(cattle=cattle).order_by('-created_at').limit(100)
    alerts = Alert.objects(cattle=cattle).order_by('-created_at').limit(20)
    
    return jsonify({
        "id": str(cattle.id),
        "name": cattle.name,
        "deviceId": cattle.device_id,
        "sensorReadings": [{
            "id": str(r.id),
            "temperature": r.temperature,
            "humidity": r.humidity,
            "heartRate": r.heart_rate,
            "distance": r.distance,
            "createdAt": r.created_at.isoformat()
        } for r in readings],
        "alerts": [{
            "id": str(a.id),
            "message": a.message,
            "level": a.level,
            "createdAt": a.created_at.isoformat()
        } for a in alerts]
    })
