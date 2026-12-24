import DiscoveryFeed from "./landing/DiscoveryFeed";
import { useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  Globe,
  Playlist,
  MagnifyingGlass,
  MicrophoneStage,
  X,
} from "@phosphor-icons/react";
import PublicHeader from "./PublicHeader";
import Vinyl from "./landing/Vinyl";
import ArtistProfileView from "./dashboard/ArtistProfileView";
import CatalogResults, { PlaylistGrid } from "./landing/CatalogResults";
import { useCatalog, type Mode } from "./landing/useCatalog";
import { usePlayer } from "../context/PlayerContext";
import type { Track } from "../types/track";
import "./landing/landing.css";

const modes = [
  { label: "Global", icon: Globe, hint: "Search music and artists" },
  { label: "Artists", icon: MicrophoneStage, hint: "Exact artist handle" },
  { label: "Playlists", icon: Playlist, hint: "Search playlists" },
] as const;

function SearchTabs({
  mode,
  change,
}: {
  mode: Mode;
  change: (value: Mode, focusInput: boolean) => void;
}) {
  const pill = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const marker = pill.current!;
    const selected = marker.parentElement!.querySelector<HTMLButtonElement>(
      '[aria-selected="true"]',
    )!;
    function position(snap: boolean) {
      if (snap) marker.style.transition = "none";
      marker.style.transform = "translateX(" + selected.offsetLeft + "px)";
      marker.style.width = selected.offsetWidth + "px";
      if (snap) {
        void marker.offsetWidth;
        marker.style.transition = "";
      }
    }
    position(!marker.style.width);
    const observer = new ResizeObserver(() => {
      if (
        marker.style.width !== selected.offsetWidth + "px" ||
        marker.style.transform !== "translateX(" + selected.offsetLeft + "px)"
      )
        position(true);
    });
    observer.observe(marker.parentElement!);
    return () => observer.disconnect();
  }, [mode]);
  return (
    <div className="t-tabs" role="tablist" aria-label="Search category">
      <span ref={pill} className="t-tabs-pill" aria-hidden />
      {modes.map(({ label, icon: Icon }, index) => (
        <button
          key={label}
          role="tab"
          id={label}
          aria-selected={mode === label}
          aria-controls="catalog"
          tabIndex={mode === label ? 0 : -1}
          className="t-tab"
          onClick={() => change(label, true)}
          onKeyDown={(e) => {
            const next = (
              {
                Home: 0,
                End: 2,
                ArrowRight: (index + 1) % 3,
                ArrowLeft: (index + 2) % 3,
              } as Record<string, number>
            )[e.key];
            if (typeof next !== "number") return;
            e.preventDefault();
            change(modes[next].label, false);
            e.currentTarget.parentElement
              ?.querySelectorAll("button")
              .item(next)
              .focus();
          }}
        >
          <Icon aria-hidden size={18} weight="bold" />
          {label}
        </button>
      ))}
    </div>
  );
}

