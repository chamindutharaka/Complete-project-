from flask_socketio import SocketIO
from flask_jwt_extended import JWTManager
from flask_cors import CORS

socketio = SocketIO(cors_allowed_origins="*")
jwt = JWTManager()
cors = CORS()
