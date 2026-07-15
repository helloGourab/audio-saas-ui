import React, { useState, useEffect } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { getApiBaseUrl } from "../utils/api";
import { getErrorMessage } from "../utils/getErrorMessage";
import { useUser } from "../context/UserContext";
import Navbar from "./Navbar";
import UpgradeButton from "./payment/UpgradeButton";
import ApiKeyManager from "./dashboard/ApiKeyManager";

const Profile = () => {
  const { getAccessTokenSilently, logout } = useAuth0();
  const { dbUser, refreshUser } = useUser();
  
  const [formData, setFormData] = useState({
    displayName: "",
    email: "",
  });

  useEffect(() => {
    if (dbUser) {
      setFormData({
        displayName: dbUser.displayName || "",
        email: dbUser.email || "",
      });
    }
  }, [dbUser]);
  const [status, setStatus] = useState<{ type: "success" | "error" | "loading"; message: string } | null>(null);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ type: "loading", message: "Updating profile details..." });

    try {
      const token = await getAccessTokenSilently();
      const baseUrl = getApiBaseUrl();
      const response = await fetch(
        `${baseUrl}/api/user`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(formData),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Update failed");
      }

      setStatus({ type: "success", message: "Profile updated successfully!" });
      refreshUser();
      setTimeout(() => setStatus(null), 4000);
    } catch (error: unknown) {
      setStatus({ type: "error", message: getErrorMessage(error) });
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you absolutely sure? This will delete your profile, artist data, and all related content. This action cannot be undone.",
    );

    if (!confirmed) return;

    setStatus({ type: "loading", message: "Deleting account..." });

    try {
      const token = await getAccessTokenSilently();
      const baseUrl = getApiBaseUrl();
      const response = await fetch(
        `${baseUrl}/api/user`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) throw new Error("Failed to delete account");

      // Log out user and redirect to home after successful deletion
      logout({ logoutParams: { returnTo: window.location.origin } });
    } catch (error: unknown) {
      console.error(error);
      setStatus({ type: "error", message: `Error deleting account: ${getErrorMessage(error)}` });
    }
  };

  return (
    <div className="min-h-screen bg-spotify-black text-spotify-text-base pb-36 font-spotify-ui select-none">
      <Navbar backPath="/dashboard" breadcrumbs={[{ label: "User Profile" }]} />
      <div className="max-w-2xl mx-auto px-6 pt-6">

        {/* Content Container */}
        <div className="bg-spotify-surface border border-spotify-border/40 rounded-2xl p-8 shadow-spotify-heavy space-y-8 relative overflow-hidden">
          <div>
            <h2 className="text-lg font-black text-white tracking-tight">Update Profile Details</h2>
            <p className="text-xs text-spotify-text-muted mt-1 font-semibold">
              Manage your display identity and account contact email.
            </p>
          </div>

          <form onSubmit={handleUpdate} className="space-y-5">
            <div className="space-y-1.5">
              <label className="block text-[10px] font-extrabold text-spotify-text-muted uppercase tracking-widest">
                Display Name
              </label>
              <input
                type="text"
                required
                className="w-full bg-spotify-mid-dark border border-transparent rounded-full px-4 py-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-spotify-green focus:bg-spotify-surface transition"
                value={formData.displayName}
                onChange={(e) =>
                  setFormData({ ...formData, displayName: e.target.value })
                }
              />
            </div>
            
            <div className="space-y-1.5">
              <label className="block text-[10px] font-extrabold text-spotify-text-muted uppercase tracking-widest">
                Account Email
              </label>
              <input
                type="email"
                required
                className="w-full bg-spotify-mid-dark border border-transparent rounded-full px-4 py-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-spotify-green focus:bg-spotify-surface transition"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
              />
            </div>

            <button
              type="submit"
              disabled={status?.type === "loading"}
              className="w-full bg-white hover:bg-spotify-text-highlight text-black font-extrabold py-3.5 rounded-full transition-all duration-200 text-xs uppercase tracking-widest cursor-pointer disabled:opacity-50 hover:scale-[1.01] active:scale-99 shadow-spotify-medium"
            >
              {status?.type === "loading" && status.message.includes("profile") ? "Updating..." : "Save Changes"}
            </button>
          </form>

          {/* Status Message Panel */}
          {status && status.type !== "loading" && (
            <div
              className={`p-4 rounded-xl text-xs font-semibold border text-center ${
                status.type === "success"
                  ? "bg-green-950/20 border-green-900/40 text-green-400"
                  : "bg-red-950/20 border-red-900/40 text-red-400"
              }`}
            >
              {status.message}
            </div>
          )}

          {status && status.type === "loading" && (
            <div className="p-4 rounded-xl text-xs font-semibold border border-spotify-border bg-spotify-mid-dark text-spotify-text-muted text-center animate-pulse">
              {status.message}
            </div>
          )}

          {/* Subscription & Billing Section */}
          <div className="mt-8 pt-8 border-t border-spotify-border/40 space-y-4">
            <div>
              <h2 className="text-lg font-black text-white tracking-tight">Subscription & Billing</h2>
              <p className="text-xs text-spotify-text-muted mt-1 font-semibold">
                Manage your payment tier, billing invoices, and premium features.
              </p>
            </div>

            <UpgradeButton className="w-full bg-spotify-green hover:bg-spotify-green-hover text-black py-3.5 rounded-full transition-all duration-200 text-xs uppercase tracking-widest font-black flex items-center justify-center gap-1.5 shadow-spotify-medium hover:scale-[1.01] active:scale-99 cursor-pointer" />
          </div>

          {/* API Keys Management Section */}
          <div className="mt-8 pt-8 border-t border-spotify-border/40">
            <ApiKeyManager />
          </div>

          {/* Danger Zone Panel */}
          <div className="mt-8 pt-8 border-t border-spotify-border/40">
            <div className="border border-red-900/20 bg-red-950/5 p-6 rounded-xl space-y-4">
              <div>
                <h3 className="text-xs font-extrabold text-red-400 uppercase tracking-widest">
                  Danger Zone
                </h3>
                <p className="text-[11px] text-spotify-text-muted mt-1 font-semibold leading-relaxed">
                  Once you delete your account, all uploaded tracks, albums, followers, and metadata will be permanently deleted. This action is irreversible.
                </p>
              </div>
              
              <button
                onClick={handleDelete}
                disabled={status?.type === "loading"}
                className="w-full bg-red-500/10 hover:bg-red-500/20 disabled:opacity-50 text-red-400 hover:text-red-300 border border-red-500/20 py-3 rounded-full transition-all duration-200 text-xs uppercase tracking-widest font-bold cursor-pointer hover:scale-[1.01] active:scale-99"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
