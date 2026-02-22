# Orchestrate the agent workflow (MongoDB version)

import logging
from bson import ObjectId
from agents.graph import AgentGraphWorkflow
from services.mongo_service import get_learning_space
from pymongo import MongoClient
from configs.config import settings

logger = logging.getLogger(__name__)

# Mongo client (reuse same pattern as mongo_service)
client = MongoClient(settings.MONGODB_URI)
db = client.eduai
users = db.users


def invoke_agent_workflow(learning_space_id: str, user_id: str):
    """
    Fetch data from MongoDB and invoke agent workflow.
    """

    # 1️⃣ Fetch user (student profile)
    user = users.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise ValueError("User not found")

    # 2️⃣ Fetch learning space
    learning_space = get_learning_space(learning_space_id)
    if not learning_space:
        raise ValueError("Learning space not found")

    # 3️⃣ Prepare initial agent state (DO NOT CHANGE STRUCTURE)
    initial_state = {
        "learning_space_id": learning_space_id,
        "student_profile": {
            "gender": user.get("gender", "neutral"),
            "grade_level": user.get("grade_level", "general"),
            "language": user.get("language", "English"),
        },
        "user_prompt": {
            "topic": learning_space.get("topic"),
            "file_url": (
                learning_space.get("sourceFile", {}).get("url")
                if learning_space.get("sourceFile")
                else None
            ),
        },
    }

    logger.info("Invoking agent workflow")
    logger.debug(initial_state)

    # 4️⃣ Invoke agent
    agent_workflow = AgentGraphWorkflow()
    response = agent_workflow.invoke(initial_state)

    return response
