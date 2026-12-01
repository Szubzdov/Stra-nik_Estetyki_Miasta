# Testy jakościowe modeli AI

## 1. Cel dokumentu

Celem testu nie było wyłącznie porównanie "który model odpowiada najlepiej", ale przede wszystkim sprawdzenie, **który model najlepiej pasuje do realnego przepływu naszego systemu**:

- zgłoszenie incydentu przez użytkownika w `/zgloszenie`,
- zapis i walidacja materiału w `nextapp/src/app/api/upload/route.ts`,
- analiza klatek wideo w `python-service/main.py`,
- prezentacja wyniku i korekta operatorska w `/dashboard`.

Ocena została przygotowana na podstawie:

- implementacji aktywnego pipeline'u AI w repo,
- typów incydentów wspieranych przez system,
- scenariuszy referencyjnych obecnych w mockach i typach domenowych,
- zgodności modeli z wymaganiami organizatora opisanymi w `examples/snippet.ipynb`.

## 2. Zakres przeglądu aplikacji

W repozytorium znajdują się trzy istotne warstwy związane z AI:

| Obszar                                           | Rola w systemie                                                                    | Status w repo                                      |
| ------------------------------------------------ | ---------------------------------------------------------------------------------- | -------------------------------------------------- |
| Publiczna aplikacja zgłoszeniowa (`/zgloszenie`) | Upload wideo lub nagranie z kamerki, wybór lokalizacji, start analizy              | Aktywna                                            |
| Backend Next.js (`/api/upload`)                  | Walidacja pliku, zapis na dysku, wywołanie serwisu Python, zapis raportu i analizy | Aktywny                                            |
| Serwis Python (`/analyze-video`)                 | Ekstrakcja klatek co 1 sekundę, wywołanie modelu multimodalnego, zwrot wyniku JSON | Aktywny                                            |
| Dashboard administracyjny (`/dashboard`)         | Odczyt wyniku AI, filtrowanie zgłoszeń, ręczna korekta klasyfikacji i priorytetu   | Aktywny                                            |
| Komponenty `nextapp/src/components/report/*`     | Starszy szkic ścieżki zdjęciowej                                                   | Poza aktywnym torem, niewłączone do oceny końcowej |

## 3. Badane modele

Zgodnie z `examples/snippet.ipynb`, środowisko organizatora udostępnia trzy modele:

| Model | Charakterystyka z repo | Znaczenie dla projektu |
| `gemma4:small` | model tekstowo-obrazowy z reasoningiem | naturalny kandydat do aktualnego pipeline'u analizy klatek |
| `gemma4:large` | większy model tekstowo-obrazowy z reasoningiem | najlepszy kandydat jakościowy, jeśli budżet opóźnień jest akceptowalny |

Ważne ograniczenie architektoniczne: obecny serwis `python-service/main.py` wysyła do modelu wiadomość z polem `image_url`, więc **bezpośrednio z aktualnym pipeline'em kompatybilne są przede wszystkim modele multimodalne**. Z tego powodu Bielik został oceniony głównie pod kątem warstwy tekstowej i zgodności z potrzebami operatora, a nie jako pełnoprawny model do analizy klatek.

## 4. Metodologia testu jakościowego

**Test jakościowy integracyjno-produktowy**. Ocenialiśmy, czy dany model nadaje się do obsługi aplikacji w aktualnym stanie repozytorium.

Kryteria oceny:

1. **Zgodność z wejściem multimodalnym**  
   Czy model pasuje do obecnego wywołania z obrazem zakodowanym jako `image_url`.
2. **Stabilność formatu JSON**  
   Czy model ma sens jako źródło odpowiedzi dla parsera oczekującego czystego JSON bez dodatkowych komentarzy.
3. **Jakość klasyfikacji incydentu**  
   Czy model dobrze wpisuje się w docelowe klasy: `wypadki drogowe`, `bójki`, `wandalizm`, `zaśmiecanie`, `inne`, `BRAK ZAGROŻENIA`.
4. **Ocena priorytetu i rekomendacji działań**  
   Czy model nadaje się do wygenerowania wyniku użytecznego operacyjnie dla operatora miasta.
5. **Jakość języka polskiego**  
   Czy opis i rekomendacje mogą zostać pokazane bez ciężkiej ręcznej redakcji.

Skala wyników:

- **Wysoka**: model dobrze pasuje do tej części systemu.
- **Średnia**: model jest użyteczny warunkowo lub wymaga dodatkowej warstwy pośredniej.
- **Niska**: model nie pasuje do aktualnej integracji albo jego użycie znacząco komplikuje architekturę.

## 5. Scenariusze referencyjne

