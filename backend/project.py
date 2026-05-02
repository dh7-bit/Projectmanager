from bson import ObjectId
from flask import Blueprint, request, jsonify
from datetime import datetime
from db import db  # your mongodb connection

project_bp = Blueprint("project_bp", __name__)

projects_collection = db["projects"]
tasks_collection = db["tasks"]


# =========================
# CREATE PROJECT
# =========================
@project_bp.route("/projects", methods=["POST"])
def create_project():
    data = request.json

    name = data.get("name")
    adminEmail = data.get("adminEmail")
    members = data.get("members", [])

    if not name or not adminEmail:
        return jsonify({"error": "Name and adminEmail required"}), 400
    existing_project = projects_collection.find_one({
        "name": name,
        "adminEmail": adminEmail
    })

    if existing_project:
        return jsonify({
            "error": "Project already exists for this admin"
        }), 409
    project = {
        "name": name,
        "adminEmail": adminEmail,
        "members": members,
        "createdAt": datetime.utcnow()
    }

    result = projects_collection.insert_one(project)

    return jsonify({
        "message": "Project created successfully",
        "projectId": str(result.inserted_id)
    }), 201


@project_bp.route("/projects/<project_id>", methods=["GET"])
def get_project(project_id):

    project = projects_collection.find_one({
        "_id": ObjectId(project_id)
    })

    if not project:
        return jsonify({"error": "Project not found"}), 404

    project["_id"] = str(project["_id"])

    return jsonify(project), 200


@project_bp.route("/tasks", methods=["POST"])
def create_task():
    data = request.json

    project_id = data.get("projectId")
    title = data.get("title")
    description = data.get("description", "")
    assignedTo = data.get("assignedTo")
    createdBy = data.get("createdBy")

    if not project_id or not title:
        return jsonify({"error": "projectId and title required"}), 400

    task = {
        "projectId": project_id,
        "title": title,
        "description": description,
        "assignedTo": assignedTo,
        "createdBy": createdBy,
        "status": "pending",
        "createdAt": datetime.utcnow()
    }

    result = tasks_collection.insert_one(task)

    return jsonify({
        "message": "Task created",
        "taskId": str(result.inserted_id)
    }), 201

@project_bp.route("/tasks/<project_id>", methods=["GET"])
def get_tasks(project_id):

    tasks = tasks_collection.find({"projectId": project_id})

    task_list = []

    for t in tasks:
        task_list.append({
            "_id": str(t["_id"]),
            "projectId": t["projectId"],
            "title": t["title"],
            "description": t.get("description", ""),
            "assignedTo": t.get("assignedTo", ""),
            "status": t.get("status", "pending"),
            "createdAt": t.get("createdAt")
        })

    return jsonify(task_list), 200