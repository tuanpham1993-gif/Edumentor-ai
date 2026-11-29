from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.core.database import get_db
from app.models.course import Courses
from app.models.course_skill import CourseSkill
from app.models.skill import Skills
from app.routers.v1.endpoints.skill_service import router as skill_router


def test_get_skill_courses_ordering(db_session):
    skill = Skills(skill_id=1, skill="Python", is_active=True)
    db_session.add(skill)

    courses = [
        # Lower rating
        Courses(course_id=10, title="Low rating", rating=4.2, num_reviews=500, schedule="2 hours"),
        # Same top rating (4.8), fewer reviews
        Courses(course_id=11, title="Fewer reviews", rating=4.8, num_reviews=100, schedule="1 hour"),
        # Same top rating & reviews, schedule is None -> ranks below scheduled courses
        Courses(course_id=12, title="No schedule", rating=4.8, num_reviews=200, schedule=None),
        # Same top rating & reviews, schedule is "None" -> ranks below scheduled courses
        Courses(course_id=13, title="String None schedule", rating=4.8, num_reviews=200, schedule="None"),
        # Same top rating & reviews, longer schedule
        Courses(course_id=14, title="Longer schedule", rating=4.8, num_reviews=200, schedule="2 months (at 10 hours a week)"),
        # Same top rating & reviews, shorter schedule -> should rank first!
        Courses(course_id=15, title="Shorter schedule", rating=4.8, num_reviews=200, schedule="10 hours to complete"),
    ]
    db_session.add_all(courses)
    db_session.flush()

    for c in courses:
        db_session.add(CourseSkill(course_id=c.course_id, skill_id=1))
    db_session.commit()

    app = FastAPI()
    app.include_router(skill_router, prefix="/api/skills")

    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as client:
        res = client.get("/api/skills/1/courses")

    assert res.status_code == 200
    body = res.json()
    assert body["skill_id"] == 1
    assert body["total_courses"] == 6
    assert [c["course_id"] for c in body["courses"]] == [15, 14, 12, 13, 11, 10]
