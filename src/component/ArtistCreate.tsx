import React, { useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { authenticatedFetch } from "../utils/authenticatedFetch";
import { getApiBaseUrl } from "../utils/api";
import { getErrorMessage } from "../utils/getErrorMessage";
import { useUser } from "../context/UserContext";
import Navbar from "./Navbar";
import { UserPlus } from "@phosphor-icons/react";

type CreateArtistInput = {
  artistName: string;
  bio?: string;
};

const ArtistCreate = () => {
  const { getAccessTokenSilently } = useAuth0();
  const { refreshUser } = useUser();

  const [formData, setFormData] = useState<CreateArtistInput>({
    artistName: "",
    bio: "",
  });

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
        `${baseUrl}/api/artist`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            artistName: formData.artistName,
            bio: formData.bio || undefined,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create artist");
      }

      setStatus("Artist created successfully.");
      refreshUser();

      setFormData({
        artistName: "",
        bio: "",
      });
    } catch (error: unknown) {
      setStatus(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-spotify-black text-spotify-text-base pb-36 font-spotify-ui select-none">
      <Navbar
        backPath="/dashboard"
        breadcrumbs={[{ label: "Create Artist" }]}
      />
      <div className="max-w-2xl mx-auto px-6 pt-4">

        <div className="bg-spotify-surface border border-spotify-border/40 p-6 rounded-xl shadow-spotify-heavy max-w-xl mx-auto">
          <h3 className="text-xs font-extrabold text-spotify-text-muted uppercase tracking-widest mb-6 pb-2 border-b border-spotify-border/40 flex items-center gap-1.5">
            <UserPlus size={16} weight="fill" className="text-spotify-green animate-pulse" />
            <span>Create Artist Profile</span>
          </h3>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="block text-[10px] font-extrabold text-spotify-text-muted uppercase tracking-widest pl-1">
                Artist Name
              </label>

              <input
                type="text"
                required
                minLength={2}
                maxLength={50}
                value={formData.artistName}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    artistName: e.target.value,
                  })
                }
                className="w-full bg-spotify-mid-dark border border-transparent rounded-2xl px-4 py-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-spotify-green focus:bg-spotify-surface transition placeholder-spotify-text-muted"
                placeholder="Enter artist name"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-extrabold text-spotify-text-muted uppercase tracking-widest pl-1">
                Bio
              </label>

              <textarea
                maxLength={500}
                rows={5}
                value={formData.bio}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    bio: e.target.value,
                  })
                }
                className="w-full bg-spotify-mid-dark border border-transparent rounded-2xl px-4 py-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-spotify-green focus:bg-spotify-surface transition placeholder-spotify-text-muted"
                placeholder="Artist bio..."
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-spotify-green hover:bg-spotify-green-hover text-black py-3.5 rounded-full transition-all duration-200 text-xs uppercase tracking-widest font-black disabled:opacity-40 hover:scale-[1.01] active:scale-99 shadow-spotify-medium cursor-pointer"
            >
              {loading ? "Creating..." : "Create Artist"}
            </button>
          </form>

          {status && (
            <div className="mt-6 p-3.5 bg-spotify-mid-dark border border-spotify-border/40 rounded-xl text-xs text-spotify-green font-bold uppercase tracking-wider text-center animate-pulse">
              {status}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ArtistCreate;
