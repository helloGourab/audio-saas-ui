import { useUser } from "../../context/UserContext";
import { Link } from "react-router-dom";
import AlbumGrid from "./AlbumGrid";
import { ArrowUpRight, SealCheck } from "@phosphor-icons/react";
import PublicTrackItem from "../track/PublicTrackItem";
import type { Catalog } from "./useCatalog";
import Artwork from "./Artwork";
import type { Track } from "../../types/track";

export function PlaylistGrid({ items }: { items: Catalog["playlists"] }) {
  const { dbUser } = useUser();
  return (
    <section>
      <h2>Playlists</h2>
      <div className="covers">
        {items.map((p) => {
          const creatorName =
            p.creatorName ||
            (dbUser?.id === p.userId ? dbUser?.displayName : undefined);
          return (
            <Link
              key={p.id}
              to={"/playlist/" + p.id}
              state={{ creatorName }}
              title={p.name}
            >
              <Artwork
                name={p.name}
                src={p.thumbnailUrl}
                className="w-full rounded-xl"
              />
              <strong>{p.name}</strong>
              <small>
                {creatorName && creatorName + " · "}
                {p.isPublic ? "Public" : "Private"}
              </small>
            </Link>
          );
        })}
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
    return (
      <p className="listen-note">
        No matches. Try a different artist, track or playlist.
      </p>
    );
  return (
    <>
      {!!tracks.length && (
        <section>
          <h2>Tracks</h2>
          {tracks.map((track) => (
            <PublicTrackItem
              key={track.id}
              track={track}
              currentPlayingTrackId={currentPlayingTrackId}
              onPlayTrack={onPlayTrack}
            />
          ))}
        </section>
      )}
      {!!artists.length && (
        <section>
          <h2>Artists</h2>
          <div className="artist-links">
            {artists.map((a) => (
              <Link
                key={a.id}
                to={"/artist/" + encodeURIComponent(a.artistName)}
                title={a.artistName}
                className="artist-link"
              >
                <Artwork
                  artist
                  name={a.artistName}
                  src={a.avatarUrl || a.profileImageUrl}
                  className="rounded-full size-13 shrink-0 text-lg"
                />
                <div className="min-w-0 flex-1">
                  <strong className="block truncate">
                    {a.artistName}{" "}
                    {a.verified && (
                      <SealCheck
                        aria-label="Verified"
                        weight="fill"
                        className="inline text-spotify-green"
                      />
                    )}
                  </strong>
                  <small>Artist</small>
                </div>
                <ArrowUpRight size={20} />
              </Link>
            ))}
          </div>
        </section>
      )}
      <AlbumGrid
        albums={albums}
        currentPlayingTrackId={currentPlayingTrackId}
        onPlayTrack={onPlayTrack}
      />
      {!!playlists.length && <PlaylistGrid items={playlists} />}
    </>
  );
}
