import { Link } from "react-router-dom";
import { SealCheck } from "@phosphor-icons/react";
import PublicTrackItem from "../track/PublicTrackItem";
import type { Catalog } from "./useCatalog";
import Artwork from "./Artwork";
import type { Track } from "../../types/track";

export function PlaylistGrid({ items }: { items: Catalog["playlists"] }) {
  return (
    <section>
      <h2>Playlists</h2>
      <div className="sleeve-grid">
        {items.map((p) => (
          <Link key={p.id} to={"/playlist/" + p.id} title={p.name}>
            <Artwork
              name={p.name}
              src={p.thumbnailUrl}
              className="w-full rounded-xl"
            />
            <strong>{p.name}</strong>
            <small>
              {p.creatorName || (p.isPublic ? "Public" : "Private")}
              {!p.creatorName &&
                p.createdAt &&
                " · " +
                  new Date(p.createdAt).toLocaleDateString(undefined, {
                    month: "short",
                    year: "numeric",
                  })}
            </small>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function CatalogResults({
  catalog,
  currentPlayingTrackId,
  onPlayTrack,
}: {
  catalog: Catalog;
  currentPlayingTrackId?: string;
  onPlayTrack: (track: Track) => void;
}) {
  const { artists, albums, tracks, playlists } = catalog;
  if (!artists.length && !albums.length && !tracks.length && !playlists.length)
    return <p>No matches. Try another name or title.</p>;
  return (
    <>
      {!!tracks.length && (
        <section>
          <h2>Tracks</h2>
          {tracks.map((track) => (
            <PublicTrackItem
              landing
              key={track.id}
              track={track}
              currentPlayingTrackId={currentPlayingTrackId}
              onPlayTrack={onPlayTrack}
              onLikeToggle={() => {}}
            />
          ))}
        </section>
      )}
      {!!artists.length && (
        <section>
          <h2>Artists</h2>
          <div className="sleeve-grid">
            {artists.map((a) => (
              <Link
                key={a.id}
                to={"/artist/" + encodeURIComponent(a.artistName)}
                title={a.artistName}
                className="text-center"
              >
                <Artwork
                  artist
                  name={a.artistName}
                  src={a.avatarUrl || a.profileImageUrl}
                  className="rounded-full w-full text-3xl"
                />
                <strong>
                  {a.artistName}{" "}
                  {a.verified && (
                    <SealCheck
                      aria-label="Verified"
                      weight="fill"
                      className="inline text-spotify-green"
                    />
                  )}
                </strong>
              </Link>
            ))}
          </div>
        </section>
      )}
      {!!albums.length && (
        <section>
          <h2>Albums</h2>
          <div className="sleeve-grid">
            {albums.map((a) => (
              <div key={a.id} title={a.title}>
                <Artwork
                  name={a.title}
                  src={a.coverArtUrl}
                  className="rounded-xl w-full"
                />
                <strong>{a.title}</strong>
                <small>{a.artistName}</small>
              </div>
            ))}
          </div>
        </section>
      )}
      {!!playlists.length && <PlaylistGrid items={playlists} />}
    </>
  );
}
