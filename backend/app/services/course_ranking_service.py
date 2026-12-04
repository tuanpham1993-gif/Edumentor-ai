"""M4: rank the courses of one learning-path node for the learner (LightGBM LambdaRank).

Runs on demand when the learner opens a node; nothing is saved.

  learner has study time AND a deadline  -> nine guideM4 features per course -> CourseRanker scores.
  otherwise                              -> rating, then number of reviews, enrolled, course_id.

Ordering rules on top of the model (both paths):
  0. Model path only: courses whose skill_relevance (MiniLM similarity of the node's skill to the course
     text) is below MIN_SKILL_RELEVANCE are off-topic for the node and listed after every relevant
     course; rules 1-2 apply inside each of the two blocks. The model itself gives skill_relevance
     little weight (about 5% of its gain), so this keeps level/duration fit from promoting off-topic courses.
  1. Quality floor: courses rated >= 4.0 with >= 50 reviews come first, every other course after.
  2. Model path only: inside each group, higher model score first; courses whose scores are within
     NEAR_TIE_SCORE_MARGIN of each other count as a tie and are ordered by skill_relevance, then
     rating, then reviews.
  3. A course with no duration in its schedule gets the typical (median) duration of catalog courses
     of the same level, so it is ranked on its other features instead of being pushed down.
  4. Courses with an unknown level (no course_level feature) are listed after all others.

Learner skill states (same sources as the learning graph, app/utils/skill_graph/learning_graph.py):
  completed  user_skills "known" from a passed review -> level 2 + latest graded score/100
             (review scores are on a 0-10 scale, so score x 10). No score found -> treated as known.
  known      user_skills "known" + explicit G1 skills of this path's learner profile    -> level 2
  learning   user_skills "learning"                                                      -> level 2
  satisfied  prerequisite ancestor of a known skill (closure)                            -> level 2
  no record  anything else (eligible / locked included)                                  -> level 1
"""
from __future__ import annotations

import logging
import statistics
import time
from collections import defaultdict

import numpy as np
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.ai.evaluationCourse.features import (
    COMPLETED, COURSE_LEVELS, FEATURE_COLUMNS, KNOWN, LEARNING, NO_RECORD, SkillState,
    career_text, compute_features, course_skill_sets, course_text, skill_level,
)
from app.models.course import Courses
from app.models.learner_profile import LearnerProfile
from app.models.user import Users
from app.repositories.course_ranking_repository import CourseRankingRepository
from app.schemas.skill import SkillCoursesRankedResponse
from app.utils.scheduler_parser.learner_time import calculate_learner_time_budget
from app.utils.scheduler_parser.scheduler_parser import parse_schedule
from app.utils.skill_graph.graph_ops import expand_known_with_prerequisites
from app.utils.skill_graph.learning_graph import explicit_known_ids

logger = logging.getLogger(__name__)

# MiniLM vectors by text. Course texts repeat across clicks, so they are embedded once per process.
_EMBEDDING_CACHE: dict[str, np.ndarray] = {}
_EMBEDDING_CACHE_MAX = 20000


def _embed(texts: list[str]) -> dict[str, np.ndarray]:
    from app.core.embedding_model import generate_embedding_skills_name  # loads all-MiniLM-L6-v2

    missing_texts = [text for text in dict.fromkeys(texts) if text not in _EMBEDDING_CACHE]
    if missing_texts:
        if len(_EMBEDDING_CACHE) + len(missing_texts) > _EMBEDDING_CACHE_MAX:
            _EMBEDDING_CACHE.clear()
        for text, vector in zip(missing_texts, generate_embedding_skills_name(missing_texts)):
            _EMBEDDING_CACHE[text] = np.asarray(vector, dtype=np.float32)
    return {text: _EMBEDDING_CACHE[text] for text in texts}


