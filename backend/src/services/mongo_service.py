from pymongo import MongoClient
from bson import ObjectId
from configs.config import settings

client = MongoClient(settings.MONGODB_URI)
db = client.eduai
learning_spaces = db.learningspaces

def get_learning_space(space_id: str):
    return learning_spaces.find_one({"_id": ObjectId(space_id)})

def update_learning_space(space_id: str, data: dict):
    learning_spaces.update_one(
        {"_id": ObjectId(space_id)},
        {"$set": data}
    )