export default function Explore() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(!!state?.openSearch);
  const [mode, setMode] = useState<Mode>("Global");
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    if (!state?.openSearch) return;
    window.scrollTo(0, 0);
    input.current?.focus({ preventScroll: true });
    navigate("/", { replace: true, state: null });
  }, [state, navigate]);

  const { request, result, search, error, loading } = useCatalog();
  const { currentTrack, isPlaying, playTrack, pauseTrack } = usePlayer();
  const reduced = useReducedMotion();
  const playback = {
    currentPlayingTrackId: isPlaying ? currentTrack?.id : undefined,
    onPlayTrack: (track: Track) =>
      isPlaying && currentTrack?.id === track.id
        ? pauseTrack()
        : playTrack(track),
  };
  const hint = modes.find((m) => m.label === mode)!.hint;
  function openSearch(next: Mode, focusInput: boolean) {
    // Focus fires onFocus synchronously. Apply the chosen tab last.
    if (focusInput) input.current?.focus();
    if (!open || next !== mode) {
      setOpen(true);
      setMode(next);
      setQuery("");
      search(next === "Playlists" ? { mode: next, query: "" } : undefined);
    }
  }

  function closeSearch() {
    setOpen(false);
    setQuery("");
    search();
    if (matchMedia("(width < 48rem)").matches) {
      setMode("Global");
      document.querySelector<HTMLButtonElement>(".mobile-search")?.focus();
      input.current?.blur();
      window.scrollTo(0, 0);
    } else {
      document.getElementById(mode)?.focus();
    }
  }

  function edit(value: string) {
    setQuery(value);
    const term = value.trim();
    if (term === query.trim()) return;
    if (term) search({ mode, query: term }, true);
    else search(mode === "Playlists" ? { mode, query: "" } : undefined);
  }

  const compact = open || !!state?.openSearch;
  const hero = (
    <div className="landing" data-compact={compact}>
      <PublicHeader />
      <div className="sleeve">
        <main>
          <div className="record">
            <Vinyl />
          </div>
          <div
            className="search-head"
            onKeyDown={(e) => {
              if (open && e.key === "Escape" && !e.nativeEvent.isComposing)
                closeSearch();
            }}
          >
            <div className="headline">
              <h1>
                What do you
                <br />
                want to <span className="text-spotify-green">hear?</span>
              </h1>
            </div>
            <div className="search-controls">
              {open && <h1 className="search-title">Search</h1>}
              <SearchTabs mode={mode} change={openSearch} />
              {open && (
                <button
                  type="button"
                  className="close-search"
                  aria-label="Close search"
                  onClick={closeSearch}
                >
                  Close
                </button>
              )}
            </div>
            <div id="catalog" role="tabpanel" aria-labelledby={mode}>
              <form
                onClick={(event) => {
                  if (
                    matchMedia("(width < 48rem)").matches &&
                    !(event.target as Element).closest("button")
                  )
                    input.current?.focus();
                }}
                role="search"
                onSubmit={(e) => e.preventDefault()}
              >
                <MagnifyingGlass aria-hidden size={26} />
                <input
                  ref={input}
                  aria-label={hint}
                  placeholder={hint}
                  value={query}
                  onFocus={() => {
                    if (open) return;
                    const mobile = matchMedia("(width < 48rem)").matches;
                    openSearch(mobile ? "Global" : mode, false);
                  }}
                  onChange={(e) => edit(e.target.value)}
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                      edit("");
                      input.current?.focus();
                    }}
                  >
                    <X size={19} />
                  </button>
                )}
              </form>
              <div className="catalog-results listen" aria-live="polite">
                {open && !request && (
                  <p className="listen-note">
                    {mode === "Artists"
                      ? "Enter an exact artist handle to see their profile."
                      : "Start typing to find tracks, artists, albums or playlists."}
                  </p>
                )}
                {result && "artistMissing" in result && (
                  <p className="listen-note">
                    Artist not found. Check the exact handle.
                  </p>
                )}
                {loading && !result && (
                  <div
                    className="listen-loading"
                    role="status"
                    aria-label="Searching"
                  />
                )}
                {result && request && (
                  <motion.div
                    initial={reduced ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18 }}
                    className="space-y-7"
                  >
                    {"catalog" in result && (
                      <CatalogResults catalog={result.catalog} {...playback} />
                    )}
                    {"profile" in result && (
                      <ArtistProfileView
                        landing
                        key={result.profile.id}
                        profile={result.profile}
                        {...playback}
                      />
                    )}
                    {"data" in result &&
                      (result.data.length ? (
                        <>
                          <PlaylistGrid items={result.data} />
                          {result.hasMore && !error && (
                            <button
                              disabled={loading}
                              className="more"
                              onClick={() =>
                                search({
                                  ...request,
                                  cursor: result.nextCursor,
                                })
                              }
                            >
                              {loading ? "Loading…" : "Load more playlists"}
                            </button>
                          )}
                        </>
                      ) : (
                        <p className="listen-note">
                          {request.query
                            ? "No matching playlists. Try a shorter name."
                            : "No public playlists to explore yet."}
                        </p>
                      ))}
                  </motion.div>
                )}
                {error && request && (
                  <p role="alert" className="listen-note">
                    {error}{" "}
                    <button
                      className="more"
                      onClick={() => search({ ...request })}
                    >
                      Try again
                    </button>
                  </p>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );

  return (
    <>
      {hero}
      <DiscoveryFeed hidden={compact} />
    </>
  );
}