# Quality floor: courses at or above both values are shown before the rest (2,554 of 3,532 rated courses pass).
QUALITY_MIN_RATING = 4.0
QUALITY_MIN_REVIEWS = 50
# Model scores closer than this count as a tie, broken by rating. Measured on the M4 test groups:
# about half of neighbouring courses fall within 0.25, but only 1.2% of course pairs that the training
# labels rank differently do, so the tie-break rarely overrides a real difference in fit.
NEAR_TIE_SCORE_MARGIN = 0.25
# Courses below this skill_relevance are listed after the relevant ones. Measured on the live catalog
# (16 nodes of 4 paths): on-topic courses score about 0.35-0.75; the off-topic ones the model put first
# (a 52-week back-end certificate for Docker, a front-end certificate for React) score 0.17-0.30.
MIN_SKILL_RELEVANCE = 0.30

# Typical duration per course level, for courses with no duration in their schedule.
_TYPICAL_HOURS_TTL_SECONDS = 3600
_typical_hours_cache: tuple[float, dict[str, float]] | None = None


def _rating_sort_key(course: Courses):
    """Best rated first; ties -> more reviews, more enrolled, lower course_id. No rating -> last."""
    return (course.rating is None, -(course.rating or 0.0), -(course.num_reviews or 0),
            -(course.num_enrolled or 0), course.course_id)


def _passes_quality_floor(course: Courses) -> bool:
    return (course.rating is not None and course.rating >= QUALITY_MIN_RATING
            and (course.num_reviews or 0) >= QUALITY_MIN_REVIEWS)


def _sort_by_rating(courses: list[Courses]) -> list[Courses]:
    """Rating order, with courses that pass the quality floor first."""
    return sorted(courses, key=lambda course: (not _passes_quality_floor(course), _rating_sort_key(course)))


def _order_by_model_score(courses: list[Courses], model_scores, skill_relevances) -> list[Courses]:
    """Higher score first; a run of courses within NEAR_TIE_SCORE_MARGIN of the run's best score is a
    tie and is ordered by skill_relevance, then rating. Runs are built top-down, so no run is wider
    than the margin."""
    def tie_key(i):
        return (-skill_relevances[i], _rating_sort_key(courses[i]))

    by_score = sorted(range(len(courses)), key=lambda i: (-model_scores[i], tie_key(i)))
    ordered: list[Courses] = []
    tie_run: list[int] = []
    for i in by_score:
        if tie_run and model_scores[tie_run[0]] - model_scores[i] >= NEAR_TIE_SCORE_MARGIN:
            ordered += [courses[j] for j in sorted(tie_run, key=tie_key)]
            tie_run = []
        tie_run.append(i)
    ordered += [courses[j] for j in sorted(tie_run, key=tie_key)]
    return ordered


def _typical_hours_by_level(repo: CourseRankingRepository) -> dict[str, float]:
    """Median duration of catalog courses with a known duration, per level (cached for an hour)."""
    global _typical_hours_cache
    now = time.monotonic()
    if _typical_hours_cache and now - _typical_hours_cache[0] < _TYPICAL_HOURS_TTL_SECONDS:
        return _typical_hours_cache[1]
    hours_by_level: dict[str, list[float]] = defaultdict(list)
    for level, schedule in repo.list_course_levels_and_schedules():
        course_hours = parse_schedule(schedule).total_hours
        level_name = (level or "").strip().lower()
        if course_hours and course_hours > 0 and level_name in COURSE_LEVELS:
            hours_by_level[level_name].append(course_hours)
    typical = {level_name: statistics.median(values) for level_name, values in hours_by_level.items()}
    _typical_hours_cache = (now, typical)
    return typical


def _time_budget(profile: LearnerProfile) -> tuple[float, float] | None:
    """(weekly_hours, total_available_hours) when the profile has both study time and a deadline
    still in the future; otherwise None (the model is not used)."""
    if profile.study_time_value is None or profile.deadline_type is None:
        return None
    try:
        budget = calculate_learner_time_budget(
            deadline_type=profile.deadline_type,
            deadline_target_date=profile.deadline_target_date,
            deadline_duration_value=profile.deadline_duration_value,
            deadline_duration_unit=profile.deadline_duration_unit,
            learner_available_time_value=profile.study_time_value,
            learner_available_time_unit=profile.study_time_unit,
            learner_available_time_period=profile.study_time_period,
        )
    except (ValueError, TypeError) as exc:
        logger.warning("Learner profile %s: invalid time budget (%s); ranking by rating.", profile.profile_id, exc)
        return None
    if not budget.weekly_hours or not budget.total_available_hours or budget.total_available_hours <= 0:
        return None  # e.g. the deadline date has passed
    return budget.weekly_hours, budget.total_available_hours


