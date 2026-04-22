import httpx
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse

from database import create_tables
from routers import letters, vowels, words, sentences, exercises, progress

app = FastAPI(
    title="IvRead API",
    description="Backend API for the IvRead Hebrew learning app for children",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(letters.router, prefix="/letters", tags=["Letters"])
app.include_router(vowels.router, prefix="/vowels", tags=["Vowels"])
app.include_router(words.router, prefix="/words", tags=["Words"])
app.include_router(sentences.router, prefix="/sentences", tags=["Sentences"])
app.include_router(exercises.router, prefix="/exercise", tags=["Exercises"])
app.include_router(progress.router, prefix="/progress", tags=["Progress"])


@app.on_event("startup")
def on_startup():
    create_tables()


@app.get("/")
def root():
    return {
        "app": "IvRead",
        "description": "Hebrew reading app for children aged 7–15",
        "version": "1.0.0",
        "docs": "/docs",
    }


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/tts")
async def tts(text: str = Query(..., min_length=1, max_length=500), lang: str = Query(default="he")):
    """Proxy Google Translate TTS pour éviter les restrictions CORS du navigateur."""
    if lang not in {"he", "en", "fr"}:
        lang = "he"
    params = {"ie": "UTF-8", "q": text, "tl": lang, "client": "gtx", "ttsspeed": "1"}
    headers = {"User-Agent": "Mozilla/5.0"}
    async with httpx.AsyncClient(timeout=10) as client:
        resp = await client.get(
            "https://translate.googleapis.com/translate_tts",
            params=params,
            headers=headers,
        )
        resp.raise_for_status()
        audio_bytes = resp.content
    return StreamingResponse(
        iter([audio_bytes]),
        media_type="audio/mpeg",
        headers={"Cache-Control": "public, max-age=86400"},
    )
