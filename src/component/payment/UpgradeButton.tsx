import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { useUser } from "../../context/UserContext";
import { authenticatedFetch } from "../../utils/authenticatedFetch";
import { getApiBaseUrl } from "../../utils/api";
import { getErrorMessage } from "../../utils/getErrorMessage";
import { Crown, CreditCard } from "@phosphor-icons/react";

interface UpgradeButtonProps {
  className?: string;
  showOnlyIfFree?: boolean;
}

export default function UpgradeButton({ className, showOnlyIfFree = false }: UpgradeButtonProps) {
  const { isAuthenticated, getAccessTokenSilently } = useAuth0();
  const { dbUser } = useUser();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isAuthenticated || !dbUser) {
    return null;
  }

  const isFree = dbUser.tier === "FREE";

  if (showOnlyIfFree && !isFree) {
    return null;
  }

  const handlePortalRedirect = async () => {
    setLoading(true);
    setError(null);

    try {
      const baseUrl = getApiBaseUrl();
      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/api/payment/portal`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to retrieve billing portal URL");
      }

      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error("No billing portal URL returned from server");
      }
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const defaultStyle = "bg-spotify-green hover:bg-spotify-green-hover text-black px-5 py-2.5 rounded-full transition-all duration-200 text-xs font-extrabold uppercase tracking-wider cursor-pointer shadow-spotify-medium flex items-center justify-center gap-1.5 hover:scale-[1.03] active:scale-97";
  const buttonStyle = className || defaultStyle;

  // Case A: User is on FREE and has no payment history (no stripeCustomerId)
  if (isFree && dbUser.stripeCustomerId === null) {
    return (
      <Link to="/pricing" className={`${buttonStyle} inline-flex items-center justify-center text-center gap-1.5`}>
        <Crown size={14} weight="fill" />
        <span>Upgrade</span>
      </Link>
    );
  }

  // Case B: User has a payment history (stripeCustomerId !== null) or wants to manage billing (when not FREE)
  const buttonText = isFree ? "Upgrade" : "Manage Billing & Invoices";
  const IconComponent = isFree ? Crown : CreditCard;

  return (
    <div className="relative inline-block w-full">
      <button
        onClick={handlePortalRedirect}
        disabled={loading}
        className={`${buttonStyle} disabled:opacity-50 inline-flex items-center justify-center w-full`}
      >
        <IconComponent size={14} weight="bold" className={loading ? "animate-spin" : ""} />
        <span>{loading ? "Opening Portal..." : buttonText}</span>
      </button>
      {error && (
        <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-red-950 border border-red-900/40 text-red-400 text-[10px] px-3 py-1.5 rounded-md shadow-spotify-heavy z-50 whitespace-nowrap font-semibold">
          {error}
        </div>
      )}
    </div>
  );
}
