import { useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import Navbar from "./Navbar";
import { useUser } from "../context/UserContext";
import { authenticatedFetch } from "../utils/authenticatedFetch";
import { getApiBaseUrl } from "../utils/api";
import { getErrorMessage } from "../utils/getErrorMessage";
import { Check } from "@phosphor-icons/react";

type PlanDetails = {
  id: "FREE" | "LITE" | "PRO";
  name: string;
  price: string;
  period: string;
  description: string;
  benefits: string[];
  buttonText: string;
};

export default function Pricing() {
  const { isAuthenticated, getAccessTokenSilently, loginWithRedirect } = useAuth0();
  const { dbUser } = useUser();
  const currentTier = dbUser?.tier || "FREE";

  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const plans: PlanDetails[] = [
    {
      id: "FREE",
      name: "Free",
      price: "$0",
      period: "/ month",
      description: "Get started with basic audio features.",
      benefits: [
        "Max Playlists: 3 playlists",
        "Max Tracks per Playlist: 15 tracks",
        "Playlist Privacy: Public only",
        "Max Managers per Artist: 1 manager",
      ],
      buttonText: "Downgrade to Free",
    },
    {
      id: "LITE",
      name: "Lite",
      price: "$5",
      period: "/ month",
      description: "Perfect for growing creators.",
      benefits: [
        "Max Playlists: 20 playlists",
        "Max Tracks per Playlist: 100 tracks",
        "Playlist Privacy: Public or Private",
        "Max Managers per Artist: 2 managers",
      ],
      buttonText: "Choose Lite",
    },
    {
      id: "PRO",
      name: "Pro",
      price: "$15",
      period: "/ month",
      description: "For professional producers.",
      benefits: [
        "Max Playlists: Unlimited",
        "Max Tracks per Playlist: Unlimited",
        "Playlist Privacy: Public or Private",
        "Max Managers per Artist: 5 managers",
      ],
      buttonText: "Choose Pro",
    },
  ];

  const handlePlanSelection = async (planId: "FREE" | "LITE" | "PRO") => {
    if (!isAuthenticated) {
      loginWithRedirect({ appState: { returnTo: "/pricing" } });
      return;
    }

    setLoadingPlan(planId);
    setError(null);

    try {
      const baseUrl = getApiBaseUrl();
      let responseUrl = "";

      if (currentTier === "FREE") {
        // Case 1: First-time subscriber or resubscribing (Stripe Checkout)
        const response = await authenticatedFetch(
          getAccessTokenSilently,
          `${baseUrl}/api/payment/checkout`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ tier: planId }),
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Checkout session creation failed");
        }

        responseUrl = data.url;
      } else {
        // Case 2: Active subscriber mutating plan (Stripe Customer Portal)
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
          throw new Error(data.error || "Billing portal session creation failed");
        }

        responseUrl = data.url;
      }

      if (responseUrl) {
        window.location.href = responseUrl;
      } else {
        throw new Error("No redirection URL returned from server");
      }
    } catch (err: unknown) {
      setError(getErrorMessage(err));
      setLoadingPlan(null);
    }
  };

  return (
    <div className="min-h-screen bg-spotify-black text-spotify-text-base pb-36 font-spotify-ui select-none">
      <Navbar backPath="/dashboard" breadcrumbs={[{ label: "Pricing Tiers" }]} />

      <div className="max-w-4xl mx-auto px-6 pt-6">
        <div className="text-center space-y-3 mb-12">
          <h1 className="text-3xl md:text-4xl font-black text-white tracking-tighter">Choose Your Plan</h1>
          <p className="text-xs font-bold text-spotify-text-muted max-w-sm mx-auto leading-relaxed uppercase tracking-wider">
            Select the tier that fits your music needs. Upgrade or downgrade anytime.
          </p>
        </div>

        {error && (
          <div className="mb-8 p-3.5 rounded-xl text-xs font-semibold border border-red-900/40 bg-red-950/20 text-red-400 text-center max-w-md mx-auto animate-fade-in">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {plans.map((plan) => {
            const isCurrent = plan.id === currentTier;
            const isLoading = loadingPlan === plan.id;

            return (
              <div
                key={plan.id}
                className={`flex flex-col bg-spotify-surface rounded-2xl p-6 shadow-spotify-heavy relative overflow-hidden border transition-all duration-300 ${
                  isCurrent
                    ? "border-spotify-green ring-1 ring-spotify-green/20 scale-[1.02]"
                    : "border-spotify-border/40 hover:border-spotify-border hover:scale-[1.01]"
                }`}
              >
                {isCurrent && (
                  <span className="absolute top-4 right-4 bg-spotify-green/10 text-spotify-green text-[9px] font-black px-2.5 py-1 rounded-full border border-spotify-green/20 uppercase tracking-widest">
                    Current Plan
                  </span>
                )}

                <div className="space-y-2 mb-6">
                  <h3 className="text-base font-black text-white uppercase tracking-wider">{plan.name}</h3>
                  <p className="text-xs text-spotify-text-muted leading-relaxed font-semibold min-h-[36px]">
                    {plan.description}
                  </p>
                  <div className="flex items-baseline gap-1 pt-1">
                    <span className="text-4xl font-black text-white tracking-tight">{plan.price}</span>
                    <span className="text-[11px] text-spotify-text-muted font-bold font-mono">{plan.period}</span>
                  </div>
                </div>

                {/* Benefits List */}
                <ul className="space-y-3.5 mb-8 flex-1 border-t border-spotify-border/40 pt-5">
                  {plan.benefits.map((benefit, idx) => (
                    <li key={idx} className="flex gap-2 text-xs text-spotify-text-highlight font-semibold leading-normal">
                      <span className="text-spotify-green flex-shrink-0 mt-0.5">
                        <Check size={14} weight="bold" />
                      </span>
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>

                {/* Action Button */}
                <button
                  disabled={isCurrent || loadingPlan !== null}
                  onClick={() => handlePlanSelection(plan.id)}
                  className={`w-full py-3.5 rounded-full transition-all duration-200 text-xs font-black uppercase tracking-wider cursor-pointer disabled:opacity-50 hover:scale-[1.03] active:scale-97 shadow-spotify-medium ${
                    isCurrent
                      ? "bg-spotify-mid-dark text-spotify-text-muted cursor-not-allowed border border-spotify-border/60"
                      : "bg-white hover:bg-spotify-text-highlight text-black"
                  }`}
                >
                  {isCurrent
                    ? "Your Current Plan"
                    : isLoading
                    ? "Processing..."
                    : plan.buttonText}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
