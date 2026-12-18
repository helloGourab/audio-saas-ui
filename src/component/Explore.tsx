import { useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Globe,
  Playlist,
  MagnifyingGlass,
  MicrophoneStage,
  X,
} from "@phosphor-icons/react";
import Navbar from "./Navbar";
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
  change: (value: Mode) => void;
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
          onClick={() => change(label)}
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
            change(modes[next].label);
            e.currentTarget.parentElement
              ?.querySelectorAll("button")
              .item(next).focus();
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
  const [mode, setMode] = useState<Mode>("Global");
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const { request, result, search, error, loading, refreshProfile } =
    useCatalog();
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
  function edit(value: string) {
    setQuery(value);
    if (!value.trim())
      search(mode === "Playlists" ? { mode, query: "" } : undefined);
    else if (mode === "Global") search({ mode, query: value.trim() });
  }
  return (
    <div className="landing" data-compact={!!request}>
      <div className="sleeve">
        <Navbar landing />
        <main>
          <div className="record">
            <Vinyl />
          </div>
          <div className="search-head">
            <div className="headline">
              <h1>
                What do you
                <br />
                want to <span className="text-spotify-green">hear?</span>
              </h1>
            </div>
            <SearchTabs
              mode={mode}
              change={(value) => {
                if (mode === value) return;
                setMode(value);
                setQuery("");
                search(
                  value === "Playlists"
                    ? { mode: value, query: "" }
                    : undefined,
                );
              }}
            />
            <div id="catalog" role="tabpanel" aria-labelledby={mode}>
              <form
                role="search"
                onSubmit={(e) => {
                  e.preventDefault();
                  input.current?.focus();
                  if (
                    mode !== "Global" &&
                    (query.trim() || mode === "Playlists")
                  )
                    search({ mode, query: query.trim() });
                }}
              >
                <MagnifyingGlass aria-hidden size={26} />
                <input
                  ref={input}
                  aria-label={hint}
                  placeholder={hint}
                  value={query}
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
                {mode !== "Global" && (
                  <button aria-label="Search" className="submit">
                    <ArrowRight size={22} weight="bold" />
                  </button>
                )}
              </form>
              <div className="catalog-results" aria-live="polite">
                {loading && !result && (
                  <div
                    role="status"
                    aria-label="Searching"
                    className="space-y-4 motion-safe:animate-pulse"
                  >
                    {[75, 55, 65].map((width) => (
                      <div key={width} className="flex items-center gap-4">
                        <div className="size-12 rounded-lg bg-white/10" />
                        <div
                          className="h-4 rounded-full bg-white/10"
                          style={{ width: width + "%" }}
                        />
                      </div>
                    ))}
                  </div>
                )}
                {result && request && (
                  <motion.div
                    initial={{ opacity: reduced ? 1 : 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.18 }}
                    className="space-y-10"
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
                        onProfileChanged={refreshProfile}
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
                        <p>No playlists found.</p>
                      ))}
                  </motion.div>
                )}
                {error && request && (
                  <p>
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
}
