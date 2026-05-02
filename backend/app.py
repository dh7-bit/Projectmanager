from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime, timedelta
import jwt
import bcrypt
import os
from dotenv import load_dotenv
from project import project_bp
from db import users_collection
from loadingprojects import allprojects
from indivudaltask import task_bp

# load env
load_dotenv()

app = Flask(__name__)


CORS(
    app,
    resources={r"/*": {"origins": "https://projectmanager-1-2uik.onrender.com"}},
    supports_credentials=True
)

app.config["SECRET_KEY"] = os.getenv("JWT_SECRET")


# =========================
# Helper: Generate JWT
# =========================
def generate_token(user_id, email):
    payload = {
        "user_id": str(user_id),
        "email": email,
        "exp": datetime.utcnow() + timedelta(days=1000)
    }
    return jwt.encode(payload, app.config["SECRET_KEY"], algorithm="HS256")


# =========================
# SIGNUP / LOGIN COMBINED LOGIC
# =========================
@app.route("/auth/login", methods=["POST"])
def login():
    data = request.json

    email = data.get("email")
    password = data.get("password")
    name = data.get("name")  # optional for signup

    if not email or not password:
        return jsonify({"error": "Email and password required"}), 400

    # check if user exists
    user = users_collection.find_one({"email": email})

    # =========================
    # CASE 1: USER EXISTS → LOGIN
    # =========================
    if user:
        if bcrypt.checkpw(password.encode("utf-8"), user["password"]):
            token = generate_token(user["_id"], user["email"])

            return jsonify({
                "message": "Login successful",
                "token": token,
                "user": {
                    "id": str(user["_id"]),
                    "email": user["email"],
                    "name": user.get("name", "")
                }
            }), 200
        else:
            return jsonify({"error": "Invalid password"}), 401


    # =========================
    # CASE 2: USER NOT EXISTS → AUTO REGISTER
    # =========================

    hashed_password = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt())

    new_user = {
        "name": name or "",
        "email": email,
        "password": hashed_password
    }

    result = users_collection.insert_one(new_user)

    token = generate_token(result.inserted_id, email)

    return jsonify({
        "message": "User created & logged in",
        "token": token,
        "user": {
            "id": str(result.inserted_id),
            "email": email,
            "name": name or ""
        }
    }), 201


# =========================
# PROTECTED ROUTE EXAMPLE
# =========================
@app.route("/auth/me", methods=["GET"])
def get_me():
    token = request.headers.get("Authorization")

    if not token:
        return jsonify({"error": "Token missing"}), 401

    try:
        decoded = jwt.decode(token, app.config["SECRET_KEY"], algorithms=["HS256"])
        return jsonify({
            "message": "Token valid",
            "user": decoded
        })

    except jwt.ExpiredSignatureError:
        return jsonify({"error": "Token expired"}), 401

    except:
        return jsonify({"error": "Invalid token"}), 401

app.register_blueprint(project_bp)
app.register_blueprint(allprojects)
app.register_blueprint(task_bp)
# =========================
# RUN SERVER
# =========================
if __name__ == "__main__":
    app.run(debug=True)