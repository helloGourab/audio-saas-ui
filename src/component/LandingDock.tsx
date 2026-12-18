import { Pause, Play, SpeakerHigh, SpeakerSlash, X } from "@phosphor-icons/react";
import { usePlayer } from "../context/PlayerContext";
import "./LandingDock.css";

function timestamp(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

function fill(value: number) {
  return { backgroundSize: `${value * 100}% 4px, 100% 4px` };
}

export default function LandingDock() {
  const {
    currentTrack: track, currentTime, duration, isPlaying, togglePlay, seek,
    isMuted, setIsMuted, volume, setVolume, clearTrack,
  } = usePlayer();
  const silent = isMuted || volume === 0;
  const length = Number.isFinite(duration) ? duration : 0;
  const elapsed = Math.min(currentTime, length);

  return (
    <section aria-label="Music player" className="landing-dock">
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-4">
        <div className="dock-record" aria-hidden="true">
          {track?.coverArtUrl && (
            <img
              key={track.coverArtUrl}
              src={track.coverArtUrl}
              alt=""
              className="size-full rounded-lg object-cover outline-1 -outline-offset-1 outline-white/10"
              onError={event => { event.currentTarget.hidden = true; }}
            />
          )}
        </div>
        <div aria-live="polite" className="min-w-0 text-xs font-semibold sm:text-sm">
          {track ? (
            <>
              <p className="truncate font-bold" title={track.title}>{track.title}</p>
              {track.artistName && (
                <p className="mt-0.5 truncate text-xs text-spotify-text-muted" title={track.artistName}>
                  {track.artistName}
                </p>
              )}
            </>
          ) : (
            <p className="text-balance text-spotify-text-highlight">Choose a track to play</p>
          )}
        </div>
      </div>

      {track && (
        <div className="dock-transport">
          <button
            className="size-10 bg-white text-black hover:bg-spotify-green"
            aria-label={isPlaying ? "Pause" : "Play"}
            onClick={togglePlay}
          >
            {isPlaying ? <Pause size={18} weight="fill" /> : <Play size={18} weight="fill" className="translate-x-px" />}
          </button>
          <div className="flex w-full min-w-0 items-center gap-2 text-[11px] font-semibold text-spotify-text-highlight tabular-nums">
            <span>{timestamp(elapsed)}</span>
            <input
              type="range"
              aria-label="Seek"
              aria-valuetext={`${timestamp(elapsed)} of ${timestamp(length)}`}
              max={length}
              step={0.01}
              value={elapsed}
              disabled={!length}
              onChange={event => seek(event.currentTarget.valueAsNumber)}
              onKeyDown={event => {
                const direction = ["ArrowLeft", "ArrowDown"].includes(event.key) ? -1
                  : ["ArrowRight", "ArrowUp"].includes(event.key) ? 1 : 0;
                if (direction) {
                  event.preventDefault();
                  seek(Math.max(0, Math.min(length, elapsed + 5 * direction)));
                }
              }}
              className="min-w-0 flex-1"
              style={fill(length ? elapsed / length : 0)}
            />
            <span>{timestamp(length)}</span>
          </div>
        </div>
      )}

      <div className="dock-volume">
        <button
          className="size-9 hover:bg-white/10"
          aria-label={silent ? "Unmute" : "Mute"}
          onClick={() => {
            if (!volume) setVolume(0.7);
            setIsMuted(!silent);
          }}
        >
          {silent ? <SpeakerSlash size={20} /> : <SpeakerHigh size={20} />}
        </button>
        <input
          type="range"
          aria-label="Volume"
          aria-valuetext={`${Math.round(isMuted ? 0 : volume * 100)}%`}
          className="w-14 sm:w-24"
          max={1}
          step={0.01}
          value={isMuted ? 0 : volume}
          style={fill(isMuted ? 0 : volume)}
          onChange={event => {
            setVolume(event.currentTarget.valueAsNumber);
            setIsMuted(false);
          }}
        />
        {track && (
          <button className="ms-1 size-9 hover:bg-white/10 sm:ms-4" aria-label="Dismiss player" onClick={clearTrack}>
            <X size={17} weight="bold" />
          </button>
        )}
      </div>
    </section>
  );
}
