const API_BASE = "http://127.0.0.1:8000/api";

export async function searchTracks(query) {
  const res = await fetch(`${API_BASE}/search?q=${encodeURIComponent(query)}`);
  if (!res.ok) throw new Error("Failed to search tracks");
  return res.json();
}

export async function getRecommendations(trackName, topK = 6) {
  const res = await fetch(`${API_BASE}/recommend`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ track_name: trackName, top_k: topK }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to fetch recommendations");
  }
  return res.json();
}