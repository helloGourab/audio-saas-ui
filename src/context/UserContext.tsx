import React, { createContext, useContext, useState, useEffect } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { getApiBaseUrl } from "../utils/api";
import { getErrorMessage } from "../utils/getErrorMessage";
import type { DbUser } from "../types/track";

interface UserContextType {
  dbUser: DbUser | null;
  activeProfile: DbUser["artistProfile"] | null;
  isOwner: boolean;
  loading: boolean;
  error: string | null;
  refreshUser: () => Promise<void>;
  setActiveProfile: (profile: DbUser["artistProfile"] | null) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, getAccessTokenSilently, isLoading: isAuthLoading, logout } = useAuth0();
  const [dbUser, setDbUser] = useState<DbUser | null>(null);
  const [activeProfile, setActiveProfile] = useState<DbUser["artistProfile"] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUserData = async () => {
    if (!isAuthenticated) {
      setDbUser(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const token = await getAccessTokenSilently();
      const baseUrl = getApiBaseUrl();
      const response = await fetch(`${baseUrl}/api/user/`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "ngrok-skip-browser-warning": "true",
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to load profile (status: ${response.status})`);
      }

      const data = await response.json();
      setDbUser(data);
    } catch (err: unknown) {
      const errorMessage = getErrorMessage(err);
      setError(errorMessage);
      setDbUser(null);

      const isAuthError =
        errorMessage.toLowerCase().includes("consent_required") ||
        errorMessage.toLowerCase().includes("consent required") ||
        errorMessage.toLowerCase().includes("login_required") ||
        errorMessage.toLowerCase().includes("login required") ||
        errorMessage.toLowerCase().includes("interaction_required");

      if (isAuthError) {
        console.warn("Auth0 session expired or requires consent. Triggering automatic logout.");
        logout({ logoutParams: { returnTo: window.location.origin } });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthLoading) {
      fetchUserData();
    }
  }, [isAuthenticated, isAuthLoading]);

  // Synchronize activeProfile when dbUser loads/changes
  useEffect(() => {
    if (!dbUser) {
      setActiveProfile(null);
      return;
    }

    const allSelectable = [
      ...(dbUser.artistProfile ? [dbUser.artistProfile] : []),
      ...(dbUser.managedProfiles || []),
    ];

    const isValid = activeProfile && allSelectable.some((p) => p.id === activeProfile.id);
    if (!isValid) {
      if (dbUser.artistProfile) {
        setActiveProfile(dbUser.artistProfile);
      } else if (dbUser.managedProfiles && dbUser.managedProfiles.length > 0) {
        setActiveProfile(dbUser.managedProfiles[0]);
      } else {
        setActiveProfile(null);
      }
    }
  }, [dbUser]);

  const isOwner = !!(
    dbUser?.artistProfile &&
    activeProfile &&
    dbUser.artistProfile.id === activeProfile.id
  );

  return (
    <UserContext.Provider
      value={{
        dbUser,
        activeProfile,
        isOwner,
        loading,
        error,
        refreshUser: fetchUserData,
        setActiveProfile,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
};
