import React, { useState, useEffect } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { Link } from "react-router-dom";
import { useCursorPagination } from "../../hooks/useCursorPagination";
import type { Playlist } from "../../types/track";
import { MagnifyingGlass } from "@phosphor-icons/react";

export default function PlaylistSearch() {
  const { isAuthenticated } = useAuth0();
  const [query, setQuery] = useState("");

  const {
    items: playlists,
    loading,
    loadingMore,
    error,
    hasMore,
    fetchData,
  } = useCursorPagination<Playlist>({
    urlPath: "/api/playlist",
    limit: 10,
    dataKey: "data",
  });

  // Eager load playlists on mount or auth status change
  useEffect(() => {
    fetchData(false, query.trim() ? { search: query.trim() } : {});
  }, [isAuthenticated]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchData(false, query.trim() ? { search: query.trim() } : {});
  };

  return (
    <div className="space-y-6">
      {/* Search Form Box */}
      <div className="bg-spotify-surface border border-spotify-border/40 p-6 rounded-xl shadow-spotify-heavy">
        <h2 className="text-xs font-extrabold mb-4 text-spotify-text-muted uppercase tracking-widest">
          Search Playlist Catalog
        </h2>
        <form onSubmit={handleSearchSubmit} className="flex gap-3">
          <div className="flex-1 relative">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by playlist name..."
              className="w-full bg-spotify-mid-dark border border-transparent rounded-full py-3.5 pl-11 pr-5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-spotify-green focus:bg-spotify-surface transition duration-200"
            />
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-spotify-text-muted">
              <MagnifyingGlass size={18} weight="bold" />
            </span>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-white hover:bg-spotify-text-highlight text-black font-extrabold px-6 py-3.5 rounded-full transition-all duration-200 text-xs uppercase tracking-widest cursor-pointer disabled:opacity-50 hover:scale-[1.03] active:scale-97"
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </form>

        {error && (
          <div className="mt-4 p-3.5 bg-red-950/20 border border-red-900/40 rounded-lg text-xs text-red-400 font-semibold leading-relaxed">
            {error}
          </div>
        )}
      </div>

      {/* Playlists List rendering */}
      {loading && playlists.length === 0 ? (
        <p className="text-spotify-text-muted text-center animate-pulse text-xs font-bold uppercase tracking-widest py-12">
          Retrieving playlists data...
        </p>
      ) : playlists.length === 0 ? (
        <p className="text-sm text-spotify-text-muted italic text-center py-12 bg-spotify-surface/20 border border-spotify-border/40 rounded-xl font-medium">
          No playlists matching your query found.
        </p>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {playlists.map((playlist) => (
              <Link
                key={playlist.id}
                to={`/playlist/${playlist.id}`}
                className="flex items-center gap-4 bg-spotify-surface border border-spotify-border/40 hover:bg-spotify-surface-hover p-4 rounded-xl cursor-pointer transition-all duration-200 shadow-spotify-medium group active:scale-[0.98] hover:scale-[1.01]"
              >
                {/* Cover Art cover */}
                <div className="w-16 h-16 rounded bg-spotify-mid-dark border border-spotify-border/40 flex items-center justify-center overflow-hidden shrink-0 shadow-spotify-medium">
                  {playlist.thumbnailUrl ? (
                    <img
                      src={playlist.thumbnailUrl}
                      alt={playlist.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <img
                      src={`https://picsum.photos/seed/${playlist.id}/150/150`}
                      alt={playlist.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  )}
                </div>

                {/* Metadata */}
                <div className="min-w-0 flex-1 space-y-1.5">
                  <h4 className="text-sm font-extrabold text-white truncate group-hover:text-spotify-green transition-colors leading-tight">
                    {playlist.name}
                  </h4>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[9px] font-black px-2 py-0.5 rounded-full border uppercase tracking-wider ${
                        playlist.isPublic
                          ? "bg-spotify-green/10 text-spotify-green border-spotify-green/20"
                          : "bg-spotify-mid-dark text-spotify-text-muted border-spotify-border/60"
                      }`}
                    >
                      {playlist.isPublic ? "Public" : "Private"}
                    </span>
                    <span className="text-[10px] text-spotify-text-muted font-bold">
                      Created: {new Date(playlist.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "short" })}
                    </span>
                  </div>
                </div>

                <span className="text-xs text-spotify-green font-extrabold group-hover:translate-x-1 transition-transform uppercase tracking-wider pr-1">
                  View →
                </span>
              </Link>
            ))}
          </div>

          {/* Load More Button pagination */}
          {hasMore && (
            <div className="text-center pt-2">
              <button
                onClick={() => fetchData(true, query.trim() ? { search: query.trim() } : {})}
                disabled={loadingMore}
                className="bg-spotify-mid-dark hover:bg-spotify-surface-hover hover:text-white text-spotify-text-muted font-extrabold border border-spotify-border px-6 py-3 rounded-full transition-all duration-200 text-xs uppercase tracking-widest cursor-pointer hover:scale-[1.03] active:scale-97 disabled:opacity-50"
              >
                {loadingMore ? "Loading more..." : "Load More Playlists"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
