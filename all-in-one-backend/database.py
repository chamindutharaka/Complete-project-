from flask_mongoengine import MongoEngine
from pymongo import MongoClient
from config import Config

# MongoEngine instance
db = MongoEngine()

# Raw PyMongo instance for backwards compatibility with backend/auth.py
raw_mongo_client = MongoClient(Config.MONGODB_URI)
raw_db = raw_mongo_client["cattle_db"] # Use cattle_db database name
users_collection = raw_db["users"]
diagnosis_history = raw_db["diagnosis_history"]

def init_db(app):
    app.config['MONGODB_SETTINGS'] = {
        'host': Config.MONGODB_URI
    }
    db.init_app(app)
