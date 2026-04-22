# IvRead 🦉 – לומדים עברית

A full-stack gamified Hebrew reading app for children aged 7–15, inspired by Duolingo and Khan Kids.

---

## ✨ Features

- **22 Hebrew letters** with audio, colors, examples
- **8 Nikud (vowels)** with interactive exercises
- **Syllable Builder** with drag-and-drop
- **5 reading levels** from letters to sentences
- **4 mini-games**: Letter Recognition, Memory Match, Build the Word, Speed Challenge
- **Gamification**: points, levels, star ratings, badges, streaks
- **Web Speech API** for Hebrew audio (no MP3 files needed)
- **Mobile-first** with touch drag-and-drop support
- Fully **RTL** Hebrew text rendering

---

## 🛠 Tech Stack

| Layer     | Tech                                             |
|-----------|--------------------------------------------------|
| Frontend  | React 18 + TypeScript + Vite                    |
| Styling   | TailwindCSS 3 + Framer Motion                   |
| State     | Zustand (persisted to localStorage)             |
| DnD       | react-dnd (HTML5 + Touch backend)               |
| Backend   | FastAPI + Python 3.11                           |
| Database  | SQLite via SQLAlchemy 2.0                       |
| Audio     | Web Speech API (lang: he-IL)                    |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **Python** ≥ 3.10

---

### Backend Setup

```bash
cd backend

# Create and activate virtual environment
python3 -m venv venv
source venv/bin/activate       # macOS/Linux
# venv\Scripts\activate        # Windows

# Install dependencies
pip install -r requirements.txt

# Seed the default user (optional)
python seed.py

# Start the API server
uvicorn main:app --reload --port 8000
```

API will be running at: **http://localhost:8000**

Swagger docs: **http://localhost:8000/docs**

---

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

App will be running at: **http://localhost:5173**

> The Vite dev server proxies `/api` requests to `http://localhost:8000`, so both services must run simultaneously.

---

## 📁 Project Structure

```
ivread/
├── backend/
│   ├── data/
│   │   ├── letters.json       # 22 Hebrew letters with metadata
│   │   ├── vowels.json        # 8 nikud vowels
│   │   ├── words.json         # 20 vocabulary words (levels 1–3)
│   │   └── sentences.json     # 8 simple sentences (levels 1–3)
│   ├── routers/
│   │   ├── letters.py
│   │   ├── vowels.py
│   │   ├── words.py
│   │   ├── sentences.py
│   │   ├── exercises.py
│   │   └── progress.py
│   ├── database.py
│   ├── models.py
│   ├── main.py
│   ├── seed.py
│   └── requirements.txt
│
└── frontend/
    └── src/
        ├── components/
        │   ├── ui/            # Button, LetterCard, Mascot, Badge, …
        │   └── games/         # 4 mini-game components
        ├── pages/             # HomePage, AlphabetPage, NikudPage, …
        ├── store/             # Zustand global store
        ├── utils/             # api.ts, audio.ts
        ├── data/              # hebrewData.ts (client-side data)
        └── types/             # TypeScript interfaces
```

---

## 🔊 Audio Notes

IvRead uses the **Web Speech API** with `lang='he-IL'`. It works best in:
- ✅ Google Chrome
- ✅ Microsoft Edge
- ✅ Safari (macOS/iOS)

If no Hebrew voice is available, the browser may fall back to a default voice or remain silent. Ensure your OS has Hebrew voices installed:
- **macOS**: System Preferences → Accessibility → Spoken Content → System Voice → add "Carmit" (Hebrew)
- **iOS**: Settings → Accessibility → Spoken Content → Voices → Hebrew

---

## ➕ Adding Content

### New letters
Edit `backend/data/letters.json` and `frontend/src/data/hebrewData.ts` → `LETTERS` array.

### New words
Edit `backend/data/words.json` and `frontend/src/data/hebrewData.ts` → `WORDS` array.

### New sentences
Edit `backend/data/sentences.json` and `frontend/src/data/hebrewData.ts` → `SENTENCES` array.

---

## 🎮 Game Overview

| Game               | Description                                   | Stars |
|--------------------|-----------------------------------------------|-------|
| Letter Recognition | Hear a letter → tap the correct one           | ≥80%  |
| Memory Match       | Flip cards to pair letter ↔ name              | ≤8 moves |
| Build the Word     | Tap letters to spell Hebrew words             | All correct |
| Speed Challenge    | Read syllables fast (60s timer)               | ≥15 correct |

---

## 📜 License

MIT — free for educational use.
