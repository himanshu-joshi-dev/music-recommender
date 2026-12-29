import asyncio
import httpx
from fastapi import APIRouter, HTTPException, Query
from app.schemas import RecommendRequest
from ml.recommender import MusicRecommender

router = APIRouter(prefix="/api", tags=["Music Recommender"])

recommender = MusicRecommender("data/tracks.csv")
ITUNES_SEARCH_URL = "https://itunes.apple.com/search"


async def enrich_with_itunes(client: httpx.AsyncClient, track: dict) -> dict:
    """Attach artwork and 30-second preview URL from iTunes."""
    query = f"{track['track_name']} {track['artists']}"
    try:
        res = await client.get(
            ITUNES_SEARCH_URL,
            params={"term": query, "entity": "song", "limit": 1},
            timeout=5.0,
        )
        if res.status_code == 200:
            results = res.json().get("results", [])
            if results:
                item = results[0]
                artwork = item.get("artworkUrl100", "")
                # Upgrade thumbnail from 100x100 to 600x600 for sharp covers
                track["artwork"] = artwork.replace("100x100bb", "600x600bb")
                track["preview_url"] = item.get("previewUrl")
                track["itunes_url"] = item.get("trackViewUrl")
    except httpx.RequestError:
        pass

    track.setdefault("artwork", None)
    track.setdefault("preview_url", None)
    track.setdefault("itunes_url", None)
    return track


@router.get("/health")
def health_check():
    return {"status": "ok", "total_tracks": len(recommender.df)}


@router.get("/search")
def search_tracks(q: str = Query(..., min_length=1)):
    return {"results": recommender.search_songs(q)}


@router.post("/recommend")
async def get_recommendations(payload: RecommendRequest):
    recs = recommender.recommend(payload.track_name, payload.top_k)
    if not recs:
        raise HTTPException(status_code=404, detail="Track not found in dataset")

    async with httpx.AsyncClient() as client:
        enriched_recs = await asyncio.gather(
            *(enrich_with_itunes(client, track) for track in recs)
        )

    return {"track": payload.track_name, "recommendations": enriched_recs}