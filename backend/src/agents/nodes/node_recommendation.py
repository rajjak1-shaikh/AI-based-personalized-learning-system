# import modules

import logging
from langchain.chat_models import init_chat_model
from langchain_core.prompts import ChatPromptTemplate

from agents.state import AgentState
from agents.output_structures import RecommendationList
from models.learning_space import LearningSpace  # ✅ MongoDB model

# ----- Agent Node : Recommendation ----

logger = logging.getLogger(__name__)


def run_node_recommendation(state: AgentState):
    """LLM call to generate recommendation based on summary content"""

    logger.info("node_recommendation running....")

    # Create a personalized prompt based on student profile
    prompt_template = ChatPromptTemplate(
        [
            (
                "system",
                """
You are a helpful academic tutor. Use these instructions to create a recommendation list based on the notes provided by the user:

Student Profile:
- Class Level: {grade_level}
- Language: {language}
- Gender: {gender}

Rules:
1. Include all necessary resources to learn the topic.
2. Create up to 10 high-quality recommendations (books, videos, articles, etc.).
3. Adapt language and complexity based on class level.
4. Include proper contextual description and URLs where available.
5. Respond ONLY in JSON format.
""",
            ),
            ("user", "Topic Summary: {topic_summary}"),
        ]
    )

    # Initialize model with structured output
    model = init_chat_model(
        "gemini-2.0-flash",
        model_provider="google_genai",
    ).with_structured_output(RecommendationList)

    chain = prompt_template | model

    response = chain.invoke(
        {
            "grade_level": state["student_profile"].get("grade_level", "general"),
            "language": state["student_profile"].get("language", "English"),
            "gender": state["student_profile"].get("gender", ""),
            "topic_summary": state["summary_notes"],
        }
    )

    logger.info("LLM recommendation generation completed.")

    recommendations_data = response.model_dump()

    # ✅ Update MongoDB instead of Supabase
    LearningSpace.update_one(
        {"_id": state["learning_space_id"]},
        {"$set": {"recommendations": recommendations_data}},
    )

    logger.info("Recommendations stored successfully in MongoDB")

    return {"recommendations": recommendations_data}
