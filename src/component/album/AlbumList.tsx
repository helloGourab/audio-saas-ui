import Artwork from "../landing/Artwork";
import { useAuth0 } from "@auth0/auth0-react";
import { getApiBaseUrl } from "../../utils/api";
import { authenticatedFetch } from "../../utils/authenticatedFetch";
import { getErrorMessage } from "../../utils/getErrorMessage";
import type { Album } from "../../types/track";
import { useUser } from "../../context/UserContext";
import { Trash, ArrowClockwise } from "@phosphor-icons/react";

interface AlbumListProps {
  albums: Album[];
  loading: boolean;
  error: string | null;
  onSelectAlbum: (album: Album) => void;
  onRefresh: () => void;
}

export default function AlbumList({
  albums,
  loading,
  error,
  onSelectAlbum,
  onRefresh,
}: AlbumListProps) {
  const { getAccessTokenSilently } = useAuth0();
  const { isOwner } = useUser();

  const handleDeleteAlbum = async (e: React.MouseEvent, albumId: string) => {
    e.stopPropagation(); // Avoid triggering album selection

    const confirmed = window.confirm(
      "Are you sure you want to delete this album? Associated tracks will not be deleted, they will simply be detached from this album.",
    );
    if (!confirmed) return;

    try {
      const token = await getAccessTokenSilently();
      const baseUrl = getApiBaseUrl();

      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/album/${albumId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to delete album");
      }

      onRefresh();
    } catch (err: unknown) {
      alert(`Delete failed: ${getErrorMessage(err)}`);
    }
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "TBD";
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <>
      <button className="refresh" onClick={onRefresh}>
        <ArrowClockwise size={16} />
        Refresh albums
      </button>
      {loading && (
        <div className="bones" role="status" aria-label="Loading albums" />
      )}
      {error && <p role="alert">{error}</p>}
      {!error && !loading && !albums.length && (
        <p>No albums yet. Create a draft to start arranging your tracks.</p>
      )}
      <div className="releases">
        {albums.map((album) => (
          <article key={album.id}>
            <button onClick={() => onSelectAlbum(album)}>
              <Artwork
                src={album.coverArtUrl}
                name={album.title}
                className="w-full rounded-xl"
              />
              <strong>{album.title}</strong>
              <small
                className={
                  album.status === "PUBLISHED"
                    ? "text-spotify-green"
                    : "text-amber-300"
                }
              >
                {album.status === "PUBLISHED" ? "Published" : "Draft"}
              </small>
              {album.releaseDate && (
                <small>{formatDate(album.releaseDate)}</small>
              )}
              {album.tracks && <small>{album.tracks.length} tracks</small>}
            </button>
            {isOwner && (
              <button
                className="round"
                aria-label={`Delete ${album.title}`}
                onClick={(e) => handleDeleteAlbum(e, album.id)}
              >
                <Trash size={17} />
              </button>
            )}
          </article>
        ))}
      </div>
    </>
  );
}
