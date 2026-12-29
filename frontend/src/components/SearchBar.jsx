const QUICK_PICKS = ["Blinding Lights", "Levitating", "Heat Waves", "Numb", "Fix You"];

export default function SearchBar({
  query,
  suggestions,
  onQueryChange,
  onSelectTrack,
}) {
  return (
    <div className="mb-10">
      <div className="relative">
        <svg
          className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#a8958a] pointer-events-none"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m21 21-4.35-4.35m0 0A7.5 7.5 0 1 0 6.05 6.05a7.5 7.5 0 0 0 10.6 10.6Z"
          />
        </svg>

        <input
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search a song or artist (e.g., The Weeknd, Dua Lipa)..."
          className="w-full pl-12 pr-10 py-4 rounded-2xl bg-[#221c1f]/80 backdrop-blur border border-[#3a2f33] text-[#f3ebe1] placeholder-[#8f7d74] shadow-lg focus:outline-none focus:border-amber-300/60 focus:ring-2 focus:ring-amber-300/15 transition"
        />

        {query && (
          <button
            onClick={() => onQueryChange("")}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8f7d74] hover:text-[#f3ebe1] text-sm transition cursor-pointer"
            aria-label="Clear search"
          >
            ✕
          </button>
        )}

        {suggestions.length > 0 && (
          <ul className="absolute z-20 w-full mt-2 bg-[#221c1f]/95 backdrop-blur-xl border border-[#3a2f33] rounded-2xl shadow-2xl max-h-72 overflow-y-auto divide-y divide-[#31282c]">
            {suggestions.map((song, idx) => (
              <li
                key={`${song.track_name}-${idx}`}
                onClick={() => onSelectTrack(song.track_name)}
                className="p-3.5 hover:bg-amber-300/10 cursor-pointer flex items-center justify-between transition"
              >
                <div>
                  <p className="font-medium text-[#f3ebe1]">{song.track_name}</p>
                  <p className="text-xs text-[#a8958a]">{song.artists}</p>
                </div>
                <span className="text-xs px-2.5 py-1 rounded-full bg-[#31282c] text-[#d6c7bc]">
                  {song.genre}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 mt-4">
        <span className="text-xs text-[#8f7d74] mr-1">Try:</span>
        {QUICK_PICKS.map((pick) => (
          <button
            key={pick}
            onClick={() => onSelectTrack(pick)}
            className="text-xs px-3 py-1.5 rounded-full bg-[#221c1f] hover:bg-amber-300/15 border border-[#3a2f33] hover:border-amber-300/40 text-[#d6c7bc] hover:text-amber-200 transition cursor-pointer"
          >
            {pick}
          </button>
        ))}
      </div>
    </div>
  );
}