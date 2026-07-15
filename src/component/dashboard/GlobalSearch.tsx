import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { getApiBaseUrl } from "../../utils/api";
import { getErrorMessage } from "../../utils/getErrorMessage";
import PublicTrackItem from "../track/PublicTrackItem";
import type { Track } from "../../types/track";
import { MagnifyingGlass, ShieldCheck } from "@phosphor-icons/react";

interface ArtistResult {
  id: string;
  artistName: string;
  bio: string | null;
  verified: boolean;
  createdAt: string;
}

interface AlbumResult {
  id: string;
  artistId: string;
  title: string;
  coverArtUrl: string | null;
  releaseDate: string | null;
  status: string;
  createdAt: string;
  artistName: string;
}

interface PlaylistResult {
  id: string;
  userId: string;
  name: string;
  thumbnailUrl: string | null;
  isPublic: boolean;
  createdAt: string;
  creatorName: string;
}

interface SearchResults {
  artists: ArtistResult[];
  tracks: Track[];
  albums: AlbumResult[];
  playlists: PlaylistResult[];
}

interface GlobalSearchProps {
  currentPlayingTrackId?: string;
  onPlayTrack: (track: Track) => void;
}

export default function GlobalSearch({ currentPlayingTrackId, onPlayTrack }: GlobalSearchProps) {
  const { isAuthenticated, getAccessTokenSilently } = useAuth0();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<SearchResults | null>(null);

  useEffect(() => {
    if (!query.trim()) {
      setResults(null);
      setLoading(false);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setLoading(true);
      setError(null);

      try {
        const baseUrl = getApiBaseUrl();
        const headers: HeadersInit = {
          "ngrok-skip-browser-warning": "true",
        };

        if (isAuthenticated) {
          try {
            const token = await getAccessTokenSilently();
            headers["Authorization"] = `Bearer ${token}`;
          } catch (err) {
            console.warn("Silent token retrieval failed, falling back to guest search", err);
          }
        }

        const response = await fetch(
          `${baseUrl}/api/search?q=${encodeURIComponent(query)}`,
          { headers }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Search failed");
        }

        setResults(data);
      } catch (err: unknown) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [query, isAuthenticated]);

  const hasResults =
    results &&
    (results.artists.length > 0 ||
      results.tracks.length > 0 ||
      results.albums.length > 0 ||
      results.playlists.length > 0);

  return (
    <div className="space-y-8">
      {/* Search Input Bar */}
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="What do you want to listen to?"
          className="w-full bg-spotify-mid-dark border border-transparent rounded-full py-3.5 pl-12 pr-6 text-white placeholder-spotify-text-muted text-sm shadow-spotify-heavy focus:outline-none focus:ring-1 focus:ring-spotify-green transition duration-200"
        />
        <span className="absolute left-4.5 top-1/2 -translate-y-1/2 text-spotify-text-muted">
          <MagnifyingGlass size={20} weight="bold" />
        </span>
      </div>

      {/* Loading & Error States */}
      {loading && (
        <p className="text-spotify-text-muted text-center animate-pulse text-xs py-10 font-bold uppercase tracking-widest">
          Searching AudioSaaS catalog...
        </p>
      )}

      {error && (
        <div className="bg-red-950/20 border border-red-900/40 p-4 rounded-xl text-red-400 text-center text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Search Results Sections */}
      {!loading && results && (
        <>
          {!hasResults ? (
            <p className="text-spotify-text-muted text-center text-sm py-10 italic">
              No matches found for "{query}"
            </p>
          ) : (
            <div className="space-y-10">
              {/* 1. Tracks Section */}
              {results.tracks.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-sm font-extrabold text-white uppercase tracking-widest border-b border-spotify-border/40 pb-2">
                    Tracks
                  </h3>
                  <div className="space-y-1">
                    {results.tracks.map((track) => (
                      <PublicTrackItem
                        key={track.id}
                        track={track}
                        currentPlayingTrackId={currentPlayingTrackId}
                        onPlayTrack={onPlayTrack}
                        onLikeToggle={() => {}}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* 2. Artists Section */}
              {results.artists.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-sm font-extrabold text-white uppercase tracking-widest border-b border-spotify-border/40 pb-2">
                    Artists
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {results.artists.map((artist) => (
                      <Link
                        key={artist.id}
                        to={`/artist/${artist.artistName}`}
                        className="bg-spotify-surface hover:bg-spotify-surface-hover rounded-xl p-4 transition-all duration-300 transform active:scale-98 cursor-pointer flex flex-col items-center text-center space-y-3.5 shadow-spotify-medium group"
                      >
                        {/* Circular Avatar */}
                        <div className="w-24 h-24 bg-spotify-mid-dark rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center border border-spotify-border/40 shadow-spotify-medium">
                          <img
                            src={`https://picsum.photos/seed/${artist.id}/150/150`}
                            alt={artist.artistName}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = "none";
                            }}
                          />
                        </div>
                        <div className="space-y-1 w-full min-w-0">
                          <div className="flex items-center justify-center gap-1">
                            <span className="font-extrabold text-white text-sm truncate group-hover:text-spotify-green transition-colors w-full">
                              {artist.artistName}
                            </span>
                          </div>
                          {artist.verified && (
                            <span className="inline-flex items-center gap-1 text-[10px] bg-spotify-green/10 text-spotify-green font-extrabold px-2 py-0.5 rounded-full border border-spotify-green/20 uppercase tracking-wider mx-auto">
                              <ShieldCheck size={10} weight="fill" />
                              <span>Verified</span>
                            </span>
                          )}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* 3. Albums Section */}
              {results.albums.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-sm font-extrabold text-white uppercase tracking-widest border-b border-spotify-border/40 pb-2">
                    Albums
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {results.albums.map((album) => (
                      <div
                        key={album.id}
                        className="bg-spotify-surface hover:bg-spotify-surface-hover rounded-xl p-4 transition-all duration-300 flex flex-col space-y-3.5 shadow-spotify-medium group"
                      >
                        <div className="w-full aspect-square bg-spotify-mid-dark rounded-lg overflow-hidden flex-shrink-0 border border-spotify-border/40 relative shadow-spotify-medium">
                          <img
                            src={album.coverArtUrl || `https://picsum.photos/seed/${album.id}/300/300`}
                            alt={album.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <div className="min-w-0 space-y-0.5">
                          <span className="font-extrabold text-white text-sm truncate block">
                            {album.title}
                          </span>
                          <span className="text-xs text-spotify-text-muted truncate block">
                            By {album.artistName}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 4. Playlists Section */}
              {results.playlists.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-sm font-extrabold text-white uppercase tracking-widest border-b border-spotify-border/40 pb-2">
                    Playlists
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {results.playlists.map((playlist) => (
                      <Link
                        key={playlist.id}
                        to={`/playlist/${playlist.id}`}
                        className="bg-spotify-surface hover:bg-spotify-surface-hover rounded-xl p-4 transition-all duration-300 transform active:scale-98 cursor-pointer flex flex-col space-y-3.5 shadow-spotify-medium group"
                      >
                        <div className="w-full aspect-square bg-spotify-mid-dark rounded-lg overflow-hidden flex-shrink-0 border border-spotify-border/40 relative shadow-spotify-medium">
                          <img
                            src={playlist.thumbnailUrl || `https://picsum.photos/seed/${playlist.id}/300/300`}
                            alt={playlist.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <div className="min-w-0 space-y-0.5">
                          <span className="font-extrabold text-white text-sm truncate block group-hover:text-spotify-green transition-colors">
                            {playlist.name}
                          </span>
                          <span className="text-xs text-spotify-text-muted truncate block font-medium">
                            By {playlist.creatorName}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
