import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { CaretDown, User, SignOut } from "@phosphor-icons/react";
import { useUser } from "../../context/UserContext";
import UpgradeButton from "../payment/UpgradeButton";

export default function LandingNav() {
  const { isAuthenticated, isLoading, loginWithRedirect, logout } = useAuth0();
  const { dbUser } = useUser();
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function close(e: Event) {
      if (menu.current && !menu.current.contains(e.target as Node))
        menu.current.open = false;
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
    };
  }, []);
  const upgrade = (
    <UpgradeButton
      showOnlyIfFree
      className="py-3 gap-2 text-spotify-green hover:text-white"
    />
  );
  return (
    <nav className="relative z-20 flex items-center justify-between h-20 sm:h-24 text-sm font-bold">
      <Link
        to="/"
        className="flex items-center gap-2 text-spotify-green text-xl sm:text-2xl font-extrabold tracking-tighter"
      >
        <svg
          aria-hidden
          width="34"
          height="36"
          viewBox="0 0 34 36"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
        >
          <path d="M3 16v5M10 10v17M17 3v30M24 8v18M31 14v7" />
        </svg>
        AudioSaaS
      </Link>
      {!isLoading &&
        (isAuthenticated ? (
          <div className="flex items-center gap-6">
            <Link
              className="hidden sm:block hover:text-spotify-green"
              to="/dashboard"
            >
              Studio
            </Link>
            <div className="hidden sm:contents">{upgrade}</div>
            <details
              className="relative"
              ref={menu}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.currentTarget.open = false;
                  e.currentTarget.querySelector("summary")?.focus();
                }
              }}
            >
              <summary
                aria-label="Account"
                className="flex items-center gap-2 rounded-full bg-neutral-800 p-3 cursor-pointer"
              >
                <User size={20} />
                <CaretDown />
              </summary>
              <div className="absolute end-0 top-full mt-2 w-52 rounded-2xl bg-neutral-800 p-4 shadow-xl grid [&>a]:py-3 [&>a]:hover:text-spotify-green">
                {dbUser && (
                  <Link className="text-neutral-300 text-xs" to="/pricing">
                    {dbUser.tier} plan
                  </Link>
                )}
                <Link className="sm:hidden" to="/dashboard">
                  Studio
                </Link>
                <div className="sm:hidden">{upgrade}</div>
                <Link to="/profile">Profile</Link>
                <button
                  className="flex gap-2 items-center py-3 hover:text-red-300"
                  onClick={() =>
                    logout({
                      logoutParams: { returnTo: window.location.origin },
                    })
                  }
                >
                  <SignOut size={18} />
                  Log Out
                </button>
              </div>
            </details>
          </div>
        ) : (
          <button
            onClick={() => loginWithRedirect()}
            className="rounded-full bg-white text-black px-6 py-3 sm:px-8 font-extrabold hover:bg-spotify-green transition-colors"
          >
            Sign In
          </button>
        ))}
    </nav>
  );
}