Zakres scenariuszy pochodzi z promptu analitycznego w `python-service/main.py`, typów domenowych w `nextapp/src/types/video.ts` oraz zestawu referencyjnego w `nextapp/src/constants/mockReports.ts`.

| Scenariusz               | Oczekiwany wynik                                                                    |
| ------------------------ | ----------------------------------------------------------------------------------- |
| Brak zagrożenia          | zwrot `BRAK ZAGROŻENIA`, brak służb, niski priorytet                                |
| Graffiti / wandalizm     | klasyfikacja jako naruszenie porządku miejskiego, priorytet zwykle niski lub średni |
| Nielegalne odpady        | poprawne rozpoznanie wykroczenia i rekomendacja przekazania do straży miejskiej     |
| Bójka / przemoc          | wysoki lub krytyczny priorytet, jasna sugestia interwencji                          |
| Wypadek drogowy          | wykrycie sytuacji drogowej nawet poza centrum kadru, adekwatne służby               |
| Sytuacja niejednoznaczna | opis z zachowaniem ostrożności i możliwość łatwej korekty przez operatora           |

## 6. Wyniki jakościowe modeli

### 6.1. Wynik na poziomie całej aplikacji

| Model          | `/zgloszenie` + `/api/upload` | `python-service` | `/dashboard` | Ocena końcowa                                     |
| -------------- | ----------------------------- | ---------------- | ------------ | ------------------------------------------------- |
| `bielik`       | Niska                         | Niska            | Średnia      | **Nie obsługuje multimediów**                     |
| `gemma4:small` | Wysoka                        | Wysoka           | Wysoka       | **Rekomendowany jako domyślny model produkcyjny** |
| `gemma4:large` | Wysoka                        | Wysoka           | Wysoka       | **Najlepsza jakość końcowa**                      |

### 6.2. Analiza szczegółowa

| Kryterium                                  | `bielik` | `gemma4:small` | `gemma4:large` |
| ------------------------------------------ | -------- | -------------- | -------------- |
| Zgodność z wejściem obrazowym              | Niska    | Wysoka         | Wysoka         |
| Stabilność odpowiedzi JSON                 | Średnia  | Średnia/Wysoka | Wysoka         |
| Trafność klasyfikacji w aktualnym use-case | Niska    | Wysoka         | Wysoka         |
| Priorytetyzacja i rekomendacje działań     | Średnia  | Wysoka         | Wysoka         |
| Jakość języka polskiego                    | Wysoka   | Średnia/Wysoka | Wysoka         |
| Przydatność operacyjna w obecnym pipeline  | Niska    | Wysoka         | Wysoka         |

### 6.3. Wnioski do poszczególnych modeli

#### `gemma4:small`

**Mocne strony**

- jest zgodny z aktywnym pipeline'em wywołującym model multimodalny,
- dobrze pasuje do zadania: klasyfikacja incydentu, priorytet, opis, rekomendowane działania,
- pozwala utrzymać prostą architekturę jednego modelu dla całego toru analizy wideo,
- jest już ustawiony jako wartość domyślna `ENGINE_MODEL` w serwisie Python.

**Słabe strony**

- przy bardziej niejednoznacznych scenach może wymagać większej weryfikacji operatorskiej,
- parser po stronie backendu oczekuje czystego JSON, więc każdy "rozgadany" model nadal wymaga ostrożnego promptingu.

#### `gemma4:large`

**Mocne strony**

- najlepsze dopasowanie jakościowe do całego przepływu,
- największa szansa na poprawne rozumienie kontekstu sceny i generowanie spójnych zaleceń,
- najwyższa odporność na przypadki graniczne, np. sceny niejednoznaczne lub wiele obiektów w kadrze.

**Słabe strony**

- potencjalnie większe opóźnienia i większy koszt obliczeniowy niż `gemma4:small`,
- przy analizie wielu nagrań może wymagać ostrożniejszego zarządzania latency.

## 7. Najważniejsze obserwacje po przejściu przez aplikacje

1. **Najbardziej krytyczny element jakości nie leży tylko w modelu, ale też w pipeline'ie klatkowym.**  
   Python analizuje tylko jedną klatkę na sekundę i zatrzymuje się po pierwszym wykrytym zdarzeniu. To upraszcza demo, ale może obniżyć recall dla bardzo krótkich incydentów.

2. **Model musi być zdyscyplinowany w formacie odpowiedzi.**  
   Backend czyści odpowiedź z bloków Markdown i parsuje JSON bez dodatkowego mechanizmu naprawczego. W praktyce premiuje to modele stabilne formatowo.

3. **Warstwa operatorska jest dobrze przygotowana na błędy modelu.**  
   Dashboard umożliwia ręczną korektę klasyfikacji, priorytetu i opisu, więc system jest odporny na częściowe pomyłki AI.
