export default function TrackCard({ track, isPlaying, onTogglePlay }) {
  const matchPercent = Math.max(0, Math.min(100, track.similarity * 100));
  const energyPercent = Math.round(track.energy * 100);

  return (
    <div
      className={`group p-4 rounded-2xl border transition-all duration-200 flex flex-col gap-3.5 ${
        isPlaying
          ? "bg-[#2c2123]/90 border-amber-300/50 shadow-lg shadow-[#0d090b]/60"
          : "bg-[#211b1e]/75 border-[#342a2e] hover:bg-[#261f22] hover:border-[#4a3b40]"
      }`}
    >
      <div className="flex items-start gap-4">
        {/* Clickable Circular Vinyl / CD Disc */}
        <button
          onClick={() => track.preview_url && onTogglePlay(track)}
          disabled={!track.preview_url}
          aria-label={isPlaying ? "Pause preview" : "Play preview"}
          className={`relative w-16 h-16 shrink-0 rounded-full overflow-hidden bg-[#2e2528] shadow-lg ring-2 ring-[#4a3b40] transition ${
            track.preview_url
              ? "cursor-pointer hover:ring-amber-300/70 hover:scale-105"
              : "cursor-default"
          }`}
        >
          <div
            className={`w-full h-full rounded-full ${
              isPlaying ? "animate-spin-disc" : ""
            }`}
          >
            {track.artwork ? (
              <img
                src={track.artwork}
                alt={track.track_name}
                className="w-full h-full object-cover rounded-full sepia-[0.15]"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[#8f7d74] text-xs">
                ♪
              </div>
            )}
          </div>

          {/* Warm dark center spindle hole */}
          <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#161215] border-2 border-[#6e5a55] shadow-inner" />
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-[#f3ebe1] leading-tight truncate">
              {track.track_name}
            </h3>
            <span className="shrink-0 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-300/15 text-amber-200">
              {matchPercent.toFixed(1)}%
            </span>
          </div>
          <p className="text-sm text-[#a8958a] mt-0.5 truncate">{track.artists}</p>
          <span className="inline-block text-[11px] text-[#c7b6aa] bg-[#2e2528] px-2 py-0.5 rounded-md mt-2">
            {track.genre}
          </span>
        </div>
      </div>

      {/* Energy bar */}
      <div className="space-y-1.5 pt-2 border-t border-[#342a2e]">
        <div className="flex justify-between text-[11px] text-[#a8958a]">
          <span>Energy</span>
          <span>
            {energyPercent}% • {Math.round(track.tempo)} BPM
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-[#342a2e] overflow-hidden">
          <div
            className="h-full rounded-full bg-linear-to-r from-rose-300 via-orange-300 to-amber-200 transition-all duration-500"
            style={{ width: `${energyPercent}%` }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between text-xs pt-1">
        {track.preview_url ? (
          <button
            onClick={() => onTogglePlay(track)}
            className={`font-medium transition cursor-pointer ${
              isPlaying
                ? "text-amber-200"
                : "text-[#c7b6aa] hover:text-amber-200"
            }`}
          >
            {isPlaying ? "Pause Preview" : "Play 30s Preview"}
          </button>
        ) : (
          <span className="text-[#7a6962]">No preview available</span>
        )}

        {track.itunes_url && (
          <a
            href={track.itunes_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-amber-200/90 hover:text-amber-100 transition"
          >
            Apple Music ↗
          </a>
        )}
      </div>
    </div>
  );
}