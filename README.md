# 🏙️ Strażnik Miasta

> Projekt stworzony podczas hackathonu **„Enter the AI Future” 2026** w Kielcach (16–17 kwietnia 2026).
> Zrealizowany przez 4-osobowy zespół w ciągu 12 godzin (18:00–06:00).

Aplikacja webowa, która za pomocą sztucznej inteligencji analizuje nagrania wideo z monitoringu miejskiego,
wykrywa niebezpieczne zdarzenia i incydenty, ocenia ich priorytet i wskazuje służby, które powinny zareagować.
Zgłoszenia trafiają na dashboard administracyjny z mapą incydentów.

Projekt odpowiada na zadanie **„Strażnik Estetyki Miasta”** z katalogu wyzwań hackathonu
(treść zadania: [MAIN_TASK.md](MAIN_TASK.md)).

---

## ✨ Funkcje

- **Zgłaszanie incydentów**: upload nagrania wideo (`mp4`, `webm`, `mov`) z wyborem lokalizacji kamery
- **Analiza AI**: model językowo-wizyjny analizuje kolejne klatki nagrania i klasyfikuje zdarzenie
- **Priorytet i rekomendacje**: system określa typ incydentu, priorytet, pewność wykrycia oraz zalecane działania i służby
- **Dashboard**: kolejka zgłoszeń z możliwością podglądu i korekty wyników
- **Mapa incydentów**: wizualizacja zgłoszeń na interaktywnej mapie (Leaflet)

## 🛠️ Technologie

| Warstwa | Technologie |
|---|---|
| Frontend + API | Next.js 14, React, TypeScript, Tailwind CSS, Leaflet / React Leaflet |
| Analiza wideo | Python, FastAPI, OpenCV, Pillow, Pydantic |
| AI | Model Gemma 4 udostępniony przez organizatora (API zgodne z OpenAI) |
| Uruchomienie | Docker Compose |

## 🚀 Uruchomienie

**Docker:**

```bash
docker compose up --build
```

Aplikacja będzie dostępna pod adresem http://localhost:3000.

Instrukcja uruchomienia bez Dockera i pełna dokumentacja techniczna: [docs/README.md](docs/README.md).

## 📚 Dokumentacja

- [Dokumentacja techniczna](docs/README.md): architektura, uruchomienie, bezpieczeństwo, testy
- [Specyfikacja API (OpenAPI)](docs/openapi.yaml)
- [Testy jakości modeli AI](docs/evaluation.md)
- [Regulamin hackathonu](docs/HACKATHON_RULES.md)

## 👥 Zespół

| Osoba | GitHub |
|---|---|---|
| Bartek Ślusarczyk | [@login]([https://github.com/login](https://github.com/rtekdev/)) |
| Maciek Michalczyk | [@login]([https://github.com/login](https://github.com/MaciejMi)) |
| Szymon Rak | [@login]([https://github.com/login](https://github.com/SzymekPy)) |

