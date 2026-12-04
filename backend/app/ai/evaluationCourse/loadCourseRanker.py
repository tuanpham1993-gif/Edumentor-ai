import lightgbm as lgb
from pathlib import Path

# Resolved from this file, not from the working directory: the backend is started from backend/.
MODEL_PATH = Path(__file__).resolve().parent / "course_ranker.txt"
CourseRanker = lgb.Booster(model_file=str(MODEL_PATH))
