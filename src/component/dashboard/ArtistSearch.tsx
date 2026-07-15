import React, { useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { getApiBaseUrl } from "../../utils/api";
import { getErrorMessage } from "../../utils/getErrorMessage";
import type { Track, PublicArtistProfile } from "../../types/track";
import ArtistProfileView from "./ArtistProfileView";
import { MagnifyingGlass } from "@phosphor-icons/react";

interface ArtistSearchProps {
  currentPlayingTrackId?: string;
  onPlayTrack: (track: Track) => void;
}

export default function ArtistSearch({
  currentPlayingTrackId,
  onPlayTrack,
}: ArtistSearchProps) {
  const { isAuthenticated, getAccessTokenSilently } = useAuth0();
  const [searchQuery, setSearchQuery] = useState("");
  const [profile, setProfile] = useState<PublicArtistProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setLoading(true);
    setError(null);
    setProfile(null);

    try {
      const baseUrl = getApiBaseUrl();
      const headers: Record<string, string> = {
        "ngrok-skip-browser-warning": "true",
      };

      if (isAuthenticated) {
        try {
          const token = await getAccessTokenSilently();
          headers["Authorization"] = `Bearer ${token}`;
        } catch (tokenErr) {
          console.error("Failed to get token for artist search:", tokenErr);
        }
      }

      const response = await fetch(`${baseUrl}/api/artist/${searchQuery.trim()}`, {
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Artist profile not found");
      }

      setProfile(data);
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const refreshProfile = async () => {
    if (!profile) return;
    try {
      const baseUrl = getApiBaseUrl();
      const headers: Record<string, string> = {
        "ngrok-skip-browser-warning": "true",
      };

      if (isAuthenticated) {
        try {
          const token = await getAccessTokenSilently();
          headers["Authorization"] = `Bearer ${token}`;
        } catch (tokenErr) {
          console.error("Failed to get token for profile refresh:", tokenErr);
        }
      }

      const response = await fetch(`${baseUrl}/api/artist/${profile.artistName}`, {
        headers,
      });
      if (response.ok) {
        const data = await response.json();
        setProfile(data);
      }
    } catch (err: unknown) {
      console.error("Failed to refresh profile:", getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      {/* Search Input Box */}
      <div className="bg-spotify-surface border border-spotify-border/40 p-6 rounded-xl shadow-spotify-heavy">
        <h2 className="text-xs font-extrabold mb-4 text-spotify-text-muted uppercase tracking-widest">
          Search Artist Catalog
        </h2>
        <form onSubmit={handleSearch} className="flex gap-3">
          <div className="flex-1 relative">
            <input
              type="text"
              required
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by artist handle (e.g. john_doe)"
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

      {/* Searched Artist profile details */}
      {loading && (
        <p className="text-spotify-text-muted text-center animate-pulse text-xs font-bold uppercase tracking-widest py-12">
          Retrieving artist profile data...
        </p>
      )}

      {profile && (
        <ArtistProfileView
          profile={profile}
          currentPlayingTrackId={currentPlayingTrackId}
          onPlayTrack={onPlayTrack}
          onProfileChanged={refreshProfile}
        />
      )}
    </div>
  );
}
