import re

from app.ai.review import keyword_grader, keyword_grader_en

_VIETNAMESE = re.compile("[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]", re.IGNORECASE)


def is_vietnamese(rubric: list[dict], question: str | None = None) -> bool:
    parts = [question or ""]
    for item in rubric:
        parts.append(item.get("text") or "")
        parts += item.get("main_keywords") or []
        parts += item.get("sub_keywords") or []
    return bool(_VIETNAMESE.search(" ".join(parts)))


def grade_essay(rubric: list[dict], answer: str | None, question: str | None = None) -> list[dict]:
    grader = keyword_grader if is_vietnamese(rubric, question) else keyword_grader_en
    return [_binary(r) for r in grader.grade_essay(rubric, answer, question)]


def _binary(result: dict) -> dict:
    if result["result"] == "full":
        return result
    return {**result, "result": "none", "points": 0.0, "evidence": None}
