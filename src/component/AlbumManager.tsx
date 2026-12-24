import { useState, useEffect, useEffectEvent } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { getApiBaseUrl } from "../utils/api";
import { authenticatedFetch } from "../utils/authenticatedFetch";
import { getErrorMessage } from "../utils/getErrorMessage";
import { useCursorPagination } from "../hooks/useCursorPagination";
import type { ArtistProfile, Album, Track } from "../types/track";
import AlbumForm from "./album/AlbumForm";
import AlbumList from "./album/AlbumList";
import AlbumEdit from "./album/AlbumEdit";
import StudioDialog from "./dashboard/StudioDialog";
import { Plus } from "@phosphor-icons/react";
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
    urlPath: `/album/artist/${artistProfile.id}`,
    limit: 5,
    dataKey: "albums",
    requireAuth: true,
  });

  const fetchAlbums = () => {
    fetchAlbumsPagination(false);
  };

  const [tracksError, setTracksError] = useState("");
  const fetchTracks = async () => {
    try {
      const baseUrl = getApiBaseUrl();
      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/track/artist/${artistProfile.id}`,
      );
      if (!response.ok)
        throw new Error("Unable to load tracks for this album.");
      const data = await response.json();
      setAllTracks(data.tracks || []);
    } catch (err: unknown) {
      setTracksError(getErrorMessage(err));
    }
  };

  const load = useEffectEvent(fetchAlbums);
  useEffect(() => {
    load();
  }, [artistProfile.id]);

  function openAlbum(album: Album) {
    setTracksError("");
    setAllTracks([]);
    fetchTracks();
    setSelectedAlbumId(album.id);
  }
  const handleCreateSuccess = (newAlbum: Album) => {
    setShowCreateForm(false);
    openAlbum(newAlbum); // Open the new album draft for editing
  };

  return (
    <div className="space-y-6 mt-6 font-spotify-ui select-none">
      {tracksError && <p role="alert">{tracksError}</p>}
      {selectedAlbumId ? (
        <AlbumEdit
          albumId={selectedAlbumId}
          allArtistTracks={allTracks}
          onBack={() => {
            setSelectedAlbumId(null);
            setTracksError("");
            fetchAlbums();
          }}
        />
      ) : (
        <div className="space-y-6">
          <div className="bar">
            <h2>Albums</h2>
            <button className="pill" onClick={() => setShowCreateForm(true)}>
              <Plus />
              Create album
            </button>
          </div>
          {showCreateForm && (
            <StudioDialog
              title="Create album"
              close={() => setShowCreateForm(false)}
            >
              <AlbumForm
                artistProfile={artistProfile}
                onSuccess={handleCreateSuccess}
              />
            </StudioDialog>
          )}
          {/* List Albums */}
          <div className="space-y-4">
            <AlbumList
              albums={albums}
              loading={loadingAlbums && albums.length === 0}
              error={errorAlbums}
              onSelectAlbum={openAlbum}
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
