from dataclasses import dataclass
import re
from functools import lru_cache

@dataclass(frozen=True)
class ParsedSchedule:
    total_hours : float | None
    hours_per_week: float | None
    weeks: float | None
    known: bool

@lru_cache(maxsize=2048)
def parse_schedule(schedule: str | None) -> ParsedSchedule:
    unknown = ParsedSchedule(
        total_hours=None,
        hours_per_week=None,
        weeks=None,
        known=False
    )

    if(not schedule or schedule.strip().lower() in {"none", "null", ""}):
        return unknown

    # Format 1:
    # 10 hours to complete (3 weeks at 3 hours a week)

    match = re.fullmatch(
        r"(\d+(?:\.\d+)?) hours to complete "
        r"\((\d+(?:\.\d+)?) weeks at "
        r"(\d+(?:\.\d+)?) hours a week\)",
        schedule.strip(),re.IGNORECASE
    )

    if match:
        total, weeks, pace = map(float, match.groups())
        return ParsedSchedule(
            total_hours=total,
            hours_per_week=pace,
            weeks=weeks,
            known=True
        )

    # Format 2:
    # 2 months (at 10 hours a week)
    match = re.fullmatch(
        r"(\d+(?:\.\d+)?) months "
        r"\(at (\d+(?:\.\d+)?) hours a week\)",
        schedule.strip(),re.IGNORECASE
    )
    if match:
        months, pace = map(float, match.groups())
        weeks = months * 4.345
        total = weeks * pace
        return ParsedSchedule(
            total_hours=total,
            hours_per_week=pace,
            weeks=weeks,
            known=True
        )

    # Format 3:
    # 13 hours to complete

    match = re.fullmatch(
        r"(\d+(?:\.\d+)?) hours to complete",
        schedule.strip(),
        re.IGNORECASE
    )

    if match:
        total = float(match.group(1))
        return ParsedSchedule(
            total_hours=total,
            hours_per_week=None,
            weeks=None,
            known=True
        )
    return unknown


if __name__ == '__main__':
    result = parse_schedule("10 hours to complete (3 weeks at 3 hours a week)")
    print(result)