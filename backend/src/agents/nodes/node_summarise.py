# import modules

import logging
from langchain.chat_models import init_chat_model
from langchain_core.prompts import ChatPromptTemplate

from agents.state import AgentState
from agents.output_structures import SummaryNoteOutput
from models.learning_space import LearningSpace  # ✅ MongoDB model

# -------------- Agent Node - Notes Summary ----------------

logger = logging.getLogger(__name__)


def run_node_summary_notes(state: AgentState):
    """LLM call to generate summary notes for student"""

    logger.info("node_summary_notes running....")
    logger.info(state)

    # Build user content dynamically
    user_content = [
        {"type": "text", "text": f"Topic: {state['user_prompt']['topic']}"}
    ]

    # Add file only if it exists
    if state["user_prompt"].get("file_url"):
        user_content.append(
            {
                "type": "file",
                "url": state["user_prompt"]["file_url"],
                "source_type": "url",
            }
        )

    prompt_template = ChatPromptTemplate(
        [
            (
                "system",
                """
You are an expert academic tutor. Create personalized educational content following these guidelines:

Student Profile:
- Class Level: {grade_level}
- Language: {language}
- Gender: {gender}

Content Requirements:
1. Use the uploaded PDF / image if provided.
2. Generate concise summary notes using bullet points.
3. Match complexity to class level.
4. Include simple examples and analogies.
5. Respond ONLY in {language}.
""",
            ),
            ("user", user_content),
        ]
    )

    # Initialize model with structured output
    model = init_chat_model(
        "gemini-2.0-flash",
        model_provider="google_genai",
    ).with_structured_output(SummaryNoteOutput)

    chain = prompt_template | model

    response = chain.invoke(
        {
            "grade_level": state["student_profile"].get("grade_level", "general"),
            "language": state["student_profile"].get("language", "english"),
            "gender": state["student_profile"].get("gender", ""),
        }
    )

    summary_data = response.model_dump()

    logger.info("Completed LLM response step")

    # ✅ Store summary notes in MongoDB
    LearningSpace.update_one(
        {"_id": state["learning_space_id"]},
        {"$set": {"summaryNotes": summary_data}},
    )

    logger.info("Summary notes stored successfully in MongoDB")

    return {"summary_notes": summary_data}
