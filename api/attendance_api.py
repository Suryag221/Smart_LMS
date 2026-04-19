from flask import Flask, request, jsonify
from datetime import datetime
from pymongo import MongoClient
import uuid

app = Flask(__name__)

# MongoDB setup
mongo_client = MongoClient("mongodb://localhost:27017")  # Update if using remote DB
db = mongo_client["lms_database"]
attendance_collection = db["attendance"]

@app.route('/api/attendance/mark', methods=['POST'])
def mark_attendance():
    data = request.get_json()

    if not data or 'student_id' not in data:
        return jsonify({"status": "error", "message": "Missing student_id"}), 400

    attendance_entry = {
        "attendance_id": str(uuid.uuid4()),
        "student_id": data["student_id"],
        "course_name": data.get("course_name", "Unknown Course"),
        "timestamp": datetime.utcnow().isoformat()
    }

    attendance_collection.insert_one(attendance_entry)

    return jsonify({"status": "success", "data": attendance_entry}), 200

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
