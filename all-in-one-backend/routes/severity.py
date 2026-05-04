from flask import Blueprint, request, jsonify
import cv2
import numpy as np
from PIL import Image
import base64
import torch
from torchvision import transforms, models
import torch.nn as nn
import os

severity_bp = Blueprint('severity', __name__)

# --------------------------------------------------
# CNN MODEL LOADING (once at startup, not per request)
# --------------------------------------------------
_device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
_MODEL_DIR = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "models_data"
)

_cnn_model = None
_class_names = []
_CONFIDENCE_THRESHOLD = 0.60

# Image transform — must match ResNet18 training configuration
_transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
])


def _load_cnn_model():
    """Load the ResNet18 CNN model and class labels once at import time."""
    global _cnn_model, _class_names

    model_path = os.path.join(_MODEL_DIR, "cow_cnn_model.pth")
    labels_path = os.path.join(_MODEL_DIR, "labels.txt")

    # Load ResNet18 with 3 output classes
    try:
        model = models.resnet18(weights=None)
        model.fc = nn.Linear(model.fc.in_features, 3)
        model.load_state_dict(torch.load(model_path, map_location=_device))
        model.to(_device)
        model.eval()
        _cnn_model = model
        print("✅  [Severity] cow_cnn_model.pth loaded successfully")
    except Exception as e:
        print(f"❌  [Severity] Failed to load cow_cnn_model.pth: {e}")

    # Load class labels
    try:
        with open(labels_path, "r") as f:
            _class_names = [line.strip() for line in f.readlines() if line.strip()]
        print(f"✅  [Severity] Labels loaded: {_class_names}")
    except Exception as e:
        _class_names = ["healthy", "lumpy", "infected"]
        print(f"⚠️  [Severity] labels.txt not found, using defaults: {_class_names}")


# Load model at module import time
_load_cnn_model()


# --------------------------------------------------
# CNN INFERENCE FUNCTION
# --------------------------------------------------
def _classify_image(pil_image):
    """
    Run CNN inference on a PIL image.

    Returns:
        dict with keys:
            - predicted_class (str): class name from labels
            - confidence (float): softmax probability (0-1)
            - all_probabilities (dict): {class_name: probability}
    """
    if _cnn_model is None:
        return None

    input_tensor = _transform(pil_image).unsqueeze(0).to(_device)

    with torch.no_grad():
        output = _cnn_model(input_tensor)
        probabilities = torch.softmax(output, dim=1)[0]

    probs_dict = {}
    for i, name in enumerate(_class_names):
        probs_dict[name] = round(probabilities[i].item(), 4)

    predicted_index = probabilities.argmax().item()
    predicted_class = _class_names[predicted_index]
    confidence = probabilities[predicted_index].item()

    return {
        "predicted_class": predicted_class,
        "confidence": confidence,
        "all_probabilities": probs_dict,
    }


