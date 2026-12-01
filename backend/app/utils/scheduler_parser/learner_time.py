from datetime import date
from dataclasses import dataclass

@dataclass(frozen=True)
class LearnerTimeBudget:
    weekly_hours: float | None
    total_available_hours: float | None
    required_weekly_hours: float | None
    remaining_weeks: float | None

def calculate_weekly_hours(value: float,unit: str,period: str) -> float:
    if value <= 0: raise ValueError("Study time must be greater than zero")
    if unit == "minutes": hours = value / 60
    elif unit == "hours": hours = value
    else: raise ValueError(f"Unsupported time unit: {unit}")
    if period == "per_day": hours *= 7
    elif period == "per_week": pass
    else: raise ValueError(f"Unsupported study period: {period}")
    return hours

def calculate_remaining_weeks(
    deadline_type: str,
    deadline_target_date: date | None,
    deadline_duration_value: int | None,
    deadline_duration_unit: str | None) -> float | None:
    if deadline_type == "fixed_date":
        if deadline_target_date is None: raise ValueError("Fixed deadline requires a target date")
        remaining_days = (deadline_target_date - date.today()).days
        if remaining_days <= 0: return 0
        return remaining_days / 7

    elif deadline_type == "relative_duration":
        if deadline_duration_value is None or deadline_duration_value <= 0: raise ValueError("Deadline duration must be greater than zero")
        if deadline_duration_unit == "days": return deadline_duration_value / 7
        elif deadline_duration_unit == "weeks": return float(deadline_duration_value)
        elif deadline_duration_unit == "months": return deadline_duration_value * 4.345
        elif deadline_duration_unit == "years": return deadline_duration_value * 52.14
        else: raise ValueError(f"Unsupported deadline unit: {deadline_duration_unit}")
    return None

def calculate_learner_time_budget(
    deadline_type: str | None,
    deadline_target_date: date | None = None,
    deadline_duration_value: int | None = None,
    deadline_duration_unit: str | None = None,
    learner_available_time_value: float | None = None,
    learner_available_time_unit: str | None = None,
    learner_available_time_period: str | None = None,
    estimated_workload_hours: float | None = None,
) -> LearnerTimeBudget:
    weekly_hours = None
    total_hours = None
    required_weekly_hours = None
    remaining_weeks = None
    # 1. Calculate actual weekly availability
    if learner_available_time_value is not None:
        weekly_hours = calculate_weekly_hours(
            learner_available_time_value,
            learner_available_time_unit,
            learner_available_time_period
        )
    # 2. Calculate remaining deadline
    if deadline_type is not None:
        remaining_weeks = calculate_remaining_weeks(
            deadline_type,
            deadline_target_date,
            deadline_duration_value,
            deadline_duration_unit
        )
    # 3. Weekly hours + deadline
    if weekly_hours is not None and remaining_weeks is not None:
        total_hours = weekly_hours * remaining_weeks

    # 4. Deadline only
    elif weekly_hours is None and remaining_weeks is not None:
        if estimated_workload_hours is not None:
            if estimated_workload_hours <= 0: raise ValueError("Workload must be greater than zero")
            required_weekly_hours = (estimated_workload_hours / remaining_weeks)
    
    return LearnerTimeBudget(
        weekly_hours=weekly_hours,
        total_available_hours=total_hours,
        required_weekly_hours=required_weekly_hours,
        remaining_weeks=remaining_weeks
    )