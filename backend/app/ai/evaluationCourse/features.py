"""M4 course-ranking features (guideM4 §3), computed exactly as in the training data.

Mirrors M4M5Dataguide/M4_trainingPipeline/dataset/generate_m4_dataset.py and
compute_minilm_features.py. Keep the two in sync: the model only ranks well when
production features are built the same way as the features it was trained on.

No database access here: the service passes plain ids, sets and numbers in.
"""
from __future__ import annotations

from dataclasses import dataclass

# Column order of the trained model (train.py FEATURE_COLUMNS). Do not reorder.
FEATURE_COLUMNS = [
    "skill_relevance",
    "level_fit",
    "prerequisite_fit",
    "related_skill_match",
    "extension_skill_match",
    "career_relevance",
    "duration_fit",
    "estimated_completion_weeks",
    "course_level",
]

COURSE_LEVELS = {"beginner": 1, "intermediate": 2, "advanced": 3}

# Learner skill levels (guideM4 §3 F2). "unknown" is also used for skills with no record.
UNKNOWN, KNOWN, LEARNING, COMPLETED = "unknown", "known", "learning", "completed"


@dataclass(frozen=True)
class SkillState:
    state: str                      # unknown | known | learning | completed
    assessment_score: float | None = None  # 0-100, only for completed


NO_RECORD = SkillState(UNKNOWN)


def skill_level(skill_state: SkillState) -> float:
    if skill_state.state == UNKNOWN:
        return 1.0
    if skill_state.state in (KNOWN, LEARNING):
        return 2.0
    if skill_state.state == COMPLETED:
        return 2.0 + skill_state.assessment_score / 100.0
    raise ValueError(skill_state.state)


def calculate_level_fit(learner_level: float, course_level: int) -> float:
    level_gap = course_level - learner_level
    if level_gap >= 0:   # course is harder than (or equal to) the learner's level
        return max(0.0, 1.0 - 0.5 * level_gap)
    return max(0.0, 1.0 - 0.25 * abs(level_gap))


def course_skill_sets(course_skill_ids: set[int], target_skill_id: int,
                      prerequisites_of: dict[int, set[int]], related_of: dict[int, set[int]],
                      extensions_of: dict[int, set[int]]) -> tuple[set[int], set[int], set[int]]:
    """Prerequisites / related / extensions of the target skill and of the other skills the course
    teaches (direct relations only), excluding skills the course itself teaches.

    Returns (prerequisite_ids, related_ids, extension_ids); a skill appears in at most one set.
    """
    taught_skill_ids = set(course_skill_ids) | {target_skill_id}
    prerequisite_ids = set(prerequisites_of.get(target_skill_id, ()))
    related_ids = set(related_of.get(target_skill_id, ()))
    extension_ids = set(extensions_of.get(target_skill_id, ()))
    for course_skill_id in course_skill_ids:
        if course_skill_id != target_skill_id:
            prerequisite_ids |= prerequisites_of.get(course_skill_id, set())
            related_ids |= related_of.get(course_skill_id, set())
            extension_ids |= extensions_of.get(course_skill_id, set())
    prerequisite_ids -= taught_skill_ids
    related_ids -= taught_skill_ids | prerequisite_ids
    extension_ids -= taught_skill_ids | prerequisite_ids | related_ids
    return prerequisite_ids, related_ids, extension_ids


def course_text(title: str, skill_names: list[str]) -> str:
    """MiniLM course text, same format as training: title + ' Skills: ' + the course's skill names
    sorted by name (no description). Built from the live course_skill tags and embedded on demand, so
    a new or edited course, or a newly tagged skill, is picked up with no precomputed data to update."""
    names = sorted({name for name in skill_names if name})
    return title + (" Skills: " + ", ".join(names) if names else "")


def career_text(role_name: str | None, role_skill_names: list[str]) -> str | None:
    """'<role>, <role skill 1>, ...'; None when the learner has no career goal."""
    return ", ".join([role_name] + role_skill_names) if role_name else None


def compute_features(*, skill_relevance: float, career_relevance: float, learner_level: float,
                     course_level: int, prerequisite_ids: set[int], related_ids: set[int],
                     extension_ids: set[int], state_of, course_hours: float | None,
                     weekly_hours: float, total_available_hours: float) -> dict[str, float]:
    """The nine features for one (learner, target skill, course).

    state_of(skill_id) -> SkillState. course_hours None (no duration and no typical duration to
    fall back on) gives duration_fit = 0 and estimated_completion_weeks = 0; the service normally
    passes the typical duration of the course's level instead.
    """
    if prerequisite_ids:
        readiness_scores = [(skill_level(state_of(skill_id)) - 1) / 2 for skill_id in prerequisite_ids]
        prerequisite_fit = sum(readiness_scores) / len(prerequisite_ids)
    else:
        prerequisite_fit = 1.0

    def share_learner_has(skill_ids: set[int]) -> float:
        """Known, learning or completed skills / all skills; 0.0 for an empty set (guideM4 F4/F5)."""
        if not skill_ids:
            return 0.0
        return sum(1 for skill_id in skill_ids if state_of(skill_id).state != UNKNOWN) / len(skill_ids)

    if course_hours and course_hours > 0:
        duration_fit = min(1.0, total_available_hours / course_hours)
        completion_weeks = course_hours / weekly_hours
    else:
        duration_fit, completion_weeks = 0.0, 0.0
    return dict(
        skill_relevance=round(max(-1.0, min(1.0, skill_relevance)), 3),
        level_fit=round(calculate_level_fit(learner_level, course_level), 3),
        prerequisite_fit=round(prerequisite_fit, 3),
        related_skill_match=round(share_learner_has(related_ids), 3),
        extension_skill_match=round(share_learner_has(extension_ids), 3),
        career_relevance=round(max(-1.0, min(1.0, career_relevance)), 3),
        duration_fit=round(duration_fit, 3),
        estimated_completion_weeks=round(completion_weeks, 2),
        course_level=int(course_level),
    )
