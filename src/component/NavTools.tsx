import React, {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import { useUser } from "../context/UserContext";
import {
  CaretDown,
  User,
  SignOut,
  List,
  X,
  DotsThree,
  PlusCircle,
  MicrophoneStage,
  CreditCard,
  Crown,
  type Icon,
} from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
export type Action = { label: string; icon: Icon; destructive?: boolean } & (
  { to: string } | { onClick: () => void }
);
export function Items({ items }: { items: Action[] }) {
  return items.map((item) => {
    const content = (
      <>
        <item.icon size={19} />
        {item.label}
      </>
    );
    return "to" in item ? (
      <NavLink end key={item.label} to={item.to}>
        {content}
      </NavLink>
    ) : (
      <button
        key={item.label}
        className={item.destructive ? "danger" : undefined}
        onClick={item.onClick}
      >
        {content}
      </button>
    );
  });
}

function MobileMenu({
  id,
  label,
  close,
  children,
}: {
  id: string;
  label: string;
  close: () => void;
  children: React.ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <motion.dialog
      ref={dialog}
      id={id}
      aria-label={label}
      className="nav-panel nav-screen"
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.17, ease: "easeOut" }}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if ((event.target as Element).closest("a,button")) close();
      }}
    >
      <div className="nav-heading">
        {label}
        <button aria-label={`Close ${label.toLowerCase()}`}>
          <X size={24} />
        </button>
      </div>
      {children}
    </motion.dialog>
  );
}

export default function NavTools({
  actions = [],
  links,
  publicSite = false,
}: {
  actions?: Action[];
  links: React.ReactNode;
  publicSite?: boolean;
}) {
  const { isAuthenticated, isLoading, loginWithRedirect, user, logout } =
    useAuth0();

  const { dbUser, activeProfile } = useUser();
  const { pathname } = useLocation();
  const name =
    dbUser?.displayName?.trim() ||
    user?.name?.trim() ||
    dbUser?.email ||
    user?.email ||
    "Account";
  const words = name.split(/\s+/);
  const initials = (
    Array.from(words[0])[0] +
    (words.length > 1 ? Array.from(words[words.length - 1])[0] : "")
  ).toUpperCase();
  const artist = dbUser && activeProfile;
  const artistLinks: Action[] = [];
  if (artist)
    artistLinks.push({
      label: "View artist profile",
      icon: MicrophoneStage,
      to: "/artist/" + encodeURIComponent(artist.artistName),
    });
  if (dbUser && !dbUser.artistProfile)
    artistLinks.push({
      label: "Create artist profile",
      icon: PlusCircle,
      to: "/artist/create",
    });
  const account: Action[] = [
    { label: "My profile", icon: User, to: "/profile" },
    ...artistLinks,
    { label: "Plans and billing", icon: CreditCard, to: "/pricing" },
  ];
  const upgrade =
    isAuthenticated && dbUser?.tier === "FREE" && pathname !== "/pricing";
  const [open, setOpen] = useState<string | null>(null);
  const [narrow, setNarrow] = useState(false);
  const [mobile, setMobile] = useState(false);
  const id = useId();
  const nav = useRef<HTMLDivElement>(null);
  const breakpointQuery = publicSite
    ? "(min-width: 64rem)"
    : "(min-width: 48rem)";
  useEffect(() => {
    if (!open) return;
    function dismiss(event: Event) {
      if (
        !nav.current
          ?.querySelector("[aria-expanded=true]")
          ?.parentElement?.contains(event.target as Node)
      )
        setOpen(null);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        nav.current
          ?.querySelector<HTMLButtonElement>("[aria-expanded=true]")
          ?.focus();
        setOpen(null);
      }
    }
    const breakpoint = matchMedia(breakpointQuery);
    const close = () => setOpen(null);
    breakpoint.addEventListener("change", close);
    if (mobile) {
      const phone = matchMedia("(width < 48rem)");
      phone.addEventListener("change", close);
      return () => {
        phone.removeEventListener("change", close);
        breakpoint.removeEventListener("change", close);
      };
    }
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      breakpoint.removeEventListener("change", close);
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [open, mobile, breakpointQuery]);

  function disclosure(
    kind: string,
    label: string,
    trigger: React.ReactNode,
    children: React.ReactNode,
  ) {
    const expanded = open === kind;
    return (
      <div className={kind}>
        <button
          aria-label={label}
          aria-expanded={expanded}
          aria-controls={expanded ? id : undefined}
          onClick={() => {
            setNarrow(matchMedia("(width < 48rem)").matches);
            setMobile(!matchMedia(breakpointQuery).matches);
            setOpen(expanded ? null : kind);
          }}
        >
          {trigger}
        </button>
        <AnimatePresence>
          {expanded && mobile && (
            <MobileMenu id={id} label={label} close={() => setOpen(null)}>
              {children}
            </MobileMenu>
          )}
        </AnimatePresence>
        {expanded && !mobile && (
          <motion.div
            id={id}
            className="nav-panel"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.14 }}
            onClick={(event) => {
              if ((event.target as Element).closest("a,button")) setOpen(null);
            }}
          >
            {children}
          </motion.div>
        )}
      </div>
    );
  }
  const avatar = (
    <span className="nav-avatar" aria-hidden>
      {initials}
    </span>
  );
  const promotion = upgrade && (
    <Link className="nav-upgrade" to="/pricing">
      <Crown size={17} />
      Upgrade
    </Link>
  );
  const signIn = !isAuthenticated && !isLoading && (
    <button
      onClick={() => loginWithRedirect()}
      className="rounded-full bg-white text-black px-6 py-3 sm:px-8 font-extrabold hover:bg-spotify-green transition-colors"
    >
      Sign In
    </button>
  );
  const logOut = (
    <button
      className="danger"
      onClick={() =>
        logout({ logoutParams: { returnTo: window.location.origin } })
      }
    >
      {!narrow && <SignOut size={19} />}
      Log out
    </button>
  );
  const accountMenu = (
    <>
      <div className="nav-identity">
        {avatar}
        <div>
          <strong>{name}</strong>
          {dbUser && (
            <small>
              {dbUser.tier[0] + dbUser.tier.slice(1).toLowerCase()} plan
            </small>
          )}
        </div>
      </div>
      <Items items={account} />
      {promotion}
      <hr />
      {logOut}
    </>
  );
  return (
    <div ref={nav} className="nav-tools">
      {signIn}
      {actions.length > 0 &&
        disclosure(
          "nav-context",
          "More options",
          <DotsThree size={26} weight="bold" />,
          <Items items={actions} />,
        )}
      {promotion}
      {isAuthenticated &&
        disclosure(
          "nav-account",
          "Account",
          <>
            {avatar}
            <CaretDown size={14} />
          </>,
          accountMenu,
        )}
      {disclosure(
        "nav-mobile",
        "Navigation",
        <List size={24} />,
        <>
          {links}
          {actions.length > 0 && (
            <>
              <hr />
              <Items items={actions} />
            </>
          )}
          {!narrow ? (
            promotion
          ) : isAuthenticated ? (
            <>
              <Items items={artistLinks} />
              {logOut}
            </>
          ) : (
            signIn
          )}
        </>,
      )}
    </div>
  );
}
