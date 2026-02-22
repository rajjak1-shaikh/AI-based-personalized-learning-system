from pymongo import MongoClient
from bson import ObjectId
from datetime import datetime
import os

# Mongo connection (reuse same DB as frontend)
MONGO_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
DB_NAME = os.getenv("MONGODB_DB", "eduai")

client = MongoClient(MONGO_URI)
db = client[DB_NAME]


class LearningSpace:
    collection = db["learningspaces"]

    @staticmethod
    def update_one(filter_query: dict, update_query: dict):
        # Convert string _id → ObjectId
        if "_id" in filter_query and isinstance(filter_query["_id"], str):
            filter_query["_id"] = ObjectId(filter_query["_id"])

        return LearningSpace.collection.update_one(
            filter_query,
            update_query,
        )

    @staticmethod
    def find_one(filter_query: dict):
        if "_id" in filter_query and isinstance(filter_query["_id"], str):
            filter_query["_id"] = ObjectId(filter_query["_id"])

        return LearningSpace.collection.find_one(filter_query)

    @staticmethod
    def create(data: dict):
        data["createdAt"] = datetime.utcnow()
        data["updatedAt"] = datetime.utcnow()
        return LearningSpace.collection.insert_one(data)
