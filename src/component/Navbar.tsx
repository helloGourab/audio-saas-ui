import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { useUser } from "../context/UserContext";
import { CaretLeft, SignIn, Compass, SquaresFour } from "@phosphor-icons/react";
import { MotionConfig } from "motion/react";
import BrandMark from "./BrandMark";
import NavTools, { Items, type Action } from "./NavTools";
import "./Navbar.css";

export interface Breadcrumb {
  label: string;
  path?: string;
}

interface NavbarProps {
  backPath?: string;
  breadcrumbs?: Breadcrumb[];
  actions?: Action[];
}

export default function Navbar(props: NavbarProps) {
  const { isAuthenticated, isLoading, loginWithRedirect } = useAuth0();
  const { key } = useLocation();
  if (isAuthenticated)
    return (
      <MotionConfig reducedMotion="user">
        <SignedInNav key={key} {...props} />
      </MotionConfig>
    );
  const { backPath, breadcrumbs } = props;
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

      <div className="flex gap-3 items-center">
        {isLoading ? (
          <span className="text-spotify-text-muted text-xs font-extrabold animate-pulse uppercase tracking-[0.15em]">
            Syncing...
          </span>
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

function SignedInNav({ backPath, actions = [] }: NavbarProps) {
  const { dbUser, activeProfile } = useUser();
  const artist = dbUser && activeProfile;
  const primary: Action[] = [
    { label: "Explore", icon: Compass, to: "/" },
    {
      label: artist ? "Studio" : "Dashboard",
      icon: SquaresFour,
      to: "/dashboard",
    },
  ];
  return (
    <nav aria-label="Main" className="app-nav">
      <div className="nav-inner">
        <div className="nav-brand">
          {backPath && (
            <Link aria-label="Go back" to={backPath}>
              <CaretLeft size={20} />
            </Link>
          )}
          <BrandMark />
        </div>
        <div className="nav-primary">
          <Items items={primary} />
        </div>
        <NavTools actions={actions} links={<Items items={primary} />} />
      </div>
    </nav>
  );
}
