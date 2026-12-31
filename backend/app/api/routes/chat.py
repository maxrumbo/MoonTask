from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.user import User
from app.schemas.chat import ChatRequest, ChatResponse
from app.services import chat_service

router = APIRouter(prefix="/chat", tags=["Chatbot"])


@router.post(
    "",
    response_model=ChatResponse,
    status_code=status.HTTP_200_OK,
    summary="Ask the AI assistant about tasks in MoonTask",
    responses={
        401: {"description": "Authentication required"},
        502: {"description": "AI provider returned an error"},
        503: {"description": "AI chatbot is not configured"},
        504: {"description": "AI provider timed out"},
    },
)
def chat(
    payload: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> ChatResponse:
    return chat_service.chat_with_assistant(db, payload, current_user)
