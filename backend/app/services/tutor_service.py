"""
Tutor Service module for EduMentor AI Chatbot.
Provides a unified entry point for chat message processing via ChatOrchestrator.
"""

from uuid import UUID
from sqlalchemy.orm import Session

from app.ai.orchestrator import orchestrator


def process_chat_message(
    db: Session,
    session_id: UUID | None,
    user_content: str,
    allow_sql_retrieval: bool = True,
    custom_api_key: str | None = None,
) -> dict:
    """
    Facade for processing chat messages via ChatOrchestrator.
    Maintains backward compatibility with chat routers.
    """
    return orchestrator.process(
        db=db,
        session_id=session_id,
        user_content=user_content,
        allow_sql_retrieval=allow_sql_retrieval,
        custom_api_key=custom_api_key,
    )
