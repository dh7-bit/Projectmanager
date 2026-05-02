from flask import Blueprint, request, jsonify
from db import projects_collection

allprojects = Blueprint("loadingprojects", __name__)

@allprojects.route("/allprojects", methods=["POST"])
def get_projects():
    data = request.get_json(silent=True)

    if not data:
        return jsonify({"error": "Invalid request body"}), 400

    email = data.get("email")

    if not email:
        return jsonify({"error": "Email required"}), 400

    projects = projects_collection.find({
        "$or": [
            {"adminEmail": email},
            {"members": {"$in": [email]}}
        ]
    })

    result = []
    for p in projects:
        result.append({
            "id": str(p["_id"]),
            "name": p["name"],
            "adminEmail": p["adminEmail"],
            "members": p.get("members", []),
            "createdAt": p.get("createdAt")
        })

    return jsonify(result), 200