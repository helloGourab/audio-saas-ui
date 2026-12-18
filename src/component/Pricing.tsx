import { useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import "./landing/landing.css";
import "./Pricing.css";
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
    <div className="landing pricing">
      <div className="sleeve">
        <Navbar landing />
        <main className="mx-auto max-w-[1100px] pt-[clamp(1rem,4svh,5rem)] pb-40 md:pb-36">
          <header className="mb-8 text-center sm:mb-11">
            <h1 className="text-[clamp(2rem,5vw,4.5rem)] leading-[1.1] font-extrabold tracking-[-0.06em]">
              Choose your <span className="text-spotify-green">plan.</span>
            </h1>
            <p className="mt-4 text-sm text-spotify-text-highlight sm:text-base">
              Upgrade or downgrade anytime.
            </p>
          </header>

          {error && (
            <p role="alert" className="mx-auto mb-6 max-w-lg rounded-xl bg-red-950/50 p-4 text-center text-sm text-red-200">
              {error}
            </p>
          )}

          <div className="mx-auto grid max-w-md gap-4 md:max-w-none md:grid-cols-3 lg:gap-6">
            {plans.map((plan, index) => {
              const isCurrent = plan.id === currentTier;
              const isLoading = loadingPlan === plan.id;

              return (
                <article
                  key={plan.id}
                  aria-labelledby={plan.id}
                  className={`flex flex-col rounded-3xl border p-5 shadow-lg sm:p-7 md:p-4 lg:p-7 xl:p-8 ${
                    isCurrent
                      ? "border-spotify-green/60 bg-linear-to-b from-[#192b20] to-[#181a19]"
                      : "border-white/10 bg-linear-to-b from-[#262626] to-[#1a1a1a]"
                  }`}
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
                  <p className="mt-2 text-sm text-spotify-text-muted md:max-lg:min-h-10">{plan.description}</p>
                  <p className="plan-price mt-6 flex items-baseline gap-2">
                    <span className="text-5xl font-extrabold tracking-tighter">{plan.price}</span>
                    <span className="text-sm text-spotify-text-highlight">{plan.period}</span>
                  </p>
                  <ul className="my-6 flex-1 space-y-3 border-t border-white/10 pt-6">
                    {plan.benefits.map((benefit) => (
                      <li key={benefit} className="flex items-start gap-2.5 text-sm md:max-lg:text-[13px] font-medium text-neutral-200">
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
    </div>
  );
}
