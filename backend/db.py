from pymongo import MongoClient
import os
from dotenv import load_dotenv

# load environment variables
load_dotenv()

# MongoDB connection
MONGO_URI = os.getenv("MONGODB")

client = MongoClient(MONGO_URI)

# database
db = client["team_task_manager"]

# collections
users_collection = db["users"]
projects_collection = db["projects"]
tasks_collection = db["tasks"]