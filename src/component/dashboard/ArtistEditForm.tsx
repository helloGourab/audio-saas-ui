import React, { useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { authenticatedFetch } from "../../utils/authenticatedFetch";
import { getApiBaseUrl } from "../../utils/api";
import { getErrorMessage } from "../../utils/getErrorMessage";
import type { ArtistProfile } from "../../types/track";
import { Pencil } from "@phosphor-icons/react";

interface ArtistEditFormProps {
  artistProfile: ArtistProfile;
  onUpdateSuccess: () => void;
}

export default function ArtistEditForm({
  artistProfile,
  onUpdateSuccess,
}: ArtistEditFormProps) {
  const { getAccessTokenSilently } = useAuth0();

  const [artistName, setArtistName] = useState(artistProfile.artistName);
  const [bio, setBio] = useState(artistProfile.bio || "");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus("");

    try {
      const baseUrl = getApiBaseUrl();
      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/api/artist/${artistProfile.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            artistName,
            bio: bio.trim() || null,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to update artist profile");
      }

      setStatus("Profile updated successfully!");
      onUpdateSuccess();
      setTimeout(() => setStatus(""), 3000);
    } catch (err: unknown) {
      setStatus(`Error: ${getErrorMessage(err)}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-spotify-surface border border-spotify-border/40 p-6 rounded-xl shadow-spotify-heavy font-spotify-ui select-none">
      <h3 className="text-xs font-extrabold text-spotify-text-muted uppercase tracking-widest mb-4 pb-2 border-b border-spotify-border/40 flex items-center gap-1.5">
        <Pencil size={16} weight="bold" className="text-spotify-green" />
        <span>Edit Artist Details</span>
      </h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="block text-[10px] font-extrabold text-spotify-text-muted uppercase tracking-widest pl-1">
            Artist Screen Name
          </label>
          <input
            type="text"
            required
            minLength={2}
            maxLength={50}
            value={artistName}
            onChange={(e) => setArtistName(e.target.value)}
            className="w-full bg-spotify-mid-dark border border-transparent rounded-2xl px-4 py-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-spotify-green focus:bg-spotify-surface transition"
            placeholder="e.g. john_doe"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-[10px] font-extrabold text-spotify-text-muted uppercase tracking-widest pl-1">
            Bio
          </label>
          <textarea
            maxLength={500}
            rows={4}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full bg-spotify-mid-dark border border-transparent rounded-2xl px-4 py-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-spotify-green focus:bg-spotify-surface transition"
            placeholder="Tell listeners about yourself..."
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-spotify-green hover:bg-spotify-green-hover text-black py-3 rounded-full transition-all duration-200 text-xs uppercase tracking-widest font-black disabled:opacity-40 hover:scale-[1.01] active:scale-99 shadow-spotify-medium cursor-pointer"
        >
          {loading ? "Saving Changes..." : "Save Changes"}
        </button>
      </form>

      {status && (
        <div className="mt-4 p-3.5 bg-spotify-mid-dark border border-spotify-border/40 rounded-xl text-xs text-spotify-green font-bold uppercase tracking-wider text-center animate-pulse">
          {status}
        </div>
      )}
    </div>
  );
}