# --------------------------------------------------
# OPENCV SEVERITY ANALYSIS (existing logic preserved)
# --------------------------------------------------
def _compute_severity(pil_image):
    """
    Run OpenCV-based lesion segmentation and severity scoring.
    Returns the full severity result dict.
    """
    img = np.array(pil_image)

    # Resize for consistency
    img_resized = cv2.resize(img, (224, 224))
    gray = cv2.cvtColor(img_resized, cv2.COLOR_RGB2GRAY)

    # Lesion segmentation
    thresh = cv2.adaptiveThreshold(
        gray, 255, cv2.ADAPTIVE_THRESH_MEAN_C, cv2.THRESH_BINARY_INV, 21, 10
    )

    # Pixel statistics
    lesion_pixels = int(np.sum(thresh == 255))
    total_pixels = int(thresh.size)
    severity_percent = (lesion_pixels / total_pixels) * 100

    # Severity score (0 - 100 scale)
    severity_score = min(round(severity_percent * 3.5, 2), 100)

    # Confidence estimation
    confidence = round(70 + (severity_percent / 100) * 30, 2)

    # Severity classification
    if severity_percent < 10:
        severity = "Low"
        risk = "Low Risk"
        recommendation = [
            "Monitor the cow daily",
            "Keep the wound area clean",
            "Check for lesion growth"
        ]
    elif severity_percent < 30:
        severity = "Moderate"
        risk = "Medium Risk"
        recommendation = [
            "Isolate the cow",
            "Apply antiseptic treatment",
            "Monitor lesion progression every 24 hours"
        ]
    else:
        severity = "High"
        risk = "High Risk"
        recommendation = [
            "Immediate veterinary attention required",
            "Isolate the infected animal",
            "Start medical treatment"
        ]

    # Heatmap visualization
    heatmap = cv2.applyColorMap(gray, cv2.COLORMAP_JET)

    # Boundary detection
    contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    boundary_img = img_resized.copy()
    cv2.drawContours(boundary_img, contours, -1, (0, 255, 0), 2)

    # Encode images to base64
    _, seg_buffer = cv2.imencode('.png', thresh)
    seg_base64 = base64.b64encode(seg_buffer).decode('utf-8')

    _, heat_buffer = cv2.imencode('.png', heatmap)
    heat_base64 = base64.b64encode(heat_buffer).decode('utf-8')

    _, bound_buffer = cv2.imencode('.png', boundary_img)
    bound_base64 = base64.b64encode(bound_buffer).decode('utf-8')

    return {
        "severity": severity,
        "risk": risk,
        "percentage": round(severity_percent, 2),
        "severity_score": severity_score,
        "confidence": confidence,
        "lesion_pixels": lesion_pixels,
        "total_pixels": total_pixels,
        "recommendation": recommendation,
        "segmentation": seg_base64,
        "heatmap": heat_base64,
        "boundary": bound_base64,
    }


# --------------------------------------------------
# ROUTE: /predict-severity
# --------------------------------------------------
@severity_bp.route("/predict-severity", methods=["POST"])
def predict_severity():
    try:
        if "image" not in request.files:
            return jsonify({"error": "No image provided"}), 400

        file = request.files["image"]
        image = Image.open(file).convert("RGB")

        # --------------------------------------------------
        # STEP 1: CNN Classification
        # --------------------------------------------------
        classification = _classify_image(image)

        if classification is None:
            return jsonify({
                "error": "CNN model not loaded. Please check server logs."
            }), 503

        predicted_class = classification["predicted_class"]
        cnn_confidence = classification["confidence"]
        all_probs = classification["all_probabilities"]

        # --------------------------------------------------
        # STEP 2: Validation Rules
        # --------------------------------------------------

        # Rule A — Low confidence → likely not a valid cattle image
        if cnn_confidence < _CONFIDENCE_THRESHOLD:
            return jsonify({
                "status": "invalid_image",
                "message": "The uploaded image is not recognized as a valid cattle image.",
                "disease": predicted_class,
                "disease_confidence": round(cnn_confidence * 100, 2),
                "all_probabilities": all_probs,
            })

        # Rule B — Healthy cow → skip severity analysis
        if predicted_class == "healthy":
            return jsonify({
                "status": "healthy",
                "message": "The cow appears healthy. No disease or lesion detected.",
                "disease": "healthy",
                "disease_confidence": round(cnn_confidence * 100, 2),
                "all_probabilities": all_probs,
                "severity": "None",
                "risk": "No Risk",
                "severity_score": 0,
                "percentage": 0,
                "recommendation": [
                    "No treatment required",
                    "Continue routine health monitoring",
                    "Maintain regular vaccination schedule"
                ],
            })

        # Rule C — Diseased (lumpy / infected) → proceed to severity
        # --------------------------------------------------
        # STEP 3: OpenCV Severity Analysis
        # --------------------------------------------------
        severity_result = _compute_severity(image)

        # Merge CNN classification into the severity response
        severity_result["status"] = "diseased"
        severity_result["disease"] = predicted_class
        severity_result["disease_confidence"] = round(cnn_confidence * 100, 2)
        severity_result["all_probabilities"] = all_probs

        return jsonify(severity_result)

    except Exception as e:
        return jsonify({"error": str(e)}), 500
