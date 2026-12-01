# Dokumentacja techniczna

## 1. Architektura

Projekt składa się z dwóch aktywnych usług:

- `nextapp` - frontend i API w Next.js 14
- `python-service` - serwis analizy wideo w FastAPI

Aktualny przepływ danych:

`/zgloszenie` -> `POST /api/upload` -> zapis pliku w `public/videos/uploads` -> `POST /analyze-video` w Pythonie -> zapis wyniku do `data/db.json` -> podgląd i korekta w `/dashboard`

Modele AI:

- serwis Python używa modelu ustawionego w `ENGINE_MODEL`
- domyślnie w repo: `gemma4:small`
- komunikacja z modelem idzie przez OpenAI-compatible API (`ENGINE_BASE_URL`)

Główne biblioteki:

- frontend: Next.js, React, TypeScript, Tailwind CSS, Leaflet / React Leaflet
- backend Python: FastAPI, OpenAI SDK, OpenCV, Pillow, Pydantic, python-dotenv
- uruchamianie: Docker Compose

Uwagi do aktualnej wersji:

- aktywny tor produktu dotyczy analizy wideo
- starsze komponenty z `nextapp/src/components/report/*` są szkieletem i nie są główną ścieżką systemu
- dane aplikacyjne są trzymane lokalnie w pliku JSON, bez zewnętrznej bazy

## 2. Uruchomienie

Najprostsza opcja:

```bash
docker-compose up --build
```

Po uruchomieniu:

- aplikacja webowa: `http://localhost:3000`
- serwis Python: `http://localhost:8000`

Uruchomienie ręczne:

1. Python service

```bash
cd python-service
pip install -r requirements.txt
copy .env.example .env
uvicorn main:app --reload
```

W `.env` trzeba ustawić:

- `ENGINE_BASE_URL`
- `ENGINE_API_KEY`
- `ENGINE_MODEL`

2. Next.js

```bash
cd nextapp
npm install
npm run dev
```

Jeśli usługi są uruchamiane poza Dockerem, Next.js oczekuje serwisu Python pod:

```bash
PYTHON_SERVICE_URL=http://localhost:8000
```

## 3. Bezpieczeństwo i walidacja

Aktualnie zaimplementowane mechanizmy:

- walidacja uploadu w `nextapp/src/lib/storage/videoStorage.ts`
- akceptowane typy plików: `mp4`, `webm`, `mov`
- odrzucenie pustego pliku i zbyt dużego pliku
- sprawdzenie, czy wybrano lokalizację kamery
- middleware chroniący `/dashboard` i `/api/reports` na podstawie cookie `auth-role`
- sprawdzenie w Pythonie, czy plik istnieje i czy da się otworzyć wideo
- wymuszenie odpowiedzi modelu w formacie JSON i odfiltrowanie niskiej pewności (`confidence_score <= 0.4`)

Ograniczenia obecnej wersji:

- logowanie jest mockowane i oparte o prostą rolę w cookie
- pliki i dane są przechowywane lokalnie
- w repo nie ma osobnego modułu redakcji PII; obecna wersja ogranicza wejście głównie do pliku wideo i identyfikatora lokalizacji

## 4. Testy

Dodane testy jednostkowe:

- `python-service/tests/test_main.py`
- 20 testów opartych o `unittest`

Zakres pokrycia:

- czyszczenie odpowiedzi modelu z bloków Markdown
- logika wykrywania zagrożenia i próg pewności
- budowanie odpowiedzi dla scenariusza `BRAK ZAGROŻENIA`
- wzbogacanie wykrycia o numer klatki i liczbę przeanalizowanych klatek
- endpoint `health`
- funkcja `frame_to_base64`
- funkcja `analyze_frame` z mockiem odpowiedzi modelu
- endpoint `analyze_video` dla przypadków: brak pliku, błędne wideo, brak wykrycia, wykrycie zdarzenia, próbkowanie klatek

Uruchomienie:

```bash
cd python-service
python -m unittest discover -s tests -v
```

Wynik lokalny:

- `20/20` testów przechodzi poprawnie
