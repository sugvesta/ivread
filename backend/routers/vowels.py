import json
from pathlib import Path
from fastapi import APIRouter

router = APIRouter()
DATA_PATH = Path(__file__).parent.parent / "data" / "vowels.json"


def load_vowels():
    with open(DATA_PATH, encoding="utf-8") as f:
        return json.load(f)


@router.get("/")
def get_vowels():
    """Return all Hebrew vowels (nikud) with educational metadata."""
    return load_vowels()


@router.get("/{vowel_id}")
def get_vowel(vowel_id: int):
    """Return a single vowel by ID."""
    vowels = load_vowels()
    for vowel in vowels:
        if vowel["id"] == vowel_id:
            return vowel
    return {"error": "Vowel not found"}, 404
