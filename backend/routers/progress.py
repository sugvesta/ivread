from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, date
from typing import List

from database import get_db
from models import (
    User, Progress, Achievement,
    UserCreate, UserOut, ProgressCreate, ProgressOut,
    AchievementOut, UserProgressSummary,
)

router = APIRouter()

LEVEL_THRESHOLDS = [0, 50, 120, 220, 350, 520, 730, 990]

BADGES = [
    {"id": "first_lesson", "name": "First Steps", "emoji": "👣", "condition": "complete 1 lesson"},
    {"id": "streak_3", "name": "3-Day Streak!", "emoji": "🔥", "condition": "streak >= 3"},
    {"id": "alphabet_master", "name": "Alphabet Master", "emoji": "🔤", "condition": "complete all alphabet lessons"},
    {"id": "star_collector", "name": "Star Collector", "emoji": "⭐", "condition": "earn 10 stars"},
    {"id": "speed_reader", "name": "Speed Reader", "emoji": "⚡", "condition": "complete speed challenge"},
    {"id": "perfect_score", "name": "Perfect Score!", "emoji": "💯", "condition": "get 100% on any lesson"},
]


def compute_level(points: int) -> int:
    for i, threshold in enumerate(reversed(LEVEL_THRESHOLDS)):
        if points >= threshold:
            return len(LEVEL_THRESHOLDS) - i
    return 1


def check_and_award_badges(user: User, db: Session):
    existing = {a.badge_id for a in user.achievements}
    earned = []

    total_completed = db.query(Progress).filter(
        Progress.user_id == user.id, Progress.completed == True
    ).count()

    total_stars = db.query(Progress).filter(Progress.user_id == user.id).all()
    stars_sum = sum(p.stars for p in total_stars)

    # First lesson
    if total_completed >= 1 and "first_lesson" not in existing:
        earned.append({"id": "first_lesson", "name": "First Steps", "emoji": "👣"})

    # Star collector
    if stars_sum >= 10 and "star_collector" not in existing:
        earned.append({"id": "star_collector", "name": "Star Collector", "emoji": "⭐"})

    # 3-day streak
    if user.streak >= 3 and "streak_3" not in existing:
        earned.append({"id": "streak_3", "name": "3-Day Streak!", "emoji": "🔥"})

    for badge in earned:
        db.add(Achievement(
            user_id=user.id,
            badge_id=badge["id"],
            badge_name=badge["name"],
            badge_emoji=badge["emoji"],
        ))

    if earned:
        db.commit()

    return earned


# ─── User endpoints ───────────────────────────────────────────────────────────

@router.post("/user", response_model=UserOut, status_code=201)
def create_user(payload: UserCreate, db: Session = Depends(get_db)):
    user = User(name=payload.name, avatar=payload.avatar or "owl")
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.get("/user/{user_id}", response_model=UserOut)
def get_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@router.get("/user/{user_id}/summary", response_model=UserProgressSummary)
def get_user_summary(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    all_progress = db.query(Progress).filter(Progress.user_id == user_id).all()
    completed = [p for p in all_progress if p.completed]
    total_stars = sum(p.stars for p in all_progress)

    by_module: dict = {}
    for p in all_progress:
        if p.module not in by_module:
            by_module[p.module] = {"lessons_done": 0, "stars": 0}
        if p.completed:
            by_module[p.module]["lessons_done"] += 1
        by_module[p.module]["stars"] += p.stars

    achievements = db.query(Achievement).filter(Achievement.user_id == user_id).all()

    return UserProgressSummary(
        user=user,
        total_lessons_completed=len(completed),
        total_stars=total_stars,
        progress_by_module=by_module,
        achievements=achievements,
    )


# ─── Progress endpoints ───────────────────────────────────────────────────────

@router.post("/", response_model=ProgressOut, status_code=201)
def submit_progress(payload: ProgressCreate, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == payload.user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # Upsert progress record
    existing = db.query(Progress).filter(
        Progress.user_id == payload.user_id,
        Progress.module == payload.module,
        Progress.lesson_id == payload.lesson_id,
    ).first()

    if existing:
        # Only update if the new score is higher
        if payload.score > existing.score:
            existing.score = payload.score
            existing.stars = payload.stars
        if payload.completed and not existing.completed:
            existing.completed = True
            existing.completed_at = datetime.utcnow()
        db.commit()
        db.refresh(existing)
        record = existing
    else:
        record = Progress(
            user_id=payload.user_id,
            module=payload.module,
            lesson_id=payload.lesson_id,
            score=payload.score,
            stars=payload.stars,
            completed=payload.completed,
            completed_at=datetime.utcnow() if payload.completed else None,
        )
        db.add(record)
        db.commit()
        db.refresh(record)

    # Update user points and level
    all_scores = db.query(Progress).filter(Progress.user_id == payload.user_id).all()
    total_points = sum(p.score for p in all_scores)
    user.points = total_points
    user.level = compute_level(total_points)

    # Update streak
    today = date.today()
    if user.last_activity:
        last = user.last_activity.date() if hasattr(user.last_activity, "date") else user.last_activity
        delta = (today - last).days
        if delta == 1:
            user.streak += 1
        elif delta > 1:
            user.streak = 1
        # delta == 0 means same day, no change
    else:
        user.streak = 1

    user.last_activity = datetime.utcnow()
    db.commit()

    # Check for new badges
    check_and_award_badges(user, db)

    return record


@router.get("/user/{user_id}/progress", response_model=List[ProgressOut])
def get_user_progress(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return db.query(Progress).filter(Progress.user_id == user_id).all()
