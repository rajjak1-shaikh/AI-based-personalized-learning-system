import logging
import re
from datetime import datetime

from langchain.chat_models import init_chat_model
from langchain_core.prompts import ChatPromptTemplate

from agents.state import AgentState
from agents.output_structures import PodcastContent

from services.mongo_service import connect_db
from models.learning_space import LearningSpace

logger = logging.getLogger(__name__)


def run_node_audio_overview(state: AgentState):
    """LLM call to generate audio overview based on summary content"""

    logger.info("Running node_audio_overview ....")

    # ==============================
    # Prompt
    # ==============================
    prompt_template = ChatPromptTemplate(
        [
            (
                "system",
                """
You are an expert academic female tutor. Your goal is to generate engaging,
informative, and personalized educational summaries for students.

Student Profile:
- Class Level: {grade_level}
- Target Language: {language} (Provide content in this language.)
- Preferred Pronouns: {gender}

Podcast Content Requirements:
1. Comprehensive Summary (7–10 min, max 3000 chars)
2. Academic level strictly aligned to {grade_level}
3. Conversational, podcast-friendly tone
4. Clear intro, sections, recap, and CTA
5. STRICT 3000-character limit
                """,
            ),
            (
                "user",
                "Create an audio summary for the topic summary: {topic_summary}.",
            ),
        ]
    )

    # ==============================
    # LLM
    # ==============================
    model = (
        init_chat_model(
            "gemini-2.0-flash",
            model_provider="google_genai",
            temperature=0.2,
        )
        .with_structured_output(PodcastContent)
    )

    chain = prompt_template | model

    response = chain.invoke(
        {
            "grade_level": state["student_profile"].get("grade_level", "general"),
            "language": state["student_profile"].get("language", "English"),
            "gender": state["student_profile"].get("gender", ""),
            "topic_summary": state.get("summary_notes", ""),
        }
    )

    logger.info("Completed LLM response.")

    json_response = response.model_dump()

    # ==============================
    # Clean SSML / text
    # ==============================
    def clean_podcast_content(content: str) -> str:
        return re.sub(r"[\n\r\\]", "", content)

    script = clean_podcast_content(json_response["script"])

    # ==============================
    # MongoDB Update (REPLACES SUPABASE)
    # ==============================
    connect_db()

    LearningSpace.update_one(
        {"_id": state["learning_space_id"]},
        {
            "$set": {
                "audio_script": script,
                "updatedAt": datetime.utcnow(),
            }
        },
    )

    return {"podcast_script": script}
