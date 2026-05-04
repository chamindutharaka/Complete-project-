from flask import Blueprint, request, jsonify
import torch
from torchvision import transforms
from PIL import Image
import io
import cv2
import numpy as np
import base64
from Net import SimpleCNN
import os

disease_bp = Blueprint('disease', __name__)

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
image_check_labels = ["cow", "not_a_cow"]
class_labels = ["Healthy", "Lumpy"]

# Load models
image_check_model = SimpleCNN(num_classes=len(image_check_labels))
disease_model = SimpleCNN(num_classes=len(class_labels))

try:
    image_check_model.load_state_dict(torch.load("models_data/image_check.pth", map_location=device))
    image_check_model.to(device).eval()
except Exception as e:
    print(f"Failed to load image_check.pth: {e}")

try:
    disease_model.load_state_dict(torch.load("models_data/model.pth", map_location=device))
    disease_model.to(device).eval()
except Exception as e:
    print(f"Failed to load model.pth: {e}")

transform = transforms.Compose([
    transforms.Resize((128, 128)),
    transforms.ToTensor(),
    transforms.Normalize([0.5, 0.5, 0.5], [0.5, 0.5, 0.5])
])

def is_cow_image(image_tensor, threshold=0.7):
    with torch.no_grad():
        outputs = image_check_model(image_tensor)
        probs = torch.softmax(outputs, dim=1)
        predicted = torch.argmax(probs, dim=1).item()
        confidence = probs[0][predicted].item()
    label = image_check_labels[predicted]
    if label == "cow" and confidence >= threshold:
        return True, confidence
    return False, confidence

def single_scale_retinex(img, sigma):
    blur = cv2.GaussianBlur(img, (0, 0), sigma)
    return np.log1p(img) - np.log1p(blur)

def apply_retinex(image_pil):
    img = np.array(image_pil).astype(np.float32) + 1.0
    img /= 255.0
    sigmas = [15, 80, 250]
    enhanced_images = []
    for sigma in sigmas:
        ret = single_scale_retinex(img, sigma)
        ret = cv2.normalize(ret, None, 0, 1, cv2.NORM_MINMAX)
        enhanced_images.append(ret)
    return enhanced_images

from skimage.metrics import structural_similarity as ssim

def select_best_by_ssim(original_pil, enhanced_list):
    original = np.array(original_pil)
    original_gray = cv2.cvtColor(original, cv2.COLOR_RGB2GRAY)
    best_score, best_image = -1, None
    for enhanced in enhanced_list:
        enhanced_uint8 = (enhanced * 255).astype(np.uint8)
        enhanced_gray = cv2.cvtColor(enhanced_uint8, cv2.COLOR_RGB2GRAY)
        score = ssim(original_gray, enhanced_gray, data_range=255)
        if score > best_score:
            best_score = score
            best_image = enhanced_uint8
    return best_image if best_image is not None else original

def encode_image(img_array):
    img_bgr = cv2.cvtColor(img_array, cv2.COLOR_RGB2BGR) if len(img_array.shape) == 3 else img_array
    _, buffer = cv2.imencode('.png', img_bgr)
    return base64.b64encode(buffer).decode('utf-8')

def generate_visual_diagnostics(image_np):
    gray = cv2.cvtColor(image_np, cv2.COLOR_RGB2GRAY)
    edges = cv2.Canny(gray, 50, 150)
    boundary_img = cv2.cvtColor(edges, cv2.COLOR_GRAY2RGB)
    _, mask = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)
    segmentation_img = cv2.bitwise_and(image_np, image_np, mask=mask)
    heatmap_img = cv2.applyColorMap(gray, cv2.COLORMAP_INFERNO)
    blur = cv2.GaussianBlur(gray, (0, 0), 15)
    attention_img = cv2.applyColorMap(blur, cv2.COLORMAP_TURBO)
    return {
        "segmentation": encode_image(segmentation_img),
        "boundary": encode_image(boundary_img),
        "heatmap": encode_image(heatmap_img),
        "attention_map": encode_image(attention_img)
    }

@disease_bp.route("/predict", methods=["POST"])
def predict():
    if "file" not in request.files: return jsonify({"error": "No file"}), 400
    file = request.files["file"]
    if not file.filename: return jsonify({"error": "Empty filename"}), 400

    try:
        original_image = Image.open(io.BytesIO(file.read())).convert("RGB")
        check_tensor = transform(original_image).unsqueeze(0).to(device)
        is_cow, cow_conf = is_cow_image(check_tensor)

        if not is_cow:
            return jsonify({"error": "Not a cattle image", "cow_confidence": round(cow_conf * 100, 2)}), 400

        retinex_images = apply_retinex(original_image)
        best_image = select_best_by_ssim(original_image, retinex_images)
        visual_maps = generate_visual_diagnostics(best_image)

        image = Image.fromarray(best_image)
        image = transform(image).unsqueeze(0).to(device)

        with torch.no_grad():
            outputs = disease_model(image)
            probs = torch.softmax(outputs, dim=1)
            predicted = torch.argmax(probs, dim=1).item()
            label = class_labels[predicted]
            confidence = probs[0][predicted].item()

        return jsonify({
            "prediction": label,
            "confidence": round(confidence * 100, 2),
            "cow_confidence": round(cow_conf * 100, 2),
            "segmentation": visual_maps["segmentation"],
            "boundary": visual_maps["boundary"],
            "heatmap": visual_maps["heatmap"],
            "attention_map": visual_maps["attention_map"]
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500
