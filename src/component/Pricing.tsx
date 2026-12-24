import { useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import Vinyl from "./landing/Vinyl";
import "./Pricing.css";
import PublicHeader from "./PublicHeader";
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
      description: "Start with the basics.",
      benefits: [
        "3 playlists",
        "15 tracks per playlist",
        "Public playlists only",
        "1 manager per artist",
      ],
      buttonText: "Downgrade to Free",
    },
    {
      id: "LITE",
      name: "Lite",
      price: "$5",
      period: "/ month",
      description: "For growing creators.",
      benefits: [
        "20 playlists",
        "100 tracks per playlist",
        "Public and private playlists",
        "2 managers per artist",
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
        "Unlimited playlists",
        "Unlimited tracks per playlist",
        "Public and private playlists",
        "5 managers per artist",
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
          `${baseUrl}/payment/checkout`,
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
          `${baseUrl}/payment/portal`,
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
    <div className="pricing vinyl-surface">
      <div className="vinyl-backdrop" aria-hidden="true">
        <Vinyl />
      </div>
      <PublicHeader />
      <main>
        <header className="text-center">
          <h1 className="leading-[1.07] font-extrabold tracking-[-0.059em]">
            Choose your <span className="text-spotify-green">plan.</span>
          </h1>
          <p className="text-sm text-[#c4c9c5] sm:text-base">
            Upgrade or downgrade anytime.
          </p>
        </header>

        {error && (
          <p role="alert" className="mx-auto mb-6 max-w-lg rounded-xl bg-red-950/50 p-4 text-center text-sm text-red-200">
            {error}
          </p>
        )}

        <div className="plan-grid">
          {plans.map((plan, index) => {
            const isCurrent = plan.id === currentTier;
            const isLoading = loadingPlan === plan.id;

            return (
              <article
                key={plan.id}
                aria-labelledby={plan.id}
                data-current={isCurrent}
              >
                <div className="flex items-center justify-between">
                  <h2 id={plan.id} className="text-2xl font-extrabold tracking-tight">
                    {plan.name}
                  </h2>
                  <div aria-hidden="true" className="flex -space-x-6">
                    {Array.from({ length: index + 1 }, (_, i) => (
                      <span key={i} className="dock-record ring-1 ring-white/15" />
                    ))}
                  </div>
                </div>
                <p className="mt-2 text-sm text-spotify-text-muted">{plan.description}</p>
                <p className="plan-price flex items-baseline gap-2">
                  <span className="text-5xl font-extrabold tracking-tighter">{plan.price}</span>
                  <span className="text-sm text-spotify-text-highlight">{plan.period}</span>
                </p>
                <ul className="border-t border-white/10">
                  {plan.benefits.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-2.5 text-sm font-medium text-neutral-200">
                      <Check aria-hidden size={16} weight="bold" className="mt-0.5 shrink-0 text-spotify-green" />
                      {benefit}
                    </li>
                  ))}
                </ul>
                <button
                  disabled={isCurrent || loadingPlan !== null}
                  aria-busy={isLoading}
                  onClick={() => handlePlanSelection(plan.id)}
                  className={`min-h-12 rounded-full text-sm font-extrabold motion-safe:transition-colors motion-safe:duration-200 ${
                    isCurrent
                      ? "bg-white/5 text-spotify-green"
                      : "bg-white text-black enabled:hover:bg-spotify-green disabled:opacity-60"
                  }`}
                >
                  {isCurrent ? "Current plan" : isLoading ? "Processing…" : plan.buttonText}
                </button>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}
