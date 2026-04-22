import json
from pathlib import Path
from fastapi import APIRouter, Query
from typing import Optional

router = APIRouter()
DATA_PATH = Path(__file__).parent.parent / "data" / "words.json"


def load_words():
    with open(DATA_PATH, encoding="utf-8") as f:
        return json.load(f)


@router.get("/")
def get_words(level: Optional[int] = Query(None, description="Filter by difficulty level 1-3")):
    """Return Hebrew words, optionally filtered by level."""
    words = load_words()
    if level is not None:
        words = [w for w in words if w["level"] == level]
    return words


@router.get("/{word_id}")
def get_word(word_id: int):
    """Return a single word by ID."""
    words = load_words()
    for word in words:
        if word["id"] == word_id:
            return word
    return {"error": "Word not found"}, 404
