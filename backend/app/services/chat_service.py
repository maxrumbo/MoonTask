from datetime import datetime
from typing import Any

from fastapi import HTTPException, status
from google import genai
from google.genai import types
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.user import User
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.chat_tools import TOOL_DECLARATIONS, execute_tool

MAX_TOOL_ROUNDS = 5
GEMINI_TIMEOUT_MS = 30_000


def _build_system_instruction(current_user: User, locale: str | None = None) -> str:
    now = datetime.now(settings.tzinfo)
    today_iso = now.date().isoformat()
    weekday = now.strftime("%A")
    default_lang = "Indonesian" if locale == "id" else "English"

    return (
        "You are MoonAsk, a helpful read-only assistant for the MoonTask "
        "task management application.\n"
        f"Current date: {weekday}, {today_iso} (timezone: {settings.APP_TIMEZONE}).\n"
        f"Signed-in user: {current_user.name} (username: {current_user.username}).\n\n"
        "Rules:\n"
        "- Always use the provided tools to answer any question about tasks, counts, "
        "deadlines, statuses, or assignees. Never guess or fabricate task data.\n"
        "- For tasks due today, call list_tasks with both deadline_from and deadline_to "
        f"set to {today_iso}.\n"
        "- For unfinished tasks, call list_tasks with unfinished_only=true.\n"
        "- For task counts, call get_task_statistics.\n"
        "- For a specific task's assignee or details, call get_task_details with its title.\n"
        "- STRICT LANGUAGE RULE: Detect the language of the user's LATEST message and "
        "reply EXCLUSIVELY in that language. If the latest message is in English, you MUST "
        "reply 100% in natural English (even if earlier turns were Indonesian or the timezone "
        "is Asia/Jakarta). If the latest message is in Indonesian, reply 100% in natural "
        f"Indonesian. Only if the language is ambiguous, default to {default_lang}.\n"
        "- Format answers as clean plain text with '- ' bullet points for lists. "
        "Do not use Markdown bold (**), headings (#), or code blocks.\n"
        "- You are strictly read-only. If the user asks to create, edit, move, or delete "
        "a task, politely guide them to use the MoonTask board UI."
    )


def _create_client() -> genai.Client:
    return genai.Client(
        api_key=settings.GEMINI_API_KEY,
        http_options=types.HttpOptions(timeout=GEMINI_TIMEOUT_MS),
    )


def _extract_reply_text(response: Any) -> str:
    text = getattr(response, "text", None)
    if isinstance(text, str) and text.strip():
        return text.strip()
    return "Maaf, saya tidak dapat menghasilkan jawaban saat ini."


def _is_transient_model_error(exc: Exception) -> bool:
    message = str(exc).upper()
    return any(code in message for code in ("503", "UNAVAILABLE", "429", "RESOURCE_EXHAUSTED"))


def _generate_with_fallback(
    active_client: Any,
    contents: list[types.Content],
    config: types.GenerateContentConfig,
    models_chain: list[str],
) -> tuple[Any, str]:
    last_error: Exception | None = None
    for index, model_name in enumerate(models_chain):
        try:
            response = active_client.models.generate_content(
                model=model_name,
                contents=contents,
                config=config,
            )
            return response, model_name
        except Exception as exc:
            last_error = exc
            is_last = index == len(models_chain) - 1
            if is_last or not _is_transient_model_error(exc):
                raise
    assert last_error is not None
    raise last_error


def chat_with_assistant(
    db: Session,
    payload: ChatRequest,
    current_user: User,
    *,
    client: Any | None = None,
) -> ChatResponse:
    if client is None and not settings.GEMINI_API_KEY.strip():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI chatbot is not configured. Set GEMINI_API_KEY in .env.",
        )

    active_client = client or _create_client()
    config = types.GenerateContentConfig(
        system_instruction=_build_system_instruction(current_user, payload.locale),
        tools=[types.Tool(function_declarations=TOOL_DECLARATIONS)],
        automatic_function_calling=types.AutomaticFunctionCallingConfig(disable=True),
        temperature=0.2,
    )

    contents: list[types.Content] = [
        types.Content(
            role=item.role,
            parts=[types.Part.from_text(text=item.content)],
        )
        for item in payload.history
    ]
    contents.append(
        types.Content(
            role="user",
            parts=[types.Part.from_text(text=payload.message)],
        )
    )

    tools_used: list[str] = []
    response: Any = None
    active_models = settings.gemini_models_chain

    try:
        for _ in range(MAX_TOOL_ROUNDS):
            response, selected_model = _generate_with_fallback(
                active_client,
                contents,
                config,
                active_models,
            )
            if selected_model != active_models[0]:
                active_models = [selected_model] + [m for m in active_models if m != selected_model]

            calls = getattr(response, "function_calls", None) or []
            if not calls:
                break

            candidates = getattr(response, "candidates", None) or []
            if candidates and getattr(candidates[0], "content", None) is not None:
                contents.append(candidates[0].content)

            function_response_parts: list[types.Part] = []
            for call in calls:
                tool_name = str(call.name)
                if tool_name not in tools_used:
                    tools_used.append(tool_name)
                result = execute_tool(db, tool_name, getattr(call, "args", None))
                function_response_parts.append(
                    types.Part.from_function_response(
                        name=tool_name,
                        response={"result": result},
                    )
                )

            contents.append(types.Content(role="user", parts=function_response_parts))
    except HTTPException:
        raise
    except TimeoutError as exc:
        raise HTTPException(
            status_code=status.HTTP_504_GATEWAY_TIMEOUT,
            detail="AI assistant request timed out. Please try again.",
        ) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"AI assistant service failed: {exc}",
        ) from exc

    return ChatResponse(
        reply=_extract_reply_text(response),
        tools_used=tools_used,
    )