def _relation_maps(relations: list[tuple[int, int, str]]):
    """skill_relation rows -> (prerequisites_of, related_of, extensions_of), each skill_id -> set of skill_ids."""
    prerequisites_of, related_of, extensions_of = defaultdict(set), defaultdict(set), defaultdict(set)
    for from_skill_id, to_skill_id, relation_type in relations:
        if relation_type == "prerequisite":
            prerequisites_of[to_skill_id].add(from_skill_id)   # from_skill must come before to_skill
        elif relation_type == "related":
            related_of[from_skill_id].add(to_skill_id)         # stored once, read as undirected
            related_of[to_skill_id].add(from_skill_id)
        elif relation_type == "extension":
            extensions_of[from_skill_id].add(to_skill_id)      # to_skill is a deeper follow-up
    return prerequisites_of, related_of, extensions_of


def _skill_state_lookup(repo: CourseRankingRepository, profile: LearnerProfile, user_id: int,
                        prerequisites_of: dict[int, set[int]]):
    """Returns state_of(skill_id) -> SkillState for this learner (see the module docstring)."""
    user_skills = repo.list_user_skills(user_id)   # (skill_id, status, source)
    completed_ids = {skill_id for skill_id, skill_status, source in user_skills
                     if skill_status == "known" and source == "review"}
    known_ids = {skill_id for skill_id, skill_status, _ in user_skills if skill_status == "known"} | completed_ids
    known_ids |= explicit_known_ids([(skill_profile.get("skill_id"), skill_profile.get("evidence_type"))
                                     for skill_profile in (profile.skill_profiles or [])])
    learning_ids = {skill_id for skill_id, skill_status, _ in user_skills if skill_status == "learning"} - known_ids
    satisfied_ids = expand_known_with_prerequisites(known_ids, prerequisites_of) - known_ids

    # Latest graded review score per skill: a skill review, or a review of a course tagged with it.
    attempts = repo.list_graded_attempts(user_id) if completed_ids else []   # newest first
    skills_of_course = repo.list_course_skill_ids(
        {course_id for _, course_id, _ in attempts if course_id is not None})
    latest_score: dict[int, float] = {}
    for attempt_skill_id, attempt_course_id, score in attempts:
        reviewed_skill_ids = ({attempt_skill_id} if attempt_skill_id is not None
                              else skills_of_course.get(attempt_course_id, set()))
        for skill_id in reviewed_skill_ids:
            latest_score.setdefault(skill_id, score)   # newest first: the first score seen is the latest

    def state_of(skill_id: int) -> SkillState:
        if skill_id in completed_ids:
            score = latest_score.get(skill_id)
            return SkillState(COMPLETED, score * 10.0) if score is not None else SkillState(KNOWN)
        if skill_id in known_ids or skill_id in satisfied_ids:
            return SkillState(KNOWN)
        if skill_id in learning_ids:
            return SkillState(LEARNING)
        return NO_RECORD

    return state_of


