from sqlalchemy import Column, Integer, String, Boolean, DateTime, Float, ForeignKey, Text
from sqlalchemy.orm import relationship
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

from database import Base


# ─── SQLAlchemy ORM Models ────────────────────────────────────────────────────

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, default="Student")
    avatar = Column(String, default="owl")
    points = Column(Integer, default=0)
    level = Column(Integer, default=1)
    streak = Column(Integer, default=0)
    last_activity = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    progress = relationship("Progress", back_populates="user")
    achievements = relationship("Achievement", back_populates="user")


class Progress(Base):
    __tablename__ = "progress"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    module = Column(String, nullable=False)   # alphabet | nikud | syllables | reading | games
    lesson_id = Column(Integer, nullable=False)
    score = Column(Integer, default=0)
    stars = Column(Integer, default=0)
    completed = Column(Boolean, default=False)
    completed_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="progress")


class Achievement(Base):
    __tablename__ = "achievements"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    badge_id = Column(String, nullable=False)
    badge_name = Column(String, nullable=False)
    badge_emoji = Column(String, default="🏆")
    earned_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="achievements")


# ─── Pydantic Schemas ─────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    name: str
    avatar: Optional[str] = "owl"


class UserOut(BaseModel):
    id: int
    name: str
    avatar: str
    points: int
    level: int
    streak: int
    created_at: datetime

    class Config:
        from_attributes = True


class ProgressCreate(BaseModel):
    user_id: int
    module: str
    lesson_id: int
    score: int
    stars: int
    completed: bool


class ProgressOut(BaseModel):
    id: int
    user_id: int
    module: str
    lesson_id: int
    score: int
    stars: int
    completed: bool
    completed_at: Optional[datetime]

    class Config:
        from_attributes = True


class AchievementOut(BaseModel):
    id: int
    badge_id: str
    badge_name: str
    badge_emoji: str
    earned_at: datetime

    class Config:
        from_attributes = True


class UserProgressSummary(BaseModel):
    user: UserOut
    total_lessons_completed: int
    total_stars: int
    progress_by_module: dict
    achievements: List[AchievementOut]


class ExerciseOption(BaseModel):
    id: int
    text: str
    is_correct: bool


class Exercise(BaseModel):
    id: int
    type: str           # multiple_choice | build | match | identify
    level: int
    question: str
    target: str
    options: List[ExerciseOption]
    hint: Optional[str] = None
