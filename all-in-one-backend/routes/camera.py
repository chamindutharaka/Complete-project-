from flask import Blueprint, request, jsonify, send_file
from PIL import Image
import io
import os
import time
import requests

camera_bp = Blueprint('camera', __name__)

# ESP32_CAPTURE_URL = "http://172.30.232.130/capture"
ESP32_CAPTURE_URL = "http://10.94.111.130/capture"

@camera_bp.route("/iot-upload", methods=["POST"])
def iot_upload():
    try:
        image_bytes = request.data

        if not image_bytes:
            return jsonify({"error": "No image received"}), 400

        # Convert image
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")

        # Save image
        os.makedirs("uploads", exist_ok=True)
        filename = f"uploads/{int(time.time())}.jpg"
        image.save(filename)

        print(f"Image saved: {filename}")

        return jsonify({
            "status": "success",
            "message": "Image received"
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@camera_bp.route("/capture-esp32", methods=["GET"])
def capture_esp32():
    try:
        response = requests.get(ESP32_CAPTURE_URL, timeout=5)
        response.raise_for_status()

        content_type = response.headers.get("Content-Type", "image/jpeg")
        if not content_type.startswith("image/"):
            return jsonify({"error": "ESP32 response was not an image"}), 502

        return send_file(
            io.BytesIO(response.content),
            mimetype="image/jpeg",
            as_attachment=False,
            download_name="esp32-capture.jpg"
        )
    except requests.Timeout:
        return jsonify({"error": "Camera Offline: ESP32 capture timed out"}), 504
    except requests.RequestException as e:
        return jsonify({"error": f"Camera Offline: {e}"}), 503
    except Exception as e:
        return jsonify({"error": str(e)}), 500
