from flask import Blueprint, request, jsonify
from models import User
from flask_jwt_extended import create_access_token
from werkzeug.security import generate_password_hash, check_password_hash
from flask_bcrypt import Bcrypt

auth_bp = Blueprint('auth', __name__)
bcrypt = Bcrypt()

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    
    # Support both username/email fields
    username = data.get('username') or data.get('name')
    email = data.get('email')
    password = data.get('password')
    phone = data.get('phone')
    
    if not username or not password:
        return jsonify({"message": "Username and password required", "error": "Missing required fields"}), 400
        
    if User.objects(username=username).first() or (email and User.objects(email=email).first()):
        return jsonify({"message": "User already exists", "error": "User already exists"}), 409
        
    hashed_password = generate_password_hash(password)
    new_user = User(username=username, password=hashed_password, phone=phone, email=email)
    
    try:
        new_user.save()
        return jsonify({"message": "User registered successfully"}), 201
    except Exception as e:
        return jsonify({"message": str(e), "error": str(e)}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    
    if email:
        user = User.objects(email=email).first()
    else:
        user = User.objects(username=username).first()
        
    if not user:
        return jsonify({"message": "User not found", "error": "User not found"}), 404
        
    if check_password_hash(user.password, password) or (bcrypt.check_password_hash(user.password, password) if user.password.startswith('$2b$') else False):
        access_token = create_access_token(identity=str(user.id))
        return jsonify({
            "token": access_token, 
            "username": user.username, 
            "role": user.role,
            "message": "Login successful",
            "user": user.username,
            "email": user.email
        }), 200
        
    return jsonify({"message": "Invalid credentials", "error": "Invalid password"}), 401
