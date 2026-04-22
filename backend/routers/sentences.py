import json
from pathlib import Path
from fastapi import APIRouter, Query
from typing import Optional

router = APIRouter()
DATA_PATH = Path(__file__).parent.parent / "data" / "sentences.json"


def load_sentences():
    with open(DATA_PATH, encoding="utf-8") as f:
        return json.load(f)


@router.get("/")
def get_sentences(level: Optional[int] = Query(None, description="Filter by difficulty level 1-3")):
    """Return Hebrew sentences, optionally filtered by level."""
    sentences = load_sentences()
    if level is not None:
        sentences = [s for s in sentences if s["level"] == level]
    return sentences


@router.get("/{sentence_id}")
def get_sentence(sentence_id: int):
    """Return a single sentence by ID."""
    sentences = load_sentences()
    for sentence in sentences:
        if sentence["id"] == sentence_id:
            return sentence
    return {"error": "Sentence not found"}, 404
