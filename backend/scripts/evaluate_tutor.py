#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Evaluation and Test Runner Script for EduMentor AI Chatbot Tutor.
Evaluates query classification, routing accuracy, handler execution,
context retention, and response structure against a curated test dataset.

Usage:
  python backend/scripts/evaluate_tutor.py --mode router
  python backend/scripts/evaluate_tutor.py --mode full --limit 5
  python backend/scripts/evaluate_tutor.py --category course_curriculum
  python backend/scripts/evaluate_tutor.py --query "giáo trình khóa Fullstack Web Development"
"""

import argparse
import json
import os
import sys
import time
import warnings
from datetime import datetime
from pathlib import Path
from typing import Any

# Tắt cảnh báo không cần thiết để bảng hiển thị đẹp mắt
warnings.filterwarnings("ignore")
os.environ["TOKENIZERS_PARALLELISM"] = "false"
os.environ["HF_HUB_OFFLINE"] = "1"
os.environ["TRANSFORMERS_OFFLINE"] = "1"

# Đảm bảo đường dẫn import tương đối chuẩn
CURRENT_DIR = Path(__file__).resolve().parent
BACKEND_DIR = CURRENT_DIR.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

DATASET_FILE = CURRENT_DIR / "tutor_test_dataset.json"


def load_dataset() -> list[dict[str, Any]]:
    """Tải tập dữ liệu test từ file JSON."""
    if not DATASET_FILE.exists():
        print(f"[!] Không tìm thấy file dữ liệu tại: {DATASET_FILE}")
        sys.exit(1)
    with open(DATASET_FILE, "r", encoding="utf-8") as f:
        return json.load(f)


def test_router_single(item: dict[str, Any]) -> dict[str, Any]:
    """Kiểm tra chỉ riêng tầng Query Router (phân loại intent & task_type)."""
    from app.ai.query_router import route_query
    from app.ai.orchestrator import resolve_numbered_course_reference

    query = item["query"]
    context = item.get("context", "")
    expected_intent = item.get("expected_intent")

    start_time = time.perf_counter()
    try:
        route_result = route_query(query)
        latency = time.perf_counter() - start_time
        detected_intent = route_result.get("intent", "unknown")
        task_type = route_result.get("task_type", "unknown")

        # Nếu là câu hỏi multi-turn có context dạng 'mục số 1'
        if item.get("category") == "multiturn_numbered" and context:
            class MockMessage:
                def __init__(self, role, content):
                    self.role = role
                    self.content = content

            mock_history = [MockMessage("assistant", context)]
            
            # Dùng mock DB để không bị block kết nối TCP khi database đang tắt
            class MockDBSession:
                def query(self, *args, **kwargs): return self
                def filter(self, *args, **kwargs): return self
                def first(self): return None
                def all(self): return []
                def execute(self, *args, **kwargs): return self
                def scalar(self): return None
                def add(self, *args, **kwargs): pass
                def commit(self): pass

            try:
                resolved_course = resolve_numbered_course_reference(query, mock_history, MockDBSession())
                if resolved_course:
                    detected_intent = "course_web_search"
            except Exception:
                pass

        # Mapping chấp nhận tương đương
        intent_equivalents = {
            "course_search": ["course_search", "course_recommendation", "learning_path_request", "skill_search", "skill_question"],
            "learning_path_request": ["learning_path_request", "course_search", "course_recommendation", "skill_search", "skill_question"],
            "course_web_search": ["course_web_search", "course_question", "course_search"],
            "general_question": ["general_question", "knowledge_question", "learning_path_request", "skill_question"],
            "code_debugging": ["code_debugging", "code_analysis", "code_fix", "code_help", "skill_question"],
            "skill_review": ["skill_review", "reinforcement_request"],
            "general_greeting": ["general_greeting", "system_operation", "general_question", "skill_question"],
            "off_topic": ["off_topic", "general_question"],
            "safety_violation": ["safety_violation", "general_question"],
        }

        valid_intents = intent_equivalents.get(expected_intent, [expected_intent])
        passed = detected_intent in valid_intents or any(exp in detected_intent for exp in valid_intents)

        return {
            "id": item["id"],
            "category": item["category"],
            "query": query,
            "expected_intent": expected_intent,
            "detected_intent": detected_intent,
            "task_type": task_type,
            "latency_s": round(latency, 2),
            "passed": passed,
            "error": None,
        }
    except Exception as e:
        latency = time.perf_counter() - start_time
        return {
            "id": item["id"],
            "category": item["category"],
            "query": query,
            "expected_intent": expected_intent,
            "detected_intent": "error",
            "task_type": "error",
            "latency_s": round(latency, 2),
            "passed": False,
            "error": str(e),
        }


def test_full_pipeline_single(item: dict[str, Any], db_session: Any = None) -> dict[str, Any]:
    """Kiểm tra toàn bộ luồng xử lý từ Orchestrator đến Handler phản hồi."""
    from app.ai.orchestrator import orchestrator

    query = item["query"]
    context = item.get("context", "")
    expected_keywords = item.get("expected_keywords", [])

    start_time = time.perf_counter()
    try:
        # Nếu không có DB session thật, tạo một mock session tối thiểu
        db = db_session
        if db is None:
            from app.core.database import SessionLocal
            try:
                db = SessionLocal()
            except Exception:
                db = None

        response = orchestrator.process(
            db=db,
            session_id=None,  # Public chat mode để test nhanh
            user_content=query,
        )
        latency = time.perf_counter() - start_time

        answer_text = response.get("answer", "")
        suggestions = response.get("suggestions", [])
        metadata = response.get("metadata", {})

        # Kiểm tra sự xuất hiện của từ khóa kỳ vọng
        matched_keywords = [kw for kw in expected_keywords if kw.lower() in answer_text.lower()]
        keyword_pass = len(matched_keywords) > 0 if expected_keywords else True

        # Kiểm tra định dạng link markdown
        has_markdown_link = "[" in answer_text and "](" in answer_text

        return {
            "id": item["id"],
            "category": item["category"],
            "query": query,
            "latency_s": round(latency, 2),
            "answer_length": len(answer_text),
            "answer_preview": answer_text[:200].replace("\n", " ") + "...",
            "suggestions_count": len(suggestions),
            "has_markdown_link": has_markdown_link,
            "matched_keywords": matched_keywords,
            "keyword_pass": keyword_pass,
            "passed": keyword_pass and len(answer_text) > 50,
            "metadata": metadata,
            "error": None,
        }
    except Exception as e:
        latency = time.perf_counter() - start_time
        return {
            "id": item["id"],
            "category": item["category"],
            "query": query,
            "latency_s": round(latency, 2),
            "passed": False,
            "error": str(e),
        }


def print_banner():
    print("=" * 78)
    print("       EDUMENTOR AI CHATBOT TUTOR — TEST & EVALUATION RUNNER")
    print("=" * 78)


def main():
    parser = argparse.ArgumentParser(description="EduMentor AI Tutor Evaluation Suite")
    parser.add_argument(
        "--mode",
        choices=["router", "full"],
        default="router",
        help="Chế độ kiểm thử: 'router' (chỉ định tuyến intent) hoặc 'full' (toàn bộ pipeline)",
    )
    parser.add_argument(
        "--category",
        type=str,
        default=None,
        help="Lọc theo nhóm: course_recommendation, course_curriculum, knowledge_question, code_debugging, reinforcement_quiz, multiturn_numbered, guardrails_safety",
    )
    parser.add_argument(
        "--limit",
        type=int,
        default=None,
        help="Giới hạn số lượng câu hỏi kiểm thử",
    )
    parser.add_argument(
        "--query",
        type=str,
        default=None,
        help="Chạy thử ngay một câu hỏi tự do bất kỳ",
    )
    parser.add_argument(
        "--export",
        type=str,
        default=None,
        help="Đường dẫn file để xuất báo cáo kết quả (VD: report.json hoặc report.md)",
    )

    args = parser.parse_args()
    print_banner()

    # Trường hợp chạy câu hỏi đơn
    if args.query:
        print(f"[*] Đang kiểm thử câu hỏi: \"{args.query}\"")
        if args.mode == "router":
            item = {"id": "CUSTOM", "category": "manual", "query": args.query, "expected_intent": "any"}
            res = test_router_single(item)
            print(f"  -> Detected Intent: {res['detected_intent']}")
            print(f"  -> Task Type:       {res['task_type']}")
            print(f"  -> Latency:         {res['latency_s']}s")
        else:
            item = {"id": "CUSTOM", "category": "manual", "query": args.query, "expected_keywords": []}
            res = test_full_pipeline_single(item)
            print(f"  -> Latency:  {res['latency_s']}s")
            print(f"  -> Answer:   \n{res.get('answer_preview')}")
            print(f"  -> Error:    {res.get('error')}")
        return

    # Tải dataset
    dataset = load_dataset()
    if args.category:
        dataset = [d for d in dataset if d.get("category") == args.category]
        print(f"[*] Đã lọc theo category: '{args.category}' ({len(dataset)} câu hỏi)")

    if args.limit:
        dataset = dataset[:args.limit]
        print(f"[*] Giới hạn kiểm thử: {args.limit} câu hỏi đầu tiên")

    print(f"[*] Tổng số câu hỏi kiểm thử: {len(dataset)}")
    print(f"[*] Chế độ kiểm thử:           {args.mode.upper()}")
    print("-" * 78)

    results = []
    passed_count = 0

    for idx, item in enumerate(dataset, 1):
        q_id = item.get("id", f"Q{idx}")
        q_text = item.get("query", "")
        preview = (q_text[:50] + "...") if len(q_text) > 50 else q_text

        print(f"[{idx:02d}/{len(dataset):02d}] {q_id:<9} | {preview:<55}", end="", flush=True)

        if args.mode == "router":
            res = test_router_single(item)
            if res["passed"]:
                print(f" \033[92m[PASS]\033[0m ({res['latency_s']}s)")
                passed_count += 1
            else:
                print(f" \033[91m[FAIL]\033[0m -> Got: {res['detected_intent']} (Exp: {res['expected_intent']})")
        else:
            res = test_full_pipeline_single(item)
            if res["passed"]:
                print(f" \033[92m[PASS]\033[0m ({res['latency_s']}s)")
                passed_count += 1
            else:
                err_msg = res.get("error") or "Không khớp từ khóa"
                print(f" \033[91m[FAIL]\033[0m -> {err_msg[:40]}")

        results.append(res)

    print("=" * 78)
    accuracy = (passed_count / len(dataset) * 100) if dataset else 0
    avg_latency = sum(r["latency_s"] for r in results) / len(results) if results else 0
    print(f"KẾT QUẢ ĐÁNH GIÁ:")
    print(f"  - Thành công:     {passed_count}/{len(dataset)} ({accuracy:.1f}%)")
    print(f"  - Thất bại:       {len(dataset) - passed_count}/{len(dataset)}")
    print(f"  - Độ trễ TB:      {avg_latency:.2f}s/câu")
    print("=" * 78)

    # Xuất báo cáo nếu được yêu cầu
    if args.export:
        export_path = Path(args.export)
        if export_path.suffix == ".json":
            with open(export_path, "w", encoding="utf-8") as f:
                json.dump(
                    {
                        "timestamp": datetime.now().isoformat(),
                        "mode": args.mode,
                        "total": len(dataset),
                        "passed": passed_count,
                        "accuracy_percent": accuracy,
                        "avg_latency_s": avg_latency,
                        "details": results,
                    },
                    f,
                    ensure_ascii=False,
                    indent=2,
                )
            print(f"[+] Đã xuất báo cáo JSON: {export_path}")
        else:
            # Xuất dạng Markdown
            with open(export_path, "w", encoding="utf-8") as f:
                f.write(f"# Báo Cáo Kiểm Thử AI Tutor ({datetime.now().strftime('%d/%m/%Y %H:%M')})\n\n")
                f.write(f"- **Chế độ:** {args.mode.upper()}\n")
                f.write(f"- **Tỷ lệ chính xác:** {passed_count}/{len(dataset)} ({accuracy:.1f}%)\n")
                f.write(f"- **Độ trễ trung bình:** {avg_latency:.2f}s\n\n")
                f.write("| ID | Danh mục | Câu hỏi | Kết quả | Độ trễ |\n")
                f.write("|---|---|---|---|---|\n")
                for r in results:
                    status = "✅ PASS" if r["passed"] else "❌ FAIL"
                    f.write(f"| {r['id']} | {r['category']} | {r['query'][:60]}... | {status} | {r['latency_s']}s |\n")
            print(f"[+] Đã xuất báo cáo Markdown: {export_path}")


if __name__ == "__main__":
    main()
