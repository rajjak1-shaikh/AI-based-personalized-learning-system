# import modules

import logging
from langchain.chat_models import init_chat_model
from langchain_core.prompts import ChatPromptTemplate

from agents.state import AgentState
from agents.output_structures import QuizOutput
from models.learning_space import LearningSpace  # ✅ MongoDB model

# ---------------- Agent Node - Quiz ---------------
logger = logging.getLogger(__name__)


def run_node_quiz(state: AgentState):
    """LLM call to generate quiz based on summary content"""

    logger.info("node_quiz is running")

    # Create a personalized prompt based on student profile
    prompt_template = ChatPromptTemplate(
        [
            (
                "system",
                """
You are a helpful academic tutor. Use these instructions to create a quiz on the notes provided by the user:

Student Profile:
- Class Level: {grade_level}
- Language: {language}
- Gender: {gender}

Rules:
1. Questions should be in MCQ format with 4 options each.
2. Create 10 high-quality questions testing fundamentals and analytical thinking.
3. Adapt language and complexity based on class level.
4. Respond ONLY in JSON format.
5. Include correct answer, hint, and explanation with each question.
""",
            ),
            ("user", "Topic Summary: {topic_summary}"),
        ]
    )

    # Initialize model with structured output
    model = init_chat_model(
        "gemini-2.0-flash",
        model_provider="google_genai",
    ).with_structured_output(QuizOutput)

    chain = prompt_template | model

    response = chain.invoke(
        {
            "grade_level": state["student_profile"].get("grade_level", "general"),
            "language": state["student_profile"].get("language", "English"),
            "gender": state["student_profile"].get("gender", ""),
            "topic_summary": state["summary_notes"],
        }
    )

    logger.info("Completed LLM quiz generation")

    quiz_data = response.model_dump()

    # ✅ Update MongoDB instead of Supabase
    LearningSpace.update_one(
        {"_id": state["learning_space_id"]},
        {"$set": {"quiz": quiz_data}},
    )

    logger.info("Quiz stored successfully in MongoDB")

    return {"quiz": quiz_data}
