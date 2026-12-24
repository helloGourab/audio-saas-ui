import { NavLink, useLocation } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { MotionConfig } from "motion/react";
import { useUser } from "../context/UserContext";
import { HEADER_LINKS } from "../config/siteConfig";
import BrandMark from "./BrandMark";
import NavTools, { type Action } from "./NavTools";
import "./Navbar.css";
import "./PublicHeader.css";

export default function PublicHeader({ actions }: { actions?: Action[] }) {
  const { key, pathname } = useLocation();
  const { isAuthenticated } = useAuth0();
  const { dbUser, activeProfile } = useUser();
  const signedInHome = isAuthenticated && pathname === "/";
  const studio = dbUser && activeProfile;
  const links = signedInHome ? (
    <>
      <NavLink end to="/">Explore</NavLink>
      {studio ? (
        <NavLink to="/dashboard">Studio</NavLink>
      ) : dbUser && (
        <NavLink to="/dashboard#playlists">My playlists</NavLink>
      )}
    </>
  ) : (
    <>
      {HEADER_LINKS.map(({ path, label }) => (
        <NavLink key={path} end to={path}>
          {label}
        </NavLink>
      ))}
      {isAuthenticated && (
        <NavLink to="/dashboard">
          {studio ? "Studio" : "Dashboard"}
        </NavLink>
      )}
    </>
  );
  return (
    <MotionConfig reducedMotion="user">
      <nav className="app-nav public-header" aria-label="Main">
        <div className="nav-inner">
          <BrandMark />
          <div className="public-links">{links}</div>
          <NavTools key={key} publicSite actions={actions} links={links} />
        </div>
      </nav>
    </MotionConfig>
  );
}
