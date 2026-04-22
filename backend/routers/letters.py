import json
from pathlib import Path
from fastapi import APIRouter

router = APIRouter()
DATA_PATH = Path(__file__).parent.parent / "data" / "letters.json"


def load_letters():
    with open(DATA_PATH, encoding="utf-8") as f:
        return json.load(f)


@router.get("/")
def get_letters():
    """Return all 22 Hebrew letters with educational metadata."""
    return load_letters()


@router.get("/{letter_id}")
def get_letter(letter_id: int):
    """Return a single letter by its position ID."""
    letters = load_letters()
    for letter in letters:
        if letter["id"] == letter_id:
            return letter
    return {"error": "Letter not found"}, 404
