# Video Analysis Service

FastAPI serwis analizy wideo klatka po klatce.

## Uruchomienie

```bash
cd python-service

# Zainstaluj zależności (zalecane: virtualenv)
pip install -r requirements.txt

# Skopiuj i uzupełnij zmienne środowiskowe
cp .env.example .env
# edytuj .env — ustaw ENGINE_BASE_URL, ENGINE_API_KEY, ENGINE_MODEL

# Uruchom serwis (domyślnie port 8000)
uvicorn main:app --reload
```

## Endpoint

### `POST /analyze-video`

**Body (JSON):**
```json
{ "filePath": "/bezwzgledna/sciezka/do/pliku.mp4" }
```

**Odpowiedź (przykład — wykryto zdarzenie):**
```json
{
  "detected": true,
  "frames_analyzed": 12,
  "frame_number": 45,
  "typ_incydentu": "bójki",
  "priorytet": "wysoki",
  "confidence_score": 0.87,
  "opis": "Na nagraniu widoczna jest bójka między dwiema osobami.",
  "wykryte_elementy": ["2 osoby", "ulica", "agresja fizyczna"],
  "rekomendowane_dzialania": "Powiadomić policję natychmiast.",
  "sluzby": ["policja"]
}
```

**Odpowiedź (brak zagrożenia):**
```json
{
  "detected": false,
  "frames_analyzed": 60,
  "typ_incydentu": "BRAK ZAGROŻENIA",
  "priorytet": "niski",
  "confidence_score": 0.0,
  "opis": "Brak wykrytych zagrożeń.",
  "wykryte_elementy": [],
  "rekomendowane_dzialania": "Brak działań wymaganych.",
  "sluzby": []
}
```
