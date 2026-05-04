from flask import Blueprint, jsonify
import gspread
from oauth2client.service_account import ServiceAccountCredentials
from config import Config
from pathlib import Path

iot_bp = Blueprint('iot', __name__)

BASE_DIR = Path(__file__).resolve().parent.parent
SHEET_SCOPES = [
    "https://spreadsheets.google.com/feeds",
    "https://www.googleapis.com/auth/drive"
]

def get_google_sheet():
    if not Config.SHEET_ID:
        raise RuntimeError("SHEET_ID is not configured")

    creds_path = Path(Config.GOOGLE_SERVICE_ACC_CREDS)
    if not creds_path.is_absolute():
        creds_path = BASE_DIR / creds_path

    if not creds_path.exists():
        raise FileNotFoundError(
            f"Google service account file not found: {creds_path}. "
            "Place google-creds.json in the backend folder or set GOOGLE_SERVICE_ACC_CREDS to the correct path."
        )

    creds = ServiceAccountCredentials.from_json_keyfile_name(str(creds_path), SHEET_SCOPES)
    client = gspread.authorize(creds)
    return client.open_by_key(Config.SHEET_ID).sheet1

def get_latest_sheet_data():
    try:
        sheet = get_google_sheet()
        all_records = sheet.get_all_records()
        
        if not all_records: return None

        latest = all_records[-1]
        return {
            "temperature": latest.get("Temperature"), 
            "humidity": latest.get("Humidity"),       
            "device_id": latest.get("DeviceID")       
        }, None
    except Exception as e:
        return None, str(e)
    
def get_historical_sheet_data():
    try:
        sheet = get_google_sheet()
        return sheet.get_all_records(), None
    except Exception as e:
        return [], str(e)

@iot_bp.route("/iot-data", methods=["GET"])
def get_iot_data():
    data, error = get_latest_sheet_data()
    if data:
        return jsonify(data)

    return jsonify({
        "temperature": None,
        "humidity": None,
        "device_id": None,
        "error": error or "No IoT data found in Google Sheets"
    }), 503
    
@iot_bp.route("/historical-data", methods=["GET"])
def get_historical_data():
    data, error = get_historical_sheet_data()
    if error:
        return jsonify({"error": error, "data": []}), 503
    return jsonify(data)
