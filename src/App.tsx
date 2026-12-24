import React, { useEffect } from "react";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  Navigate,
  Link,
  useLocation,
} from "react-router-dom";
import { useAuth0 } from "@auth0/auth0-react";
import Home from "./component/Home";
import Profile from "./component/Profile";
import ArtistCreate from "./component/ArtistCreate";
import Explore from "./component/Explore";
import PublicArtistPage from "./component/PublicArtistPage";
import PlaylistPage from "./component/PlaylistPage";
import PaymentSuccess from "./component/payment/PaymentSuccess";
import PaymentFailure from "./component/payment/PaymentFailure";
import Pricing from "./component/Pricing";
import Footer from "./component/Footer";
import PublicHeader from "./component/PublicHeader";
import AboutPage from "./component/legal/AboutPage";
import PrivacyPolicyPage from "./component/legal/PrivacyPolicyPage";
import CookiePolicyPage from "./component/legal/CookiePolicyPage";
import TermsPage from "./component/legal/TermsPage";
import AcceptableUsePage from "./component/legal/AcceptableUsePage";
import CopyrightPolicyPage from "./component/legal/CopyrightPolicyPage";
import SecurityPage from "./component/legal/SecurityPage";
import ContactPage from "./component/legal/ContactPage";
import SitemapPage from "./component/legal/SitemapPage";
import { UserProvider } from "./context/UserContext";
import { AuthWallProvider } from "./context/AuthWallContext";
import { PlayerProvider } from "./context/PlayerProvider";
import {
  EngagementContext,
  useEngagementStore,
} from "./context/EngagementContext";
import AudioPlayer from "./component/AudioPlayer";
import AppShortcuts from "./component/AppShortcuts";
import MobileNav from "./component/MobileNav";

// Route protection component for authenticated workspace sections
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useAuth0();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900 text-white">
        <p className="text-sm font-semibold animate-pulse tracking-wider uppercase text-indigo-400">
          Loading active session...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [pathname, hash]);
  return null;
}

function NotFoundPage() {
  useEffect(() => {
    document.title = "Page not found — AudioSaaS";
  }, []);

  return (
    <div className="public-surface text-white">
      <PublicHeader />
      <div className="mx-auto w-[min(89%,1280px)] py-6">
        <main className="mx-auto max-w-xl py-24 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-spotify-green">
            404 · Not Found
          </p>
          <h1 className="mt-4 text-4xl font-extrabold tracking-[-0.05em] sm:text-6xl">
            Track not <span className="text-spotify-green">found.</span>
          </h1>
          <p className="mt-4 text-base text-[#b3b3b3]">
            That page doesn’t exist or may have moved. Head back home or browse
            the full site map.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/"
              className="rounded-full bg-white px-6 py-3 text-sm font-extrabold text-black transition-colors hover:bg-spotify-green"
            >
              Back to Explore
            </Link>
            <Link
              to="/sitemap"
              className="rounded-full border border-white/25 px-6 py-3 text-sm font-bold text-white transition-colors hover:border-white hover:bg-white/5"
            >
              View Site Map
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}

function EngagementProvider({ children }: { children: React.ReactNode }) {
  const store = useEngagementStore();
  return (
    <EngagementContext.Provider value={store}>
      {children}
    </EngagementContext.Provider>
  );
}

function App() {
  return (
    <Router>
      <ScrollToTop />
      <UserProvider>
        <AuthWallProvider>
          <EngagementProvider>
            <PlayerProvider>
              <AppShortcuts />
              <div className="relative min-h-screen flex flex-col">
                <div className="flex-1">
                  <Routes>
                    {/* Public Catalog Routes */}
                    <Route path="/" element={<Explore />} />
                    <Route
                      path="/artist/:artistName"
                      element={<PublicArtistPage />}
                    />
                    <Route path="/playlist/:id" element={<PlaylistPage />} />
                    <Route
                      path="/payment/success"
                      element={<PaymentSuccess />}
                    />
                    <Route
                      path="/payment/failure"
                      element={<PaymentFailure />}
                    />
                    <Route path="/pricing" element={<Pricing />} />

                    {/* Legal, Compliance, Info & Directory Routes */}
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/privacy" element={<PrivacyPolicyPage />} />
                    <Route path="/cookies" element={<CookiePolicyPage />} />
                    <Route path="/terms" element={<TermsPage />} />
                    <Route
                      path="/acceptable-use"
                      element={<AcceptableUsePage />}
                    />
                    <Route
                      path="/copyright"
                      element={<CopyrightPolicyPage />}
                    />
                    <Route path="/security" element={<SecurityPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/sitemap" element={<SitemapPage />} />

                    {/* Protected Dashboard/Creator Studio Routes */}
                    <Route
                      path="/dashboard"
                      element={
                        <ProtectedRoute>
                          <Home />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/profile"
                      element={
                        <ProtectedRoute>
                          <Profile />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/artist/create"
                      element={
                        <ProtectedRoute>
                          <ArtistCreate />
                        </ProtectedRoute>
                      }
                    />

                    {/* Fallback */}
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </div>

                <Footer />
                <AudioPlayer />
                <MobileNav />
              </div>
            </PlayerProvider>
          </EngagementProvider>
        </AuthWallProvider>
      </UserProvider>
    </Router>
  );
}

export default App;
