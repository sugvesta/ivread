import json
import random
from pathlib import Path
from fastapi import APIRouter, HTTPException

router = APIRouter()
BASE = Path(__file__).parent.parent / "data"


def load(name: str):
    with open(BASE / f"{name}.json", encoding="utf-8") as f:
        return json.load(f)


def make_options(correct: dict, pool: list, key: str, correct_key: str, num: int = 4):
    """Build a multiple-choice options list with one correct answer."""
    distractors = [item for item in pool if item["id"] != correct["id"]]
    chosen = random.sample(distractors, min(num - 1, len(distractors)))
    options = [{"id": correct["id"], "text": correct[key], "is_correct": True}]
    for item in chosen:
        options.append({"id": item["id"], "text": item[key], "is_correct": False})
    random.shuffle(options)
    return options


@router.get("/{level}")
def get_exercise(level: int):
    """
    Generate a random exercise for the given level.

    Level 1 → letter recognition (multiple choice)
    Level 2 → letter + vowel recognition
    Level 3 → syllable identification
    Level 4 → word recognition
    Level 5 → sentence reading
    """
    if level < 1 or level > 5:
        raise HTTPException(status_code=400, detail="Level must be between 1 and 5")

    if level == 1:
        letters = load("letters")
        target = random.choice(letters)
        options = make_options(target, letters, "name", "id")
        return {
            "id": random.randint(1000, 9999),
            "type": "multiple_choice",
            "level": level,
            "question": f"מה שם האות הזאת?",  # "What is the name of this letter?"
            "question_en": "What is the name of this letter?",
            "target": target["letter"],
            "target_audio": target["name"],
            "options": options,
            "hint": target["sound_description"],
        }

    if level == 2:
        vowels = load("vowels")
        target = random.choice(vowels)
        options = make_options(target, vowels, "sound", "id")
        return {
            "id": random.randint(1000, 9999),
            "type": "multiple_choice",
            "level": level,
            "question": "מה הצליל של הניקוד הזה?",  # "What sound does this vowel make?"
            "question_en": "What sound does this vowel make?",
            "target": target["display_with_bet"],
            "target_audio": target["example_pronunciation"],
            "options": options,
            "hint": target["position_description"],
        }

    if level == 3:
        # Syllable: combine letter + vowel
        letters = load("letters")
        vowels = load("vowels")
        letter = random.choice(letters[:10])  # first 10 letters for beginners
        vowel = random.choice(vowels[:6])
        syllable = letter["letter"] + vowel["symbol"]
        sound = letter["phonetic"].split("/")[0].strip() + vowel["sound"]
        all_sounds = [
            {"id": i, "text": s, "is_correct": s == sound}
            for i, s in enumerate(
                random.sample(
                    ["ba", "be", "bi", "bo", "bu", "ma", "mi", "mo", "la", "li", "na", "ni"],
                    4,
                )
            )
        ]
        # Ensure correct answer is in options
        if not any(o["is_correct"] for o in all_sounds):
            all_sounds[0] = {"id": 0, "text": sound, "is_correct": True}
        return {
            "id": random.randint(1000, 9999),
            "type": "multiple_choice",
            "level": level,
            "question": "איך קוראים את ההברה הזאת?",  # "How do you read this syllable?"
            "question_en": "How do you read this syllable?",
            "target": syllable,
            "target_audio": sound,
            "options": all_sounds,
            "hint": f"{letter['name']} + {vowel['name']} = {sound}",
        }

    if level == 4:
        words = load("words")
        target = random.choice(words)
        options = make_options(target, words, "meaning", "id")
        return {
            "id": random.randint(1000, 9999),
            "type": "multiple_choice",
            "level": level,
            "question": "מה פירוש המילה?",  # "What does this word mean?"
            "question_en": "What does this word mean?",
            "target": target["word"],
            "target_audio": target["transliteration"],
            "options": options,
            "hint": f"Transliteration: {target['transliteration']}",
        }

    # level == 5
    sentences = load("sentences")
    target = random.choice(sentences)
    options = make_options(target, sentences, "meaning", "id")
    return {
        "id": random.randint(1000, 9999),
        "type": "multiple_choice",
        "level": level,
        "question": "מה פירוש המשפט?",  # "What does this sentence mean?"
        "question_en": "What does this sentence mean?",
        "target": target["sentence"],
        "target_audio": target["transliteration"],
        "options": options,
        "hint": None,
    }
