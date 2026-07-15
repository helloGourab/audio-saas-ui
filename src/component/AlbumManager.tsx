import { useState, useEffect } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { getApiBaseUrl } from "../utils/api";
import { authenticatedFetch } from "../utils/authenticatedFetch";
import { getErrorMessage } from "../utils/getErrorMessage";
import { useCursorPagination } from "../hooks/useCursorPagination";
import type { ArtistProfile, Album, Track } from "../types/track";
import AlbumForm from "./album/AlbumForm";
import AlbumList from "./album/AlbumList";
import AlbumEdit from "./album/AlbumEdit";
import { motion, AnimatePresence } from "motion/react";
import { Disc, CaretDown, CaretUp } from "@phosphor-icons/react";

interface AlbumManagerProps {
  artistProfile: ArtistProfile;
}

export default function AlbumManager({ artistProfile }: AlbumManagerProps) {
  const { getAccessTokenSilently } = useAuth0();
  const [allTracks, setAllTracks] = useState<Track[]>([]);
  const [selectedAlbumId, setSelectedAlbumId] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const {
    items: albums,
    loading: loadingAlbums,
    loadingMore: loadingMoreAlbums,
    error: errorAlbums,
    hasMore: hasMoreAlbums,
    fetchData: fetchAlbumsPagination,
  } = useCursorPagination<Album>({
    urlPath: `/api/album/artist/${artistProfile.id}`,
    limit: 5,
    dataKey: "albums",
    requireAuth: true,
  });

  const fetchAlbums = () => {
    fetchAlbumsPagination(false);
  };

  const fetchTracks = async () => {
    try {
      const baseUrl = getApiBaseUrl();
      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/api/track/artist/${artistProfile.id}`
      );
      if (response.ok) {
        const data = await response.json();
        setAllTracks(data.tracks || []);
      }
    } catch (err: unknown) {
      console.error("Failed to fetch artist tracks list:", getErrorMessage(err));
    }
  };

  useEffect(() => {
    fetchAlbums();
    fetchTracks();
  }, [artistProfile.id]);

  const handleCreateSuccess = (newAlbum: Album) => {
    fetchAlbums();
    setShowCreateForm(false);
    setSelectedAlbumId(newAlbum.id); // Open the new album draft for editing
  };

  return (
    <div className="space-y-6 mt-6 font-spotify-ui select-none">
      {selectedAlbumId ? (
        <AlbumEdit
          albumId={selectedAlbumId}
          allArtistTracks={allTracks}
          onBack={() => {
            setSelectedAlbumId(null);
            fetchAlbums();
          }}
          onRefreshAlbums={fetchAlbums}
        />
      ) : (
        <div className="space-y-6">
          {/* Collapsible Create Album Accordion */}
          <div className="bg-spotify-surface border border-spotify-border/40 rounded-xl overflow-hidden shadow-spotify-heavy">
            <button
              onClick={() => setShowCreateForm(!showCreateForm)}
              className="w-full flex justify-between items-center p-4 text-xs font-extrabold text-spotify-text-muted hover:text-white hover:bg-spotify-surface-hover/30 transition uppercase tracking-widest cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Disc size={16} weight="bold" />
                <span>Create New Album Draft</span>
              </span>
              <span>
                {showCreateForm ? <CaretUp size={14} weight="bold" /> : <CaretDown size={14} weight="bold" />}
              </span>
            </button>
            <AnimatePresence initial={false}>
              {showCreateForm && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: "auto" }}
                  exit={{ height: 0 }}
                  transition={{ type: "spring", stiffness: 200, damping: 20 }}
                  className="overflow-hidden border-t border-spotify-border/40 bg-spotify-surface"
                >
                  <div className="p-4 bg-spotify-surface/40">
                    <AlbumForm
                      artistProfile={artistProfile}
                      onSuccess={handleCreateSuccess}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* List Albums */}
          <div className="space-y-4">
            <AlbumList
              albums={albums}
              loading={loadingAlbums && albums.length === 0}
              error={errorAlbums}
              onSelectAlbum={(album) => setSelectedAlbumId(album.id)}
              onRefresh={fetchAlbums}
            />

            {/* Load More Button */}
            {hasMoreAlbums && (
              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => fetchAlbumsPagination(true)}
                  disabled={loadingMoreAlbums}
                  className="bg-spotify-mid-dark hover:bg-spotify-surface-hover hover:text-white border border-spotify-border/40 text-spotify-text-muted px-6 py-3 rounded-full transition-all duration-200 text-xs font-black uppercase tracking-widest cursor-pointer hover:scale-[1.03] active:scale-97 disabled:opacity-50 shadow-spotify-medium"
                >
                  {loadingMoreAlbums ? "Loading more..." : "Load More Albums"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
