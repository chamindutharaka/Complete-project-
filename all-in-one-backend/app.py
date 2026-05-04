from flask import Flask, jsonify
from config import Config
from extensions import socketio, jwt, cors
from database import init_db

# Import blueprints
from routes.auth import auth_bp
from routes.disease import disease_bp
from routes.severity import severity_bp
from routes.anomaly import anomaly_bp
from routes.iot import iot_bp
from routes.cattle import cattle_bp
from routes.data import data_bp
from routes.camera import camera_bp
from routes.dashboard import dashboard_bp
from routes.diagnosis_logs import diagnosis_logs_bp

def create_app():
    app = Flask(__name__)
    app.url_map.strict_slashes = False
    
    # Load configuration
    app.config.from_object(Config)

    # Initialize Extensions
    init_db(app)
    jwt.init_app(app)
    socketio.init_app(app)
    cors.init_app(app, resources={r"/*": {"origins": "*"}}, supports_credentials=True)

    # Register Blueprints
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(cattle_bp, url_prefix='/api/cattle')
    app.register_blueprint(data_bp, url_prefix='/api/data')
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(diagnosis_logs_bp)
    app.register_blueprint(disease_bp, url_prefix='/') # /predict
    app.register_blueprint(severity_bp, url_prefix='/') # /predict-severity
    app.register_blueprint(anomaly_bp, url_prefix='/api/anomaly') # /health, /detect_anomaly
    app.register_blueprint(iot_bp, url_prefix='/') # /iot-data, /historical-data
    app.register_blueprint(camera_bp, url_prefix='/') # /iot-upload

    @app.route('/')
    def index():
        return jsonify({"message": "All-in-One Backend for Cattle AI is Running!"})

    return app

if __name__ == '__main__':
    app = create_app()
    socketio.run(app, host='0.0.0.0', port=5001, debug=True, allow_unsafe_werkzeug=True)
