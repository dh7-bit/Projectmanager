from bson import ObjectId
from flask import Blueprint, jsonify, request
from db import db

task_bp = Blueprint("task_bp", __name__)

tasks_collection = db["tasks"]


# =========================
# GET SINGLE TASK BY ID
# =========================
@task_bp.route("/individual/<task_id>", methods=["GET"])
def get_individual_task(task_id):

    try:
        task = tasks_collection.find_one({
            "_id": ObjectId(task_id)
        })

        if not task:
            return jsonify({"error": "Task not found"}), 404

        # convert ObjectId to string
        task["_id"] = str(task["_id"])

        return jsonify(task), 200

    except Exception as e:
        return jsonify({"error": "Invalid task id"}), 400
    
@task_bp.route("/tasks/update/<task_id>", methods=["PUT"])
def update_task(task_id):
     data=request.get_json('status')
     try:
        update_fields = {}

        # only allow status update for now
        if "status" in data:
            update_fields["status"] = data["status"]

        result = tasks_collection.update_one(
            {"_id": ObjectId(task_id)},
            {"$set": update_fields}
        )

        if result.matched_count == 0:
            return jsonify({"error": "Task not found"}), 404

        return jsonify({
            "message": "Task updated successfully"
        }), 200

     except:
        return jsonify({"error": "Invalid task id"}), 400
