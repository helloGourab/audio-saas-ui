import React from "react";
import { usePlayer } from "../context/PlayerContext";
import {
  Play,
  Pause,
  Shuffle,
  Repeat,
  SkipBack,
  SkipForward,
  SpeakerHigh,
  SpeakerSlash,
  X,
  MusicNotes
} from "@phosphor-icons/react";

import LandingDock from "./LandingDock";

export default function AudioPlayer({ landing = false }: { landing?: boolean }) {
  return landing ? <LandingDock /> : <DefaultPlayer />;
}

function DefaultPlayer() {
  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    togglePlay,
    seek,
    setVolume,
    setIsMuted,
    clearTrack
  } = usePlayer();

  const formatTime = (time: number) => {
    if (isNaN(time) || time < 0) return "0:00";
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    seek(Number(e.target.value));
  };

  // 1. Sleek Empty State when no track has been loaded yet
  if (!currentTrack) {
    return (
      <div className="fixed bottom-0 left-0 right-0 h-24 bg-spotify-surface border-t border-spotify-border z-50 px-6 py-4 flex items-center justify-between shadow-spotify-heavy select-none font-spotify-ui">
        {/* Track Info (Empty) */}
        <div className="flex items-center gap-3.5 w-1/3 min-w-[200px]">
          <div className="w-14 h-14 bg-spotify-mid-dark rounded border border-spotify-border/40 overflow-hidden flex-shrink-0 flex items-center justify-center shadow-spotify-medium">
            <MusicNotes size={22} className="text-spotify-text-muted" />
          </div>
          <div className="min-w-0">
            <h4 className="font-extrabold text-spotify-text-muted text-sm truncate">
              Not Playing
            </h4>
            <p className="text-[11px] text-spotify-text-muted mt-0.5 font-semibold">
              Select a track to start listening
            </p>
          </div>
        </div>

        {/* Playback Controls (Disabled) */}
        <div className="flex flex-col items-center gap-2 flex-1 max-w-xl px-4">
          <div className="flex items-center gap-5">
            <button className="text-spotify-text-muted opacity-30 cursor-default" disabled>
              <Shuffle size={16} />
            </button>
            <button className="text-spotify-text-muted opacity-30 cursor-default" disabled>
              <SkipBack size={18} weight="fill" />
            </button>
            <button
              disabled
              className="w-8 h-8 rounded-full bg-spotify-border text-spotify-text-muted opacity-30 flex items-center justify-center shadow-spotify-medium cursor-default"
            >
              <Play size={16} weight="fill" className="translate-x-0.5" />
            </button>
            <button className="text-spotify-text-muted opacity-30 cursor-default" disabled>
              <SkipForward size={18} weight="fill" />
            </button>
            <button className="text-spotify-text-muted opacity-30 cursor-default" disabled>
              <Repeat size={16} />
            </button>
          </div>

          <div className="flex items-center gap-2.5 w-full text-[11px] text-spotify-text-muted font-bold tracking-wider font-mono opacity-30">
            <span>0:00</span>
            <div className="flex-1 h-1 bg-spotify-mid-dark rounded-full" />
            <span>0:00</span>
          </div>
        </div>

        {/* Volume Controls (Fully functional) */}
        <div className="flex items-center justify-end gap-3.5 w-1/3 min-w-[200px]">
          <div className="flex items-center gap-2 group max-w-[120px] flex-1">
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="text-spotify-text-muted hover:text-white transition-colors duration-250 cursor-pointer"
            >
              {isMuted || volume === 0 ? (
                <SpeakerSlash size={18} weight="bold" />
              ) : (
                <SpeakerHigh size={18} weight="bold" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={isMuted ? 0 : volume}
              onChange={(e) => {
                setVolume(Number(e.target.value));
                setIsMuted(false);
              }}
              className="w-full accent-spotify-green h-1 bg-spotify-mid-dark rounded-full appearance-none cursor-pointer"
              style={{
                background: `linear-gradient(to right, #1ed760 0%, #1ed760 ${
                  isMuted ? 0 : volume * 100
                }%, #282828 ${isMuted ? 0 : volume * 100}%, #282828 100%)`
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  // 2. Active Playing State
  const coverArtPlaceholder = `https://picsum.photos/seed/${currentTrack.id}/120/120`;

  return (
    <div className="fixed bottom-0 left-0 right-0 h-24 bg-spotify-surface border-t border-spotify-border z-50 px-6 py-4 flex items-center justify-between shadow-spotify-heavy select-none font-spotify-ui">
      {/* 1. Track Info Section (Left) */}
      <div className="flex items-center gap-3.5 w-1/3 min-w-[200px]">
        <div className="w-14 h-14 bg-spotify-mid-dark rounded border border-spotify-border/40 overflow-hidden flex-shrink-0 flex items-center justify-center shadow-spotify-medium">
          <img
            src={coverArtPlaceholder}
            alt={currentTrack.title}
            className="w-full h-full object-cover animate-fade-in"
            onError={(e) => {
              (e.target as HTMLElement).style.display = "none";
            }}
          />
        </div>
        <div className="min-w-0">
          <h4 className="font-extrabold text-white text-sm truncate hover:underline cursor-pointer">
            {currentTrack.title}
          </h4>
          <p className="text-xs text-spotify-text-muted truncate hover:underline hover:text-white cursor-pointer mt-0.5 font-medium">
            {currentTrack.artistName || "Unknown Artist"}
          </p>
        </div>
      </div>

      {/* 2. Core Player Controls Section (Center) */}
      <div className="flex flex-col items-center gap-2 flex-1 max-w-xl px-4">
        {/* Buttons Row */}
        <div className="flex items-center gap-5">
          <button className="text-spotify-text-muted hover:text-white transition duration-200 cursor-pointer disabled:opacity-40" disabled>
            <Shuffle size={16} />
          </button>
          <button className="text-spotify-text-muted hover:text-white transition duration-200 cursor-pointer disabled:opacity-40" disabled>
            <SkipBack size={18} weight="fill" />
          </button>
          <button
            onClick={togglePlay}
            aria-label={isPlaying ? "Pause" : "Play"}
            className="w-8 h-8 rounded-full bg-white hover:scale-105 active:scale-95 text-black flex items-center justify-center transition-all duration-200 cursor-pointer shadow-spotify-medium"
          >
            {isPlaying ? (
              <Pause size={16} weight="fill" />
            ) : (
              <Play size={16} weight="fill" className="translate-x-0.5" />
            )}
          </button>
          <button className="text-spotify-text-muted hover:text-white transition duration-200 cursor-pointer disabled:opacity-40" disabled>
            <SkipForward size={18} weight="fill" />
          </button>
          <button className="text-spotify-text-muted hover:text-white transition duration-200 cursor-pointer disabled:opacity-40" disabled>
            <Repeat size={16} />
          </button>
        </div>

        {/* Playback Progress Timeline Slider */}
        <div className="flex items-center gap-2.5 w-full text-[11px] text-spotify-text-muted font-bold tracking-wider font-mono">
          <span>{formatTime(currentTime)}</span>
          <div className="relative flex-1 group flex items-center h-4">
            <input
              type="range"
              min={0}
              max={duration || 100}
              value={currentTime}
              onChange={handleSeek}
              className="w-full accent-spotify-green h-1 bg-spotify-mid-dark rounded-full appearance-none cursor-pointer group-hover:h-1.5 transition-all duration-150"
              style={{
                background: `linear-gradient(to right, #1ed760 0%, #1ed760 ${
                  duration ? (currentTime / duration) * 100 : 0
                }%, #282828 ${duration ? (currentTime / duration) * 100 : 0}%, #282828 100%)`
              }}
            />
          </div>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* 3. Utility Control Volume & Dismiss (Right) */}
      <div className="flex items-center justify-end gap-3.5 w-1/3 min-w-[200px]">
        {/* Volume Controls */}
        <div className="flex items-center gap-2 group max-w-[120px] flex-1">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="text-spotify-text-muted hover:text-white transition-colors duration-250 cursor-pointer"
          >
            {isMuted || volume === 0 ? (
              <SpeakerSlash size={18} weight="bold" />
            ) : (
              <SpeakerHigh size={18} weight="bold" />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              setVolume(Number(e.target.value));
              setIsMuted(false);
            }}
            className="w-full accent-spotify-green h-1 bg-spotify-mid-dark rounded-full appearance-none cursor-pointer"
            style={{
              background: `linear-gradient(to right, #1ed760 0%, #1ed760 ${
                isMuted ? 0 : volume * 100
              }%, #282828 ${isMuted ? 0 : volume * 100}%, #282828 100%)`
            }}
          />
        </div>

        {/* Divider */}
        <div className="h-6 w-px bg-spotify-border/60" />

        {/* Dismiss Trigger */}
        <button
          onClick={clearTrack}
          title="Dismiss Player"
          className="w-8 h-8 rounded-full bg-spotify-mid-dark hover:bg-spotify-surface-hover text-spotify-text-muted hover:text-white flex items-center justify-center transition-all duration-200 cursor-pointer active:scale-95"
        >
          <X size={16} weight="bold" />
        </button>
      </div>
    </div>
  );
}
