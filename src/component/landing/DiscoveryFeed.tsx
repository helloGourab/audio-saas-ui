import { useState, useEffect } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { categories, useRecommendations } from "./useRecommendations";
import DiscoveryCarousel from "./DiscoveryCarousel";
import { TrackItem, ArtistItem, PlaylistItem } from "./DiscoveryItems";
import "./discovery.css";

const titles = {
  tracks: "Recommended tracks",
  artists: "Artists to discover",
  playlists: "Explore playlists",
};

function Retry({
  retryAt,
  retry,
  initial = false,
}: {
  retryAt: number;
  retry: () => void;
  initial?: boolean;
}) {
  const [waiting, setWaiting] = useState(() => retryAt > Date.now());
  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => setWaiting(false), retryAt - Date.now());
    return () => clearTimeout(timer);
  }, [waiting, retryAt]);
  return (
    <p role="alert">
      Couldn’t load {initial ? "recommendations" : "more items"}.{" "}
      <button disabled={waiting} onClick={retry}>
        {waiting ? "Please wait…" : "Try again"}
      </button>
    </p>
  );
}

function Rows() {
  const { data, status, more, retry } = useRecommendations();
  if (typeof status.initial === "object")
    return <Retry initial {...status.initial} retry={retry} />;
  return categories.map((key) => {
    const state = status[key];
    if (data && !data[key].length) return null;
    const items =
      data &&
      {
        tracks: () =>
          data.tracks.map((track) => (
            <TrackItem key={track.id} track={track} />
          )),
        artists: () =>
          data.artists.map((artist) => (
            <ArtistItem key={artist.id} artist={artist} />
          )),
        playlists: () =>
          data.playlists.map((playlist) => (
            <PlaylistItem key={playlist.id} playlist={playlist} />
          )),
      }[key]();
    return (
      <section
        key={key}
        aria-label={titles[key]}
        data-category={key}
        aria-busy={!data || state === "loading"}
      >
        {items ? (
          <DiscoveryCarousel
            title={titles[key]}
            hasMore={data.pagination[key].hasMore}
            load={() => more(key)}
          >
            {items}
          </DiscoveryCarousel>
        ) : (
          <>
            <h2>{titles[key]}</h2>
            <div className="rail skeleton" aria-hidden>
              {Array.from({ length: 8 }, (_, i) => (
                <div key={i}>
                  <span className="cover" />
                </div>
              ))}
            </div>
          </>
        )}
        {typeof state === "object" && (
          <Retry {...state} retry={() => more(key, true)} />
        )}
      </section>
    );
  });
}
export default function DiscoveryFeed({ hidden }: { hidden: boolean }) {
  const { user, isAuthenticated, isLoading } = useAuth0();
  return (
    <div className="discovery" inert={hidden} aria-hidden={hidden}>
      {!isLoading && (
        <Rows key={isAuthenticated ? (user?.sub ?? "signed-in") : "guest"} />
      )}
    </div>
  );
}
