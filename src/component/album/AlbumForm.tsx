import { useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { getApiBaseUrl } from "../../utils/api";
import { authenticatedFetch } from "../../utils/authenticatedFetch";
import { getErrorMessage } from "../../utils/getErrorMessage";
import type { ArtistProfile, Album } from "../../types/track";
import { Disc } from "@phosphor-icons/react";

interface AlbumFormProps {
  artistProfile: ArtistProfile;
  onSuccess: (newAlbum: Album) => void;
}

export default function AlbumForm({ artistProfile, onSuccess }: AlbumFormProps) {
  const { getAccessTokenSilently } = useAuth0();
  const [title, setTitle] = useState("");
  const [coverArtUrl, setCoverArtUrl] = useState("");
  const [releaseDate, setReleaseDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const token = await getAccessTokenSilently();
      const baseUrl = getApiBaseUrl();
      
      const payload = {
        artistId: artistProfile.id,
        title: title.trim(),
        coverArtUrl: coverArtUrl.trim() || null,
        releaseDate: releaseDate ? new Date(releaseDate).toISOString() : null,
      };

      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/api/album`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create album draft");
      }

      setTitle("");
      setCoverArtUrl("");
      setReleaseDate("");
      onSuccess(data);
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-spotify-surface border border-spotify-border/40 p-6 rounded-xl shadow-spotify-heavy font-spotify-ui select-none relative overflow-hidden">
      <h3 className="text-xs font-extrabold text-spotify-text-muted uppercase tracking-widest mb-4 pb-2 border-b border-spotify-border/40 flex items-center gap-1.5">
        <Disc size={16} weight="fill" className="text-spotify-green animate-spin-slow" />
        <span>Create Album (Draft Mode)</span>
      </h3>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="block text-[10px] font-extrabold text-spotify-text-muted uppercase tracking-widest pl-1">
            Album Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Midnight Memories"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-spotify-mid-dark border border-transparent rounded-full px-4 py-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-spotify-green focus:bg-spotify-surface transition placeholder-spotify-text-muted"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-[10px] font-extrabold text-spotify-text-muted uppercase tracking-widest pl-1">
              Cover Art URL (Optional)
            </label>
            <input
              type="url"
              placeholder="https://example.com/cover.jpg"
              value={coverArtUrl}
              onChange={(e) => setCoverArtUrl(e.target.value)}
              className="w-full bg-spotify-mid-dark border border-transparent rounded-full px-4 py-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-spotify-green focus:bg-spotify-surface transition placeholder-spotify-text-muted"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[10px] font-extrabold text-spotify-text-muted uppercase tracking-widest pl-1">
              Release Date (Optional)
            </label>
            <input
              type="date"
              value={releaseDate}
              onChange={(e) => setReleaseDate(e.target.value)}
              className="w-full bg-spotify-mid-dark border border-transparent rounded-full px-4 py-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-spotify-green focus:bg-spotify-surface transition text-spotify-text-highlight"
            />
          </div>
        </div>

        {error && (
          <div className="p-3 bg-red-955/20 border border-red-900/40 rounded-lg text-xs text-red-400 font-semibold leading-relaxed">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-spotify-green hover:bg-spotify-green-hover text-black py-3.5 rounded-full transition-all duration-200 text-xs uppercase tracking-widest font-black disabled:opacity-40 hover:scale-[1.01] active:scale-99 shadow-spotify-medium cursor-pointer"
        >
          {loading ? "Creating Draft..." : "Create Album Draft"}
        </button>
      </form>
    </div>
  );
}
