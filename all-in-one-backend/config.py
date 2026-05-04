import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    # MongoDB settings
    MONGODB_URI = os.getenv(
        "MONGODB_URI", 
        "mongodb+srv://cattle_admin:Q76MjUvrZJExmpxw@cattle-ai-cluster.kjtctr0.mongodb.net/cattle_db?retryWrites=true&w=majority&appName=cattle-ai-cluster"
    )

    # Auth & JWT settings
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "super-secret-research-key")
    SECRET_KEY = os.getenv("SECRET_KEY", "another-secret-key")

    # Firebase Settings
    FIREBASE_DATABASE_URL = os.getenv("FIREBASE_DATABASE_URL", "https://cattle-ai-system-default-rtdb.asia-southeast1.firebasedatabase.app")
    FIREBASE_API_KEY = os.getenv("FIREBASE_API_KEY", "AIzaSyCiCvPiGisZvfhI9Y-TPd9ZDARPjPxTvzk")

    # Google Sheets Settings for backend
    SHEET_ID = os.getenv("SHEET_ID", "")
    GOOGLE_SERVICE_ACC_CREDS = os.getenv("GOOGLE_SERVICE_ACC_CREDS", "google-creds.json")

    # DL Service settings
    SEQUENCE_LENGTH = int(os.getenv("SEQUENCE_LENGTH", 30))
