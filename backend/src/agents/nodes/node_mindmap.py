# import modules

import logging
import graphviz
import os
from datetime import datetime

from langchain.chat_models import init_chat_model
from langchain_core.prompts import ChatPromptTemplate

from agents.state import AgentState
from agents.output_structures import MindMapStructure
from models.learning_space import LearningSpace  # ✅ Mongo model

logger = logging.getLogger(__name__)


# ------------------ Helper ------------------

def create_balanced_mindmap(mindmap_data):
    """Create a clean, balanced mindmap layout"""

    dot = graphviz.Digraph(comment="Mindmap", format="png")

    dot.attr(
        rankdir="TB",
        ranksep="1.5",
        nodesep="0.8",
        splines="ortho",
        bgcolor="white",
    )

    dot.attr(
        "node",
        shape="box",
        style="rounded,filled",
        fontname="Arial",
        fontsize="10",
        width="1.5",
        height="0.8",
    )

    nodes = mindmap_data["nodes"]
    edges = mindmap_data["edges"]
    central_node = mindmap_data.get("central_node", "")

    # Central node
    dot.node(
        central_node,
        next(n["label"] for n in nodes if n["id"] == central_node),
        fillcolor="#FF6B6B",
        fontcolor="white",
        fontsize="12",
    )

    # Add nodes
    for node in nodes:
        if node["id"] != central_node:
            dot.node(node["id"], node["label"], fillcolor="#96CEB4")

    # Add edges
    for edge in edges:
        dot.edge(edge["source"], edge["target"])

    return dot


def save_mindmap_locally(dot_graph, learning_space_id: str):
    """Save mindmap PNG locally and return public URL"""

    output_dir = os.path.join(os.getcwd(), "public", "mindmaps")
    os.makedirs(output_dir, exist_ok=True)

    filename = f"mindmap_{learning_space_id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
    file_path = os.path.join(output_dir, filename)

    dot_graph.render(file_path, cleanup=True)

    return f"/mindmaps/{filename}.png"


# ------------------ Agent Node ------------------

def run_node_mindmap(state: AgentState):
    """Generate mindmap and store it in MongoDB"""

    logger.info("Running mindmap node...")

    prompt_template = ChatPromptTemplate(
        [
            (
                "system",
                """
You are a helpful academic tutor.
Create a JSON structure to generate a visual mind map using Graphviz.

Student Profile:
- Class Level: {grade_level}
- Language: {language}
- Gender: {gender}

Rules:
1. Adjust complexity to class level
2. Respond ONLY in JSON
""",
            ),
            ("user", "Topic Summary: {topic_summary}"),
        ]
    )

    model = init_chat_model(
        "gemini-2.0-flash",
        model_provider="google_genai",
    ).with_structured_output(MindMapStructure)

    chain = prompt_template | model

    response = chain.invoke(
        {
            "grade_level": state["student_profile"].get("grade_level", "general"),
            "language": state["student_profile"].get("language", "English"),
            "gender": state["student_profile"].get("gender", ""),
            "topic_summary": state["summary_notes"],
        }
    )

    logger.info("LLM mindmap JSON generated")

    mindmap_json = response.model_dump()
    dot = create_balanced_mindmap(mindmap_json)

    # ✅ Save image locally
    public_url = save_mindmap_locally(dot, state["learning_space_id"])

    # ✅ Update MongoDB
    LearningSpace.update_one(
        {"_id": state["learning_space_id"]},
        {"$set": {"mindmap": public_url}},
    )

    logger.info("Mindmap saved & MongoDB updated")

    return {"mindmap": public_url}
