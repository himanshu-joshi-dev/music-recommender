import { useEffect, useRef, useState } from "react";
import SearchBar from "./components/SearchBar";
import TrackCard from "./components/TrackCard";
import { searchTracks, getRecommendations } from "./services/api";

function formatTime(seconds) {
  if (!seconds || isNaN(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function App() {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [selectedTrack, setSelectedTrack] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Shared audio player state
  const audioRef = useRef(null);
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onLoadedMetadata = () => setDuration(audio.duration || 0);
    const onEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("ended", onEnded);
    };
  }, []);

  const handleTogglePlay = (track) => {
    const audio = audioRef.current;
    if (!audio || !track.preview_url) return;

    if (currentTrack?.track_name === track.track_name && isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    if (currentTrack?.track_name !== track.track_name) {
      audio.src = track.preview_url;
      setCurrentTrack(track);
      setCurrentTime(0);
      setDuration(0);
    }

    audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
  };

  const handleSeek = (e) => {
    const newTime = parseFloat(e.target.value);
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const handleQueryChange = async (value) => {
    setQuery(value);
    setError("");
    if (value.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    try {
      const data = await searchTracks(value);
      setSuggestions(data.results || []);
    } catch {
      setError("Could not reach the backend API. Make sure FastAPI is running.");
    }
  };

  const handleSelectTrack = async (trackName) => {
    setSelectedTrack(trackName);
    setQuery(trackName);
    setSuggestions([]);
    setLoading(true);
    setError("");

    try {
      const data = await getRecommendations(trackName, 6);
      setRecommendations(data.recommendations || []);
    } catch (err) {
      setError(err.message);
      setRecommendations([]);
    } finally {
      setLoading(false);
    }
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="min-h-screen bg-[#161215] text-[#f3ebe1] relative overflow-x-hidden pb-32">
      {/* Warm Lo-Fi ambient glows */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(245,185,113,0.12),transparent_55%)]" />
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(244,167,185,0.08),transparent_55%)]" />

      <div className="relative max-w-5xl mx-auto px-6 py-12">
        <header className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-200/80 mb-3">
            Audio Discovery
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-[#f7efe6]">
            Music Recommender
          </h1>
          <p className="text-[#a8958a] mt-2 max-w-xl text-sm leading-relaxed">
            Find similar songs powered by acoustic feature matching and cosine similarity, with instant audio previews.
          </p>
        </header>

        <SearchBar
          query={query}
          suggestions={suggestions}
          onQueryChange={handleQueryChange}
          onSelectTrack={handleSelectTrack}
        />

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-400/30 text-rose-200 text-sm">
            {error}
          </div>
        )}

        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="h-36 rounded-2xl bg-[#211b1e]/70 border border-[#342a2e] animate-pulse"
              />
            ))}
          </div>
        )}

        {!loading && recommendations.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-[#f3ebe1]">
                Because you picked{" "}
                <span className="text-amber-200">{selectedTrack}</span>
              </h2>
              <span className="text-xs text-[#8f7d74]">
                {recommendations.length} matches
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recommendations.map((track, idx) => (
                <TrackCard
                  key={`${track.track_name}-${idx}`}
                  track={track}
                  isPlaying={
                    isPlaying && currentTrack?.track_name === track.track_name
                  }
                  onTogglePlay={handleTogglePlay}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Hidden shared audio element */}
      <audio ref={audioRef} preload="none" />

      {/* Sticky Now Playing bottom bar with spinning vinyl + warm seek slider */}
      {currentTrack && (
        <div className="fixed bottom-0 inset-x-0 z-30 bg-[#1c1619]/95 backdrop-blur-xl border-t border-[#342a2e] px-6 py-3.5">
          <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center gap-4">
            {/* Spinning CD + Track info */}
            <div className="flex items-center gap-3 min-w-0 w-full sm:w-64 shrink-0">
              {currentTrack.artwork && (
                <div className="relative w-12 h-12 shrink-0 rounded-full overflow-hidden ring-2 ring-[#4a3b40] shadow">
                  <img
                    src={currentTrack.artwork}
                    alt={currentTrack.track_name}
                    className={`w-full h-full object-cover rounded-full sepia-[0.15] ${
                      isPlaying ? "animate-spin-disc" : ""
                    }`}
                  />
                  <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#161215] border border-[#6e5a55]" />
                </div>
              )}
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#f3ebe1] truncate">
                  {currentTrack.track_name}
                </p>
                <p className="text-xs text-[#a8958a] truncate">
                  {currentTrack.artists}
                </p>
              </div>
            </div>

            {/* Play/Pause SVG button + Seek slider */}
            <div className="flex items-center gap-4 flex-1 w-full">
              <button
                onClick={() => handleTogglePlay(currentTrack)}
                className="w-9 h-9 rounded-full bg-amber-200 hover:bg-amber-100 text-[#1c1619] flex items-center justify-center shrink-0 transition cursor-pointer shadow"
                aria-label={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? (
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <rect x="6" y="4" width="4" height="16" rx="1" />
                    <rect x="14" y="4" width="4" height="16" rx="1" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4 fill-current ml-0.5" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                )}
              </button>

              <div className="flex items-center gap-2.5 flex-1">
                <span className="text-[11px] tabular-nums text-[#a8958a] w-8 text-right">
                  {formatTime(currentTime)}
                </span>

                <input
                  type="range"
                  min={0}
                  max={duration || 30}
                  step={0.1}
                  value={currentTime}
                  onChange={handleSeek}
                  className="flex-1 h-1.5 rounded-full appearance-none cursor-pointer accent-amber-200"
                  style={{
                    background: `linear-gradient(to right, #fde68a ${progressPercent}%, #3a2f33 ${progressPercent}%)`,
                  }}
                />

                <span className="text-[11px] tabular-nums text-[#a8958a] w-8">
                  {formatTime(duration || 30)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}