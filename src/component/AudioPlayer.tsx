import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Link, useLocation } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import {
  CaretUp,
  Heart,
  Pause,
  Play,
  SpeakerHigh,
  SpeakerSlash,
  X,
} from "@phosphor-icons/react";
import { usePlayer } from "../context/PlayerContext";
import { useTrackLike } from "../hooks/useTrackLike";
import type { Track } from "../types/track";
import AddToPlaylistDropdown from "./track/AddToPlaylistDropdown";
import "./AudioPlayer.css";

function LikeButton({ track }: { track: Track }) {
  const { isLiked, likeCount, saving, toggle, error } = useTrackLike(track);
  const reduced = useReducedMotion();
  return (
    <div className="dock-like">
      <button
        onClick={toggle}
        disabled={saving}
        aria-pressed={isLiked}
        aria-label={`${isLiked ? "Unlike" : "Like"} ${track.title}, ${likeCount} likes`}
      >
        <motion.span
          initial={false}
          animate={{ scale: isLiked && !reduced ? [1, 1.25, 1] : 1 }}
          transition={{ duration: 0.24 }}
        >
          <Heart weight={isLiked ? "fill" : "regular"} size={22} />
        </motion.span>
        <span>
          {likeCount.toLocaleString()}{" "}
          <span className="like-unit">
            {likeCount === 1 ? "like" : "likes"}
          </span>
        </span>
      </button>
      {error && (
        <span className="dock-error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

function Cover({
  url,
  ambient = false,
}: {
  url: string | null;
  ambient?: boolean;
}) {
  const [broken, setBroken] = useState("");
  const reduced = useReducedMotion();
  return (
    <AnimatePresence initial={false}>
      {url && url !== broken && (
        <motion.img
          key={url}
          src={url}
          alt=""
          onError={() => setBroken(url)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : ambient ? 0.55 : 0.28 }}
        />
      )}
    </AnimatePresence>
  );
}
function timestamp(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

function fill(value: number) {
  return { backgroundSize: `${value * 100}% 4px, 100% 4px` };
}

export default function AudioPlayer() {
  const {
    currentTrack: track,
    currentTime,
    duration,
    isPlaying,
    togglePlay,
    seek,
    isMuted,
    setIsMuted,
    volume,
    setVolume,
    clearTrack,
  } = usePlayer();
  const silent = isMuted || volume === 0;
  const length = Number.isFinite(duration) ? duration : 0;
  const elapsed = Math.min(currentTime, length);

  const playbackIcon = isPlaying ? (
    <Pause size={18} weight="fill" />
  ) : (
    <Play size={18} weight="fill" className="translate-x-px" />
  );
  const playbackLabel = isPlaying ? "Pause" : "Play";

  const { key } = useLocation();
  const { user } = useAuth0();
  const [openAt, setOpenAt] = useState<string>();
  if (openAt !== undefined && openAt !== key) setOpenAt(undefined);
  const expanded = !!track && openAt === key;
  const player = useRef<HTMLElement>(null);
  const chevron = useRef<HTMLButtonElement>(null);
  const reduced = useReducedMotion();
  const transition = {
    duration: reduced ? 0 : expanded ? 0.3 : 0.24,
    ease: "easeOut" as const,
  };
  function expand() {
    setOpenAt(key);
    chevron.current?.focus({ preventScroll: true });
  }

  function collapse() {
    setOpenAt(undefined);
    chevron.current?.focus({ preventScroll: true });
  }

  useLayoutEffect(() => {
    const element = player.current!;
    const observer = new ResizeObserver(() => {
      document.documentElement.style.setProperty(
        "--player-height",
        element.offsetHeight + "px",
      );
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty("--player-height");
    };
  }, []);

  useEffect(() => {
    if (!expanded) return;
    function escape(event: KeyboardEvent) {
      if (
        event.key === "Escape" &&
        !event.defaultPrevented &&
        !document.querySelector("dialog[open]")
      )
        collapse();
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [expanded]);

  const origin = track?.playlist?.name || track?.albumTitle;
  return (
    <motion.section
      layout={!reduced}
      ref={player}
      transition={transition}
      aria-label="Music player"
      className="audio-player"
      data-expanded={expanded}
      data-idle={!track}
    >
      {track && (
        <div className="dock-light">
          <Cover url={track.coverArtUrl} ambient />
        </div>
      )}
      <motion.div
        layout={!reduced}
        transition={transition}
        className="dock-record"
        drag={expanded ? "y" : false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={reduced ? 0 : { top: 0, bottom: 0.55 }}
        dragMomentum={false}
        onDragEnd={(_, info) => {
          if (
            info.offset.y > 55 ||
            (info.offset.y > 15 && info.velocity.y > 400)
          )
            collapse();
        }}
      >
        {track && <Cover url={track.coverArtUrl} />}
        {track && !expanded && (
          <button aria-label="Expand artwork" onClick={expand} />
        )}
      </motion.div>
      <motion.div
        layout={reduced ? false : "position"}
        transition={transition}
        className="dock-details"
        aria-live="polite"
      >
        {!track ? (
          "Choose a track to play"
        ) : expanded ? (
          <>
            <strong title={track.title}>{track.title}</strong>
            {track.artistName && (
              <Link to={"/artist/" + encodeURIComponent(track.artistName)}>
                {track.artistName}
              </Link>
            )}
            {origin && (
              <p title={origin}>
                From the {track.playlist ? "playlist" : "album"} · {origin}
              </p>
            )}
          </>
        ) : (
          <button title={track.title} onClick={expand}>
            <strong>{track.title}</strong>
            <span>{track.artistName}</span>
          </button>
        )}
      </motion.div>
      {track && (
        <>
          <button
            ref={chevron}
            className="dock-chevron"
            aria-label={expanded ? "Collapse player" : "Expand player"}
            aria-expanded={expanded}
            onClick={expanded ? collapse : expand}
          >
            <CaretUp size={18} weight="bold" />
          </button>
          <button
            className="dock-dismiss"
            aria-label="Dismiss player"
            onClick={() => {
              setOpenAt(undefined);
              clearTrack();
            }}
          >
            <X size={17} weight="bold" />
          </button>
          <div className="dock-actions">
            <LikeButton key={track.id} track={track} />
            {expanded && (
              <AddToPlaylistDropdown
                key={JSON.stringify([track.id, user?.sub])}
                player
                trackId={track.id}
              />
            )}
          </div>
          <motion.button
            layout={reduced ? false : "position"}
            transition={transition}
            className="dock-play"
            aria-label={playbackLabel}
            onClick={togglePlay}
          >
            {playbackIcon}
          </motion.button>
          <div className="dock-transport flex min-w-0 items-center gap-2 text-[11px] font-semibold text-spotify-text-highlight tabular-nums">
            <span>{timestamp(elapsed)}</span>
            <input
              type="range"
              aria-label="Seek"
              aria-valuetext={`${timestamp(elapsed)} of ${timestamp(length)}`}
              max={length}
              step={0.01}
              value={elapsed}
              disabled={!length}
              onChange={(event) => seek(event.currentTarget.valueAsNumber)}
              onKeyDown={(event) => {
                const direction = ["ArrowLeft", "ArrowDown"].includes(event.key)
                  ? -1
                  : ["ArrowRight", "ArrowUp"].includes(event.key)
                    ? 1
                    : 0;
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
        </>
      )}
      <div className="dock-volume">
        <button
          data-silent={silent}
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
          onChange={(event) => {
            setVolume(event.currentTarget.valueAsNumber);
            setIsMuted(false);
          }}
        />
      </div>
    </motion.section>
  );
}
