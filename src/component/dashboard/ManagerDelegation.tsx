import React, { useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { authenticatedFetch } from "../../utils/authenticatedFetch";
import { getApiBaseUrl } from "../../utils/api";
import { getErrorMessage } from "../../utils/getErrorMessage";
import UpgradeModal from "../payment/UpgradeModal";
import type { ArtistProfile } from "../../types/track";
import { UserPlus, Users, CaretDown, CaretUp } from "@phosphor-icons/react";

export interface Manager {
  id: string; // Auth0 sub
  email: string;
  displayName: string;
}

interface ManagerDelegationProps {
  artistProfile: ArtistProfile;
}

export default function ManagerDelegation({ artistProfile }: ManagerDelegationProps) {
  const { getAccessTokenSilently } = useAuth0();

  // Appoint manager state
  const [email, setEmail] = useState("");
  const [appointLoading, setAppointLoading] = useState(false);
  const [appointStatus, setAppointStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [upgradeModalMessage, setUpgradeModalMessage] = useState("");

  // List managers state
  const [managers, setManagers] = useState<Manager[]>([]);
  const [listLoading, setListLoading] = useState(false);
  const [showList, setShowList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);

  // Revoke state
  const [revokingId, setRevokingId] = useState<string | null>(null);

  // Call API to appoint a manager
  const handleAppoint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setAppointLoading(true);
    setAppointStatus(null);

    try {
      const baseUrl = getApiBaseUrl();
      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/api/artist/${artistProfile.id}/managers`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email: email.trim() }),
        }
      );

      const data = await response.json();

      if (response.status === 402) {
        setUpgradeModalMessage(data.error || "This action requires an upgraded plan.");
        setUpgradeModalOpen(true);
        return;
      }

      if (!response.ok) {
        throw new Error(data.error || "Failed to appoint manager");
      }

      setAppointStatus({
        type: "success",
        message: "Manager appointed successfully.",
      });
      setEmail("");
      
      if (showList) {
        fetchManagers();
      }
    } catch (err: unknown) {
      setAppointStatus({
        type: "error",
        message: getErrorMessage(err),
      });
    } finally {
      setAppointLoading(false);
    }
  };

  // Call API to retrieve managers
  const fetchManagers = async () => {
    setListLoading(true);
    setListError(null);
    try {
      const baseUrl = getApiBaseUrl();
      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/api/artist/${artistProfile.id}/managers`
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to fetch managers list");
      }

      const data = await response.json();
      setManagers(data || []);
    } catch (err: unknown) {
      setListError(getErrorMessage(err));
    } finally {
      setListLoading(false);
    }
  };

  // Call API to revoke manager access
  const handleRevoke = async (managerId: string) => {
    if (!window.confirm("Are you sure you want to revoke management access for this user?")) {
      return;
    }

    setRevokingId(managerId);
    try {
      const baseUrl = getApiBaseUrl();
      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/api/artist/${artistProfile.id}/managers/${managerId}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to revoke manager access");
      }

      setManagers((prev) => prev.filter((m) => m.id !== managerId));
    } catch (err: unknown) {
      alert(`Revocation failed: ${getErrorMessage(err)}`);
    } finally {
      setRevokingId(null);
    }
  };

  const toggleShowList = () => {
    const nextShow = !showList;
    setShowList(nextShow);
    if (nextShow) {
      fetchManagers();
    }
  };

  return (
    <div className="bg-spotify-surface border border-spotify-border/40 rounded-xl p-6 shadow-spotify-heavy space-y-6 font-spotify-ui select-none">
      <div>
        <h3 className="text-xs font-extrabold text-spotify-text-muted uppercase tracking-widest flex items-center gap-1.5">
          <Users size={16} weight="fill" className="text-spotify-green" />
          <span>Manager Delegation</span>
        </h3>
        <p className="text-xs text-spotify-text-muted mt-1 font-semibold">
          Appoint other users by email to help manage tracks and albums for your profile.
        </p>
      </div>

      {/* Appoint Form */}
      <form onSubmit={handleAppoint} className="space-y-3">
        <label className="block text-[10px] font-extrabold text-spotify-text-muted uppercase tracking-widest">
          Appoint a New Manager
        </label>
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="manager-email@example.com"
              className="w-full bg-spotify-mid-dark border border-transparent rounded-full py-3.5 pl-11 pr-5 text-sm text-white focus:outline-none focus:ring-1 focus:ring-spotify-green focus:bg-spotify-surface transition duration-200"
            />
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-spotify-text-muted">
              <UserPlus size={18} weight="bold" />
            </span>
          </div>
          <button
            type="submit"
            disabled={appointLoading}
            className="bg-white hover:bg-spotify-text-highlight text-black font-extrabold px-6 py-3.5 rounded-full transition-all duration-200 text-xs uppercase tracking-widest cursor-pointer disabled:opacity-50 hover:scale-[1.03] active:scale-97 shadow-spotify-medium"
          >
            {appointLoading ? "Appointing..." : "Grant Access"}
          </button>
        </div>

        {appointStatus && (
          <div
            className={`p-3.5 rounded-xl text-xs font-semibold border leading-relaxed ${
              appointStatus.type === "success"
                ? "bg-green-950/20 border-green-900/40 text-green-400"
                : "bg-red-950/20 border-red-900/40 text-red-400"
            }`}
          >
            {appointStatus.message}
          </div>
        )}
      </form>

      {/* Managers List Toggle & Panel */}
      <div className="border-t border-spotify-border/40 pt-4 space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-[10px] font-extrabold text-spotify-text-muted uppercase tracking-widest">Delegated Managers</span>
          <button
            type="button"
            onClick={toggleShowList}
            className="text-xs text-spotify-green hover:underline font-extrabold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
          >
            <span>{showList ? "Hide List" : "View List"}</span>
            {showList ? <CaretUp size={12} weight="bold" /> : <CaretDown size={12} weight="bold" />}
          </button>
        </div>

        {showList && (
          <div className="bg-spotify-mid-dark/60 rounded-xl border border-spotify-border/40 p-3 min-h-[50px] space-y-2">
            {listLoading && managers.length === 0 && (
              <p className="text-xs text-spotify-text-muted font-bold uppercase tracking-widest animate-pulse py-4 text-center">Loading managers list...</p>
            )}

            {listError && (
              <p className="text-xs text-red-400 font-semibold text-center py-4">Error: {listError}</p>
            )}

            {!listLoading && !listError && managers.length === 0 && (
              <p className="text-xs text-spotify-text-muted font-semibold italic text-center py-4">No managers delegated yet.</p>
            )}

            {managers.length > 0 && (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {managers.map((m) => (
                  <div
                    key={m.id}
                    className="flex justify-between items-center bg-spotify-surface border border-spotify-border/40 p-3 rounded-xl text-xs hover:bg-spotify-surface-hover/20 transition duration-150"
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="font-extrabold text-white">{m.displayName || "No Name"}</span>
                      <span className="text-[10px] text-spotify-text-muted font-bold font-mono">{m.email}</span>
                    </div>
                    <button
                      type="button"
                      disabled={revokingId === m.id}
                      onClick={() => handleRevoke(m.id)}
                      className="bg-red-500/10 hover:bg-red-500/20 disabled:opacity-50 text-red-400 hover:text-red-300 border border-red-500/20 px-3.5 py-1.5 rounded-full transition-all duration-200 text-[10px] font-black uppercase tracking-wider cursor-pointer"
                    >
                      {revokingId === m.id ? "Revoking..." : "Revoke Access"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <UpgradeModal
        isOpen={upgradeModalOpen}
        onClose={() => setUpgradeModalOpen(false)}
        message={upgradeModalMessage}
      />
    </div>
  );
}
