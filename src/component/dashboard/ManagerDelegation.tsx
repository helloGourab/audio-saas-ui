import Artwork from "../landing/Artwork";
import React, { useEffect, useEffectEvent, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { authenticatedFetch } from "../../utils/authenticatedFetch";
import { getApiBaseUrl } from "../../utils/api";
import { getErrorMessage } from "../../utils/getErrorMessage";
import UpgradeModal from "../payment/UpgradeModal";
import type { ArtistProfile } from "../../types/track";
import { UserPlus } from "@phosphor-icons/react";

export interface Manager {
  id: string; // Auth0 sub
  email: string;
  displayName: string;
}

interface ManagerDelegationProps {
  artistProfile: ArtistProfile;
}

export default function ManagerDelegation({
  artistProfile,
}: ManagerDelegationProps) {
  const { getAccessTokenSilently } = useAuth0();

  // Appoint manager state
  const [email, setEmail] = useState("");
  const [appointLoading, setAppointLoading] = useState(false);
  const [appointStatus, setAppointStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [upgradeModalMessage, setUpgradeModalMessage] = useState("");

  // List managers state
  const [managers, setManagers] = useState<Manager[]>([]);
  const [listLoading, setListLoading] = useState(false);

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
        `${baseUrl}/artist/${artistProfile.id}/managers`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email: email.trim() }),
        },
      );

      const data = await response.json();

      if (response.status === 402) {
        setUpgradeModalMessage(
          data.error || "This action requires an upgraded plan.",
        );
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

      fetchManagers();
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
        `${baseUrl}/artist/${artistProfile.id}/managers`,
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
    if (
      !window.confirm(
        "Are you sure you want to revoke management access for this user?",
      )
    ) {
      return;
    }

    setRevokingId(managerId);
    try {
      const baseUrl = getApiBaseUrl();
      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/artist/${artistProfile.id}/managers/${managerId}`,
        {
          method: "DELETE",
        },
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

  const load = useEffectEvent(fetchManagers);
  useEffect(() => {
    load();
  }, [artistProfile.id]);
  return (
    <div>
      <h2>Managers</h2>
      <p>
        Give someone access to manage tracks and albums for{" "}
        {artistProfile.artistName}.
      </p>
      <form className="invite" onSubmit={handleAppoint}>
        <input
          required
          type="email"
          aria-label="Manager email"
          placeholder="Manager email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button className="pill" disabled={appointLoading}>
          <UserPlus size={18} />
          {appointLoading ? "Adding…" : "Grant access"}
        </button>
      </form>
      {appointStatus && <p role="status">{appointStatus.message}</p>}
      {listLoading ? (
        <div className="bones" role="status" aria-label="Loading managers" />
      ) : listError ? (
        <p role="alert">{listError}</p>
      ) : !managers.length ? (
        <p>Only you manage this artist.</p>
      ) : (
        managers.map((m) => (
          <div className="person" key={m.id}>
            <Artwork
              artist
              name={m.displayName || m.email}
              className="size-10 rounded-full"
            />
            <div>
              <strong>{m.displayName}</strong>
              <small>{m.email}</small>
            </div>
            <button
              className="pill"
              disabled={!!revokingId}
              onClick={() => handleRevoke(m.id)}
            >
              {revokingId === m.id ? "Removing…" : "Remove"}
            </button>
          </div>
        ))
      )}
      <UpgradeModal
        isOpen={upgradeModalOpen}
        onClose={() => setUpgradeModalOpen(false)}
        message={upgradeModalMessage}
      />
    </div>
  );
}
