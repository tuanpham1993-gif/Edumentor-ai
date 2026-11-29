
import asyncio
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import settings
from app.core.database import init_db
import httpx
import os

import logging
from app.routers.v1.api import api_router
from app.services.review_rag_service import warm_up_in_background
from app.utils.learner_analyzer.inference import warm_up_g1_cache


@asynccontextmanager
async def lifespan(app: FastAPI):
    # 1. Khởi tạo database
    init_db()
    warm_up_in_background()  # Tuấn 12/11: nạp sẵn mô hình embedding (ôn tập) ở luồng nền
    app.state.llm_client = httpx.AsyncClient(
        base_url=settings.LLM_URL_ADAPTER,
        timeout=180.0
    )
    # Fill the llama.cpp prompt cache with the G1 system prompt in the background
    # (does not block startup; keep a reference so the task is not garbage-collected).
    app.state.g1_warm_up = asyncio.create_task(warm_up_g1_cache(app.state.llm_client))
    yield
    app.state.g1_warm_up.cancel()
    await app.state.llm_client.aclose()
    print("Close app")


logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)

app = FastAPI(
    title=settings.PROJECT_NAME,
    description=settings.DESCRIPTION,
    version=settings.VERSION,
    docs_url=f"{settings.API_STR}/docs",
    redoc_url=f"{settings.API_STR}/redoc",
    openapi_url=f"{settings.API_STR}/openapi.json",
    lifespan=lifespan,
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.API_STR)

# GĐ7 (Tuấn): phục vụ ảnh đại diện đã upload tại /uploads/... (thư mục không commit — .gitignore)
Path(settings.UPLOAD_DIR).mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")