def _rank_with_model(repo, profile, user_id, skill, courses, weekly_hours, total_available_hours) -> list[Courses]:
    from app.ai.evaluationCourse.loadCourseRanker import CourseRanker

    prerequisites_of, related_of, extensions_of = _relation_maps(repo.list_relations())
    state_of = _skill_state_lookup(repo, profile, user_id, prerequisites_of)
    learner_level = skill_level(state_of(skill.skill_id))

    role_skill_names = [target["skill_name"] for target in repo.get_graph_targets(profile.profile_id)
                        if target.get("source") == "role" and target.get("skill_name")]
    career = career_text(profile.role_name, role_skill_names)

    rankable_courses = [course for course in courses if (course.level or "").strip().lower() in COURSE_LEVELS]
    unknown_level_courses = [course for course in courses if course not in rankable_courses]  # listed last
    if not rankable_courses:
        return _sort_by_rating(courses)
    typical_hours = _typical_hours_by_level(repo)

    text_of_course = {
        course.course_id: course_text(course.title, [s.skill for s in (course.skills_info or [])])
        for course in rankable_courses
    }
    embeddings = _embed(list(text_of_course.values()) + [skill.skill] + ([career] if career else []))
    skill_vector = embeddings[skill.skill]

    feature_rows = []
    for course in rankable_courses:
        prerequisite_ids, related_ids, extension_ids = course_skill_sets(
            {s.skill_id for s in (course.skills_info or [])}, skill.skill_id,
            prerequisites_of, related_of, extensions_of)
        course_vector = embeddings[text_of_course[course.course_id]]
        level_name = course.level.strip().lower()
        course_hours = parse_schedule(course.schedule).total_hours
        if not course_hours or course_hours <= 0:
            course_hours = typical_hours.get(level_name)   # no duration -> typical for its level
        feature_rows.append(compute_features(
            skill_relevance=float(np.dot(skill_vector, course_vector)),
            career_relevance=float(np.dot(embeddings[career], course_vector)) if career else 0.0,
            learner_level=learner_level,
            course_level=COURSE_LEVELS[level_name],
            prerequisite_ids=prerequisite_ids, related_ids=related_ids, extension_ids=extension_ids,
            state_of=state_of,
            course_hours=course_hours, weekly_hours=weekly_hours, total_available_hours=total_available_hours,
        ))
    feature_matrix = np.asarray([[row[name] for name in FEATURE_COLUMNS] for row in feature_rows], dtype=np.float32)
    model_scores = CourseRanker.predict(feature_matrix)
    score_of = {course.course_id: score for course, score in zip(rankable_courses, model_scores)}
    relevance_of = {course.course_id: row["skill_relevance"] for course, row in zip(rankable_courses, feature_rows)}

    def ordered_group(group: list[Courses]) -> list[Courses]:
        return _order_by_model_score(group, [score_of[course.course_id] for course in group],
                                     [relevance_of[course.course_id] for course in group])

    def ordered_block(block: list[Courses]) -> list[Courses]:
        """Quality floor inside a relevance block (rules 1-2)."""
        return (ordered_group([course for course in block if _passes_quality_floor(course)])
                + ordered_group([course for course in block if not _passes_quality_floor(course)]))

    relevant = [course for course in rankable_courses if relevance_of[course.course_id] >= MIN_SKILL_RELEVANCE]
    off_topic = [course for course in rankable_courses if relevance_of[course.course_id] < MIN_SKILL_RELEVANCE]
    return ordered_block(relevant) + ordered_block(off_topic) + _sort_by_rating(unknown_level_courses)


def rank_node_courses(db: Session, *, skill_id: int, profile_id: int, user: Users) -> SkillCoursesRankedResponse:
    repo = CourseRankingRepository(db)
    profile_and_owner = repo.get_profile_with_owner(profile_id)
    # Someone else's profile answers 404 too, so profile ids cannot be probed.
    if profile_and_owner is None or (profile_and_owner[1] != user.user_id and user.role != "admin"):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Learner profile not found.")
    profile, owner_id = profile_and_owner

    skill = repo.get_skill(skill_id)
    if skill is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Skill not found.")
    courses = list(skill.courses_info or [])

    time_budget = _time_budget(profile)
    ranking_method = "rating"
    if time_budget and courses:
        weekly_hours, total_available_hours = time_budget
        try:
            courses = _rank_with_model(repo, profile, owner_id, skill, courses, weekly_hours, total_available_hours)
            ranking_method = "model"
        except Exception:  # noqa: BLE001 - never lose the course list because ranking failed
            logger.exception("M4 ranking failed for skill %s / profile %s; ranking by rating.", skill_id, profile_id)
    if ranking_method == "rating":
        courses = _sort_by_rating(courses)

    return SkillCoursesRankedResponse(
        skill=skill.skill, skill_id=skill.skill_id, is_active=skill.is_active,
        total_courses=len(courses), courses=courses, ranking_method=ranking_method,
    )
