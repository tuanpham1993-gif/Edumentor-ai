from sqlalchemy.orm import Session
from sqlalchemy import select, func
from app.models import (
    Courses, Skills, CourseSkill, SkillRelation, 
    LearningPath, LearningPathNode, LearningPathEdge)
from pathlib import Path
import json

def normalize_schedule(value):
    if value is None: return None

    value = str(value).strip()
    if value == "" or value.lower() == "none":
        return None
    return value


def normalize_num_enrolled(value):
    if value is None: return None
    value = str(value).strip()
    if not value or value.lower() in {"none", "enrollment number not found"}:
        return None
    return int(value.replace(",", ""))

def normalize_rating(value):
    if value is None: return None
    value = str(value).strip()
    if not value or value.lower() in {"none", "rating not found"}:
        return None
    return float(value)

def normalize_num_reviews(value):
    if value is None:
        return None
    value = str(value).strip()
    if not value or value.lower() == "none":
        return None
    return int(float(value))

def seed_data(dbSession) -> None:
    db: Session = dbSession
    try:
        #skills
        if db.execute(select(func.count(Skills.skill_id))).scalar_one() == 0:
            loaded_data = []
            data_file = Path(__file__).resolve().parents[4]/"datajson/skill_table.json"
            with open(data_file, "r", encoding='utf-8') as file:
                skills_list = json.load(file)
                for each in skills_list:
                    for k, v in each.items():
                        if(k != "skill_id"):
                            loaded_data.append(Skills(**{k: v}))
            if(len(loaded_data) > 0):
                db.add_all(loaded_data)
                db.flush()
                db.commit()
        #courses
        if db.execute(select(func.count(Courses.course_id))).scalar_one() == 0:
            loaded_data = []
            data_file = data_file = Path(__file__).resolve().parents[4]/"datajson/course_table.json"
            with open(data_file, "r", encoding='utf-8') as file:
                courses_list = json.load(file)
                loaded_data = []
                for each in courses_list:
                    course = { k: v for k, v in each.items() if k != "course_id"}

                    course[ "schedule"] = normalize_schedule(course.get("schedule"))
                    course["num_enrolled"] = normalize_num_enrolled(course.get("num_enrolled"))
                    course["rating"] = normalize_rating(course.get("rating"))
                    course["num_reviews"] = normalize_num_reviews(course.get("num_reviews"))
                    course["image"] = None
                    loaded_data.append(Courses(**course))

                if loaded_data:
                    db.add_all(loaded_data)
                    db.flush()
                    db.commit()

        #course_skill
        if db.execute(select(func.count()).select_from(CourseSkill)).scalar_one() == 0:
            loaded_data = []
            data_file = data_file = Path(__file__).resolve().parents[4]/"datajson/course_skill_relation.json"
            with open(data_file, "r", encoding='utf-8') as file:
                course_skill_list = json.load(file)
                loaded_data = []
                for each in course_skill_list:
                    course_skill = {k: v for k, v in each.items() if k != "title" and k != "skill"}
                    loaded_data.append(CourseSkill(**course_skill))
                if loaded_data:
                    db.add_all(loaded_data)
                    db.commit()

        #skill_relation
        if db.execute(select(func.count()).select_from(SkillRelation)).scalar_one() == 0:
            data_file = Path(__file__).resolve().parents[4]/"datajson/skill_relation.json"
            with open(data_file, "r", encoding="utf-8") as file:
                relations_list = json.load(file)

            loaded_data = [SkillRelation(from_skill_id=each["from_skill_id"],to_skill_id=each["to_skill_id"],relation_type=each["relation_type"]) for each in relations_list]

            if loaded_data:
                db.add_all(loaded_data)
                db.commit()
        
    except Exception:
        db.rollback()
        raise Exception
    finally:
        db.close()