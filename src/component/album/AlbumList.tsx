import { useAuth0 } from "@auth0/auth0-react";
import { getApiBaseUrl } from "../../utils/api";
import { authenticatedFetch } from "../../utils/authenticatedFetch";
import { getErrorMessage } from "../../utils/getErrorMessage";
import type { Album } from "../../types/track";
import { useUser } from "../../context/UserContext";
import { Trash, Disc } from "@phosphor-icons/react";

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
      "Are you sure you want to delete this album? Associated tracks will not be deleted, they will simply be detached from this album."
    );
    if (!confirmed) return;

    try {
      const token = await getAccessTokenSilently();
      const baseUrl = getApiBaseUrl();

      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/api/album/${albumId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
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
    <div className="bg-spotify-surface border border-spotify-border/40 rounded-xl p-6 shadow-spotify-heavy space-y-4 font-spotify-ui select-none">
      <h3 className="text-xs font-extrabold text-spotify-text-muted uppercase tracking-widest pb-2 border-b border-spotify-border/40 flex items-center gap-1.5">
        <Disc size={16} weight="fill" className="text-spotify-green" />
        <span>Your Albums</span>
      </h3>

      {loading && albums.length === 0 && (
        <p className="text-xs text-spotify-text-muted animate-pulse text-center py-6 font-semibold">
          Loading albums catalog...
        </p>
      )}

      {error && (
        <div className="p-3 bg-red-955/20 border border-red-900/40 rounded-lg text-xs text-red-400 font-semibold leading-relaxed">
          {error}
        </div>
      )}

      {!loading && albums.length === 0 && (
        <p className="text-xs text-spotify-text-muted italic text-center py-6 font-semibold">
          No albums created yet. Use the draft creator above to get started.
        </p>
      )}

      {albums.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {albums.map((album) => {
            const trackCount = album.tracks?.length || 0;
            const isPublished = album.status === "PUBLISHED";

            return (
              <div
                key={album.id}
                onClick={() => onSelectAlbum(album)}
                className="flex items-center gap-4 bg-spotify-mid-dark/50 border border-spotify-border/40 hover:bg-spotify-surface-hover p-4 rounded-xl cursor-pointer transition-all duration-200 shadow-spotify-medium group relative overflow-hidden active:scale-[0.98] hover:scale-[1.01]"
              >
                {/* Cover Art Preview */}
                <div className="w-16 h-16 rounded bg-spotify-mid-dark border border-spotify-border/40 flex items-center justify-center overflow-hidden shrink-0 shadow-spotify-heavy">
                  {album.coverArtUrl ? (
                    <img
                      src={album.coverArtUrl}
                      alt={album.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <img
                      src={`https://picsum.photos/seed/${album.id}/150/150`}
                      alt={album.title}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                {/* Album Metadata Details */}
                <div className="flex-1 min-w-0 pr-8">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-extrabold text-white truncate leading-tight group-hover:text-spotify-green transition-colors">
                      {album.title}
                    </h4>
                    <span
                      className={`text-[8px] font-black px-2 py-0.5 rounded-full border uppercase tracking-wider ${
                        isPublished
                          ? "bg-spotify-green/10 text-spotify-green border-spotify-green/20"
                          : "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                      }`}
                    >
                      {album.status}
                    </span>
                  </div>
                  
                  <p className="text-xs text-spotify-text-muted mt-1 font-semibold">
                    Tracks: <span className="font-extrabold text-spotify-text-highlight">{trackCount}</span>
                  </p>
                  <p className="text-[10px] text-spotify-text-muted font-bold font-mono mt-0.5">
                    Release: {formatDate(album.releaseDate)}
                  </p>
                </div>

                {/* Delete Album Button */}
                {isOwner && (
                  <button
                    onClick={(e) => handleDeleteAlbum(e, album.id)}
                    title="Delete Album"
                    className="bg-red-500/10 hover:bg-red-500/20 text-red-400 p-2.5 rounded-full border border-red-500/20 opacity-0 group-hover:opacity-100 transition-all duration-200 absolute right-4 top-1/2 -translate-y-1/2 z-10 cursor-pointer hover:scale-105 active:scale-95 shadow-spotify-medium"
                  >
                    <Trash size={15} weight="bold" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
