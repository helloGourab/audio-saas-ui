import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { CreditCard, MagnifyingGlass, User } from "@phosphor-icons/react";
import "./MobileNav.css";

export default function MobileNav() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, loginWithRedirect } = useAuth0();
  const [keyboard, setKeyboard] = useState(false);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    // Account for pinch zoom when measuring space taken by the keyboard.
    const measure = () => {
      setKeyboard(window.innerHeight - viewport.height * viewport.scale > 100);
    };

    measure();
    viewport.addEventListener("resize", measure);
    return () => viewport.removeEventListener("resize", measure);
  }, []);

  function search() {
    navigate("/", { replace: pathname === "/", state: { openSearch: true } });
  }

  return (
    <nav aria-label="Quick navigation" className="mobile-nav" hidden={keyboard}>
      <NavLink to="/pricing" aria-label="Plans and billing">
        <CreditCard size={25} />
      </NavLink>
      <button className="mobile-search" aria-label="Search" onClick={search}>
        <MagnifyingGlass size={25} />
      </button>
      {isAuthenticated ? (
        <NavLink to="/profile" aria-label="My profile">
          <User size={25} />
        </NavLink>
      ) : (
        <button
          aria-label="Sign in to access my profile"
          disabled={isLoading}
          onClick={() => loginWithRedirect()}
        >
          <User size={25} />
        </button>
      )}
    </nav>
  );
}
