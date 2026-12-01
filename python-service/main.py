"""
FastAPI serwis analizy wideo klatka po klatce.
Wystawia endpoint POST /analyze-video, który:
  1. Przyjmuje ścieżkę do pliku wideo (filePath).
  2. Wyciąga klatki co 1 sekundę.
  3. Wysyła każdą klatkę do modelu multimodalnego (OpenAI-compatible API).
  4. Zwraca pierwszą wykrytą anomalię jako JSON lub BRAK ZAGROŻENIA jeśli nic nie znaleziono.

Zmienne środowiskowe (z pliku .env):
  ENGINE_BASE_URL  — URL serwera AI (np. http://engine.kin.tu.kielce.pl:32597/v1)
  ENGINE_API_KEY   — klucz API
  ENGINE_MODEL     — nazwa modelu (domyślnie gemma4:small)
"""

import base64
import io
import json
import os

import cv2
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from openai import OpenAI
from PIL import Image
from pydantic import BaseModel

load_dotenv()

BASE_URL = os.environ.get("ENGINE_BASE_URL", "http://engine.kin.tu.kielce.pl:32597/v1")
API_KEY = os.environ.get("ENGINE_API_KEY", "")
MODEL = os.environ.get("ENGINE_MODEL", "gemma4:small")

client = OpenAI(base_url=BASE_URL, api_key=API_KEY)
CONFIDENCE_THRESHOLD = 0.4

app = FastAPI(title="Video Analysis Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["POST"],
    allow_headers=["*"],
)


class AnalyzeRequest(BaseModel):
    filePath: str  # bezwzględna ścieżka do pliku wideo na dysku


ANALYSIS_PROMPT = """Przeanalizuj obraz i oceń sytuację pod kątem potencjalnych przestępstw lub wykroczeń. ZWRÓĆ SZCZEGÓLNĄ UWAGĘ NA KONTEKST — to samo zachowanie może być normalne lub niedozwolone w zależności od miejsca i sytuacji (np. lekkie przepychanki są akceptowalne podczas meczu piłki nożnej, ale mogą wskazywać na bójkę na osiedlu lub ulicy). Uwzględnij otoczenie (np. stadion, osiedle, ulica, budynek), relacje między osobami oraz ich zachowanie. Pamiętaj, że mówimy o wykroczeniach lub przestepstwach - sytuacje typu zła pogoda nie są w tym scenariuszu rozpatrywane - nie obchodzi nas mokra nawierzchnia itp. Wszelkie incydenty na drodze kwalifikujemy jako wypadki drogowe. Zauważaj takie sytuacje jak dachowanie itp. Wypadek nie musi znajdować się dokladnie w centrum kamery, rozglądaj się uważnie. Wykrywaj tylko popełnione przestępstwa, wykroczenia lub wypadki. Nie przewiduj sytuacji, że np. zaraz dojdzie do tajnego spotkania czy coś w tym stylu. Bądź rzetelny.

Zwróć WYŁĄCZNIE wynik w formacie JSON — nie dodawaj żadnego opisu, komentarza ani zdań poza JSON.

JSON musi zawierać dokładnie następujące klucze:
- "confidence_score" (liczba od 0 do 1 określająca pewność oceny),
- "wykryte_elementy" (lista wykrytych obiektów / osób / istotnych elementów),
- "typ_incydentu" (DOZWOLONE WARTOŚCI: "wypadki drogowe", "bójki", "wandalizm", "zaśmiecanie", "inne", "BRAK ZAGROŻENIA"),
- "priorytet" (niski, średni, wysoki, krytyczny),
- "opis" (krótki opis sytuacji),
- "rekomendowane_dzialania" (krótka sugestia co zrobić),
- "sluzby" (lista służb — DOZWOLONE: "policja", "straż pożarna", "pogotowie"; brak innych, lub [] jeśli niepotrzebne).

Format:
{
  "confidence_score": 0.0,
  "wykryte_elementy": ["..."],
  "typ_incydentu": "...",
  "priorytet": "...",
  "opis": "...",
  "rekomendowane_dzialania": "...",
  "sluzby": ["..."]
}"""


def frame_to_base64(frame, max_size=(640, 480)) -> str:
    """Konwertuje klatkę OpenCV do base64 JPEG."""
    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    img = Image.fromarray(rgb)
    img.thumbnail(max_size)
    buf = io.BytesIO()
    img.save(buf, format="JPEG", quality=85)
    return base64.b64encode(buf.getvalue()).decode("utf-8")


def clean_model_response(content: str) -> str:
    """Usuwa markdownowe ogrodzenia kodu z odpowiedzi modelu."""
    return content.replace("```json", "").replace("```", "").strip()


def is_actionable_detection(data: dict, confidence_threshold: float = CONFIDENCE_THRESHOLD) -> bool:
    """Zwraca True tylko dla rzeczywistego zagrożenia powyżej progu pewności."""
    return (
        data.get("typ_incydentu") != "BRAK ZAGROŻENIA"
        and data.get("confidence_score", 0) > confidence_threshold
    )


def create_no_threat_result(frames_analyzed: int) -> dict:
    """Buduje jednolity wynik dla scenariusza bez wykrytego zagrożenia."""
    return {
        "detected": False,
        "frames_analyzed": frames_analyzed,
        "typ_incydentu": "BRAK ZAGROŻENIA",
        "priorytet": "niski",
        "confidence_score": 0.0,
        "opis": "Brak wykrytych zagrożeń.",
        "wykryte_elementy": [],
        "rekomendowane_dzialania": "Brak działań wymaganych.",
        "sluzby": [],
    }


def enrich_detection(detection: dict, frames_analyzed: int, frame_number: int) -> dict:
    """Dodaje metadane klatki do wykrytego zdarzenia."""
    result = dict(detection)
    result["frames_analyzed"] = frames_analyzed
    result["frame_number"] = frame_number
    result["detected"] = True
    return result


def analyze_frame(b64_image: str) -> dict | None:
    """Wysyła klatkę do modelu i zwraca dane JSON lub None jeśli brak zagrożenia."""
    response = client.chat.completions.create(
        model=MODEL,
        messages=[
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": ANALYSIS_PROMPT},
                    {
                        "type": "image_url",
                        "image_url": {"url": f"data:image/jpeg;base64,{b64_image}"},
                    },
                ],
            }
        ],
    )

    content = response.choices[0].message.content
    cleaned = clean_model_response(content)
    data = json.loads(cleaned)

    if is_actionable_detection(data):
        return data
    return None


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/analyze-video")
def analyze_video(req: AnalyzeRequest):
    file_path = req.filePath

    if not os.path.isfile(file_path):
        raise HTTPException(status_code=404, detail=f"Plik nie istnieje: {file_path}")

    cap = cv2.VideoCapture(file_path)
    if not cap.isOpened():
        raise HTTPException(status_code=422, detail="Nie można otworzyć pliku wideo.")

    fps = cap.get(cv2.CAP_PROP_FPS) or 25
    frame_interval = max(int(fps), 1)

    frame_count = 0
    frames_analyzed = 0
    result = None

    try:
        while cap.isOpened():
            ret, frame = cap.read()
            if not ret:
                break

            if frame_count % frame_interval == 0:
                frames_analyzed += 1
                b64 = frame_to_base64(frame)
                detection = analyze_frame(b64)
                if detection:
                    result = enrich_detection(detection, frames_analyzed, frame_count)
                    break  # zatrzymujemy się na pierwszym wykrytym zdarzeniu

            frame_count += 1
    finally:
        cap.release()

    if result is None:
        return create_no_threat_result(frames_analyzed)

    return result
