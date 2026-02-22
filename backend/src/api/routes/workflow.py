from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel

from services.agent_workflow import invoke_agent_workflow
from services.text_to_speech import generate_tts
from services.mongo_service import connect_db

from models.user import User
from models.learning_space import LearningSpace

router = APIRouter()


# =========================
# Request Model
# =========================
class WorkflowRequest(BaseModel):
    learning_space_id: str
    user_id: str


# =========================
# Workflow Status
# =========================
@router.get("/status/{workflow_id}")
async def workflow_status(workflow_id: str):
    return {
        "message": "Workflow started successfully",
        "workflow_id": workflow_id,
    }


# =========================
# Invoke Agent Workflow
# =========================
@router.post("/invoke")
async def workflow_invoke(
    request: WorkflowRequest,
    background_tasks: BackgroundTasks,
):
    try:
        background_tasks.add_task(
            invoke_agent_workflow,
            request.learning_space_id,
            request.user_id,
        )

        return {
            "message": "Workflow started successfully.",
            "learning_space_id": request.learning_space_id,
        }

    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


# =========================
# Audio Summary (MongoDB)
# =========================
@router.post("/audio-summary")
async def audio_summary(request: WorkflowRequest):
    try:
        # 1️⃣ DB
        connect_db()

        # 2️⃣ Fetch learning space
        learning_space = LearningSpace.find_one(
            {"_id": request.learning_space_id}
        )
        if not learning_space:
            raise HTTPException(status_code=404, detail="Learning space not found")

        # 3️⃣ Fetch user
        user = User.find_one({"_id": request.user_id})
        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        # 4️⃣ Check script
        audio_script = learning_space.get("audio_script")
        if not audio_script:
            return {
                "success": False,
                "message": "No audio script found.",
                "learning_space_id": request.learning_space_id,
            }

        # 5️⃣ Generate TTS
        language_code = "hi-IN" if user.get("language") == "hindi" else "en-IN"
        tts = generate_tts(audio_script, language_code)

        # 6️⃣ Save audio URL
        LearningSpace.update_one(
            {"_id": request.learning_space_id},
            {"$set": {"audio_overview": tts["public_url"]}},
        )

        return {
            "success": True,
            "audio_url": tts["public_url"],
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
