import LandingNav from "./landing/LandingNav";
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { useUser } from "../context/UserContext";
import { CaretLeft, HouseLine, User, SignOut, SignIn } from "@phosphor-icons/react";
import UpgradeButton from "./payment/UpgradeButton";

export interface Breadcrumb {
  label: string;
  path?: string;
}

interface NavbarProps {
  landing?: boolean;
  backPath?: string;
  breadcrumbs?: Breadcrumb[];
  actions?: React.ReactNode;
}

export default function Navbar({ landing, backPath, breadcrumbs, actions }: NavbarProps) {
  const { isAuthenticated, isLoading, loginWithRedirect, logout } = useAuth0();
  const { dbUser } = useUser();
  const location = useLocation();

  const currentPath = location.pathname;
  if (landing) return <LandingNav />;

  return (
    <nav className="w-full bg-spotify-black/80 backdrop-blur-md border-b border-spotify-border/40 px-6 py-3.5 sticky top-0 z-40 flex justify-between items-center transition-all duration-300">
      {/* Left Section: Back Button, Brand Logo, and Breadcrumbs */}
      <div className="flex items-center gap-4">
        {backPath && (
          <Link
            to={backPath}
            aria-label="Go back"
            className="w-8 h-8 rounded-full bg-spotify-mid-dark text-spotify-text-muted hover:text-white flex items-center justify-center transition-all duration-200 active:scale-95 shadow-spotify-medium"
          >
            <CaretLeft size={18} weight="bold" />
          </Link>
        )}
        <Link 
          to="/" 
          className="text-2xl font-black text-spotify-green hover:scale-[1.02] active:scale-98 transition-all tracking-tighter flex items-center gap-1.5"
        >
          <span>AudioSaaS</span>
        </Link>

        {breadcrumbs && breadcrumbs.length > 0 && (
          <div className="flex items-center gap-2 text-xs font-semibold text-spotify-text-muted uppercase tracking-wider pl-2 border-l border-spotify-border/60">
            {breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={idx}>
                {idx > 0 && <span className="text-spotify-border">/</span>}
                {crumb.path ? (
                  <Link
                    to={crumb.path}
                    className="hover:text-white transition-colors duration-200"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-white font-bold">{crumb.label}</span>
                )}
              </React.Fragment>
            ))}
          </div>
        )}
      </div>

      {/* Right Section: Page-specific Actions, Plan Badge, and Session Controls */}
      <div className="flex gap-3 items-center">
        {actions && <div className="flex gap-2 items-center mr-1">{actions}</div>}

        {isAuthenticated && dbUser && (
          <div className="flex items-center gap-2">
            <UpgradeButton
              showOnlyIfFree={true}
              className="bg-spotify-green hover:bg-spotify-green-hover text-black px-4 py-2 rounded-full transition-all duration-300 text-xs font-extrabold shadow-spotify-medium cursor-pointer hover:scale-[1.03] active:scale-97 uppercase tracking-wider"
            />
            {(() => {
              const tier = dbUser.tier;
              let badgeStyles = "bg-spotify-green/10 border border-spotify-green/25 text-spotify-green hover:bg-spotify-green/20";
              if (tier === "FREE") {
                badgeStyles = "bg-spotify-mid-dark border border-spotify-border/85 text-spotify-text-muted hover:text-white hover:bg-spotify-surface-hover/80";
              } else if (tier === "LITE") {
                badgeStyles = "bg-cyan-500/10 border border-cyan-500/25 text-cyan-400 hover:bg-cyan-500/20";
              } else if (tier === "PRO") {
                badgeStyles = "bg-amber-500/10 border border-amber-500/25 text-amber-400 hover:bg-amber-500/20";
              }

              return (
                <Link
                  to="/pricing"
                  className={`text-[12px] font-black px-3.5 py-1.5 rounded-full uppercase tracking-widest transition-all duration-200 cursor-pointer shadow-spotify-medium ${badgeStyles}`}
                >
                  {tier}
                </Link>
              );
            })()}
          </div>
        )}

        {isLoading ? (
          <span className="text-spotify-text-muted text-xs font-extrabold animate-pulse uppercase tracking-[0.15em]">
            Syncing...
          </span>
        ) : isAuthenticated ? (
          <div className="flex items-center gap-2">
            {currentPath !== "/dashboard" && (
              <Link
                to="/dashboard"
                className="bg-spotify-mid-dark hover:bg-spotify-surface-hover hover:text-white text-spotify-text-muted px-4 py-2 rounded-full transition-all duration-200 text-xs font-extrabold hover:scale-[1.03] active:scale-97 flex items-center gap-1.5 uppercase tracking-wider"
              >
                <HouseLine size={14} weight="bold" />
                <span>Studio</span>
              </Link>
            )}
            {currentPath !== "/profile" && (
              <Link
                to="/profile"
                className="bg-spotify-mid-dark hover:bg-spotify-surface-hover hover:text-white text-spotify-text-muted px-4 py-2 rounded-full transition-all duration-200 text-xs font-extrabold hover:scale-[1.03] active:scale-97 flex items-center gap-1.5 uppercase tracking-wider"
              >
                <User size={14} weight="bold" />
                <span>Profile</span>
              </Link>
            )}
            <button
              onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}
              className="bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 border border-red-500/10 px-4 py-2 rounded-full transition-all duration-200 text-xs font-extrabold hover:scale-[1.03] active:scale-97 flex items-center gap-1.5 uppercase tracking-wider cursor-pointer"
            >
              <SignOut size={14} weight="bold" />
              <span>Log Out</span>
            </button>
          </div>
        ) : (
          <button
            onClick={() => loginWithRedirect()}
            className="bg-white hover:bg-spotify-text-highlight text-spotify-black px-5 py-2 rounded-full transition-all duration-200 text-xs font-extrabold hover:scale-[1.03] active:scale-97 flex items-center gap-1.5 uppercase tracking-wider cursor-pointer"
          >
            <SignIn size={14} weight="bold" />
            <span>Sign In</span>
          </button>
        )}
      </div>
    </nav>
  );
}
