import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { MagnifyingGlass, X } from "@phosphor-icons/react";
import { usePlayer } from "../context/PlayerContext";
import { AuthWallProvider } from "../context/AuthWallContext";
import CatalogResults from "./landing/CatalogResults";
import { useCatalog } from "./landing/useCatalog";
import "./AppShortcuts.css";

export default function AppShortcuts() {
  const { currentTrack, togglePlay } = usePlayer();
  const { key } = useLocation();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  const handleKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.isComposing || event.altKey || event.shiftKey) return;
    if (event.ctrlKey || event.metaKey) {
      if (event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      const panel = dialog.current!;
      // An album opened from these results can itself be modal.
      panel.querySelector<HTMLDialogElement>("dialog[open]")?.requestClose();
      if (!panel.open) panel.showModal();
      setOpen(true);
      panel.querySelector("input")?.focus({ preventScroll: true });
      return;
    }

    if (event.key !== " " || !currentTrack) return;
    const target = event.target;
    if (
      target instanceof HTMLElement &&
      (target.isContentEditable ||
        target.closest(
          'button, a[href], summary, [role="button"], [role="link"], input, textarea, select, [role="textbox"], [role="combobox"], [role="slider"]',
        ))
    )
      return;

    event.preventDefault();
    event.stopPropagation();
    if (!event.repeat) togglePlay();
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handleKey(event);
    window.addEventListener("keydown", listener, true);
    return () => window.removeEventListener("keydown", listener, true);
  }, []);

  useEffect(() => {
    dialog.current?.close();
  }, [key]);

  return (
    <dialog
      ref={dialog}
      aria-label="Global search"
      className="global-search"
      onClose={async (event) => {
        const panel = event.currentTarget;
        // Leave results visible through the exit fade, even on a quick reopen.
        await Promise.allSettled(
          panel.getAnimations().map((animation) => animation.finished),
        );
        if (!panel.open) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") event.stopPropagation();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      {open && <SearchPanel close={() => dialog.current?.close()} />}
    </dialog>
  );
}

function SearchPanel({ close }: { close: () => void }) {
  const [query, setQuery] = useState("");
  const { search, request, result, loading, error } = useCatalog();
  const { currentTrack, isPlaying, playTrack, pauseTrack } = usePlayer();

  return (
    <div className="flex max-h-[78dvh] flex-col">
      <div className="flex items-center gap-3 border-b border-white/10 p-4">
        <MagnifyingGlass size={24} className="text-spotify-green" />
        <input
          autoFocus
          className="min-w-0 flex-1 font-semibold outline-none"
          aria-label="Search music and artists"
          placeholder="Search music and artists"
          value={query}
          onChange={(event) => {
            const value = event.target.value;
            setQuery(value);
            const term = value.trim();
            if (term !== query.trim())
              search(term ? { mode: "Global", query: term } : undefined, true);
          }}
        />
        <button
          className="cursor-pointer rounded-full p-2 hover:bg-white/10"
          aria-label="Close search"
          onClick={close}
        >
          <X size={20} />
        </button>
      </div>
      <div
        className="listen space-y-7 overflow-y-auto overscroll-contain p-4 sm:p-6"
        aria-live="polite"
      >
        {!request && (
          <p className="text-sm text-spotify-text-muted">
            Start typing to find tracks, artists, albums or playlists.
          </p>
        )}
        {loading && (
          <div
            className="listen-loading"
            role="status"
            aria-label="Searching"
          />
        )}
        {error && request && (
          <p role="alert" className="listen-note">
            {error}
            <button className="listen-btn" onClick={() => search(request)}>
              Try again
            </button>
          </p>
        )}
        {result && "catalog" in result && (
          // Keep guest sign-in prompts inside the active modal.
          <AuthWallProvider>
            <CatalogResults
              catalog={result.catalog}
              currentPlayingTrackId={isPlaying ? currentTrack?.id : undefined}
              onPlayTrack={(track) =>
                isPlaying && currentTrack?.id === track.id
                  ? pauseTrack()
                  : playTrack(track)
              }
            />
          </AuthWallProvider>
        )}
      </div>
    </div>
  );
}
