# Music Recommender

A full-stack, content-based music recommendation app with a warm Lo-Fi aesthetic, spinning vinyl/CD artwork, and instant 30-second audio previews powered by the public iTunes Search API.

## Features

- **Content-Based ML Engine:** Uses `pandas` and `scikit-learn` (`StandardScaler` + cosine similarity) to match tracks based on audio features (`danceability`, `energy`, `valence`, `tempo`, `acousticness`, and `instrumentalness`).
- **Live iTunes Enrichment:** Automatically fetches album artwork, 30-second audio previews, and Apple Music links without requiring an API key.
- **Lo-Fi Streaming UI:** Warm dark espresso & amber theme with quick-pick search chips, energy/BPM progress bars, and smooth loading skeletons.
- **Interactive Vinyl Player:** Clickable circular CD/vinyl records with center spindle holes that spin while playing, plus a sticky bottom "Now Playing" bar with a custom scrub slider and live timestamps.

## Tech Stack

- **Backend:** Python, FastAPI, Uvicorn, pandas, scikit-learn, httpx
- **Frontend:** React, Vite, Tailwind CSS
- **External API:** iTunes Search API

## Project Structure

```text
music-recommender/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app & CORS setup
│   │   ├── routes.py        # Search, recommend & iTunes endpoints
│   │   └── schemas.py       # Pydantic request models
│   ├── data/
│   │   └── tracks.csv       # Audio features dataset
│   ├── ml/
│   │   └── recommender.py   # StandardScaler & cosine similarity engine
│   └── requirements.txt
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── SearchBar.jsx
    │   │   └── TrackCard.jsx
    │   ├── services/
    │   │   └── api.js
    │   ├── App.jsx
    │   └── index.css
    ├── package.json
    └── vite.config.js
