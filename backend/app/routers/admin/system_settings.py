"""
Router Quản trị Cấu hình Hệ thống (System Settings) dành cho Admin.
Quản lý cấu hình Gemini API Key và các thiết lập toàn hệ thống.
"""

import logging
import os
import re
from pathlib import Path
from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from app.core.config import settings
from app.core.dependencies import require_admin
from app.models.user import Users

logger = logging.getLogger(__name__)

router = APIRouter(dependencies=[Depends(require_admin)])


def mask_api_key(key: str | None) -> str | None:
    """Che bớt các ký tự của API Key để bảo mật, chỉ hiện 4 ký tự đầu và 4 ký tự cuối."""
    if not key or not key.strip():
        return None
    k = key.strip()
    if len(k) <= 8:
        return "********"
    return f"{k[:4]}...{k[-4:]}"


def update_env_file(key_name: str, new_value: str) -> bool:
    """Cập nhật giá trị vào file .env ở thư mục backend hoặc root để lưu lâu dài."""
    possible_paths = [
        Path("backend/.env"),
        Path(".env"),
        Path(__file__).resolve().parents[3] / ".env",
        Path(__file__).resolve().parents[4] / ".env",
    ]

    for env_path in possible_paths:
        if env_path.exists() and env_path.is_file():
            try:
                content = env_path.read_text(encoding="utf-8")
                pattern = rf"^{re.escape(key_name)}=.*$"
                new_line = f"{key_name}={new_value}"
                if re.search(pattern, content, flags=re.MULTILINE):
                    new_content = re.sub(pattern, new_line, content, flags=re.MULTILINE)
                else:
                    new_content = content + f"\n{new_line}\n"
                env_path.write_text(new_content, encoding="utf-8")
                return True
            except Exception as e:
                logger.warning("Không thể ghi vào file %s: %s", env_path, e)
    return False


class UpdateApiKeyRequest(BaseModel):
    api_key: str = Field(..., description="Google Gemini API Key mới")


class TestApiKeyRequest(BaseModel):
    api_key: str | None = Field(None, description="API Key cần test thử, nếu để trống sẽ test key hiện tại")


@router.get("/ai-key", summary="[Admin] Lấy trạng thái Gemini API Key hệ thống")
def get_system_ai_key(_: Users = Depends(require_admin)) -> dict[str, Any]:
    """
    Admin kiểm tra trạng thái cấu hình Gemini API Key của hệ thống.
    """
    current_key = getattr(settings, "LLM_API_KEY", "") or ""
    has_key = bool(current_key.strip())

    return {
        "has_key": has_key,
        "masked_key": mask_api_key(current_key),
        "model": getattr(settings, "LLM_MODEL", "") or "gemini-2.5-flash",
    }


@router.post("/ai-key", summary="[Admin] Cập nhật Gemini API Key hệ thống")
def update_system_ai_key(
    data: UpdateApiKeyRequest,
    _: Users = Depends(require_admin),
) -> dict[str, Any]:
    """
    Admin nhập và lưu Google Gemini API Key cho toàn bộ hệ thống.
    Key này sẽ được dùng chung cho AI Tutor và các chức năng AI của người học.
    """
    clean_key = data.api_key.strip()
    if not clean_key:
        raise HTTPException(status_code=400, detail="API Key không được để trống.")

    # 1. Cập nhật cấu hình runtime
    settings.LLM_API_KEY = clean_key
    os.environ["LLM_API_KEY"] = clean_key

    # 2. Re-init client trong app.ai.client nếu có
    try:
        from google import genai
        import app.ai.client as ai_client
        ai_client.client = genai.Client(api_key=clean_key)
    except Exception as e:
        logger.warning("Không thể khởi tạo lại global Gemini client: %s", e)

    # 3. Ghi vào file .env
    saved_env = update_env_file("LLM_API_KEY", clean_key)

    logger.info("Admin đã cập nhật thành công Gemini API Key hệ thống.")

    return {
        "success": True,
        "message": "Đã lưu Gemini API Key cho toàn hệ thống thành công!",
        "has_key": True,
        "masked_key": mask_api_key(clean_key),
        "saved_to_env": saved_env,
    }


@router.post("/ai-key/test", summary="[Admin] Kiểm tra kết nối Gemini API Key")
def test_system_ai_key(
    data: TestApiKeyRequest,
    _: Users = Depends(require_admin),
) -> dict[str, Any]:
    """
    Gọi thử một prompt ngắn đến Gemini để xác thực API Key có hoạt động hay không.
    """
    test_key = (data.api_key or "").strip() or getattr(settings, "LLM_API_KEY", "") or ""
    if not test_key:
        raise HTTPException(status_code=400, detail="Chưa có API Key để kiểm tra.")

    try:
        from google import genai
        temp_client = genai.Client(api_key=test_key)
        model_name = getattr(settings, "LLM_MODEL", "") or "gemini-2.5-flash"

        # Thử gọi 1 prompt rất ngắn
        response = temp_client.models.generate_content(
            model=model_name,
            contents="Hello! Please reply with 'OK' if you can read this.",
        )
        reply_text = getattr(response, "text", "") or "OK"

        return {
            "success": True,
            "message": "Kết nối thành công! Gemini API Key hợp lệ và sẵn sàng hoạt động.",
            "test_response": reply_text.strip()[:100],
        }
    except Exception as e:
        logger.exception("Kiểm tra API Key thất bại: %s", e)
        return {
            "success": False,
            "message": f"Kết nối thất bại: {str(e)}",
        }
