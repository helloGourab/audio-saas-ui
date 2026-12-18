import React from "react";
import {
  BrowserRouter as Router,
  useMatch,
  Route,
  Routes,
  Navigate,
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
import { UserProvider } from "./context/UserContext";
import { AuthWallProvider } from "./context/AuthWallContext";
import { PlayerProvider } from "./context/PlayerContext";
import AudioPlayer from "./component/AudioPlayer";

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

function RoutePlayer() {
  const home = useMatch("/");
  const pricing = useMatch("/pricing");
  return <AudioPlayer landing={!!home || !!pricing} />;
}

function App() {
  return (
    <Router>
      <UserProvider>
        <AuthWallProvider>
          <PlayerProvider>
            <div className="relative min-h-screen pb-24">
              <Routes>
                {/* Public Catalog Routes */}
                <Route path="/" element={<Explore />} />
                <Route path="/artist/:artistName" element={<PublicArtistPage />} />
                <Route path="/playlist/:id" element={<PlaylistPage />} />
                <Route path="/payment/success" element={<PaymentSuccess />} />
                <Route path="/payment/failure" element={<PaymentFailure />} />
                <Route path="/pricing" element={<Pricing />} />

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
              </Routes>
              
              <RoutePlayer />
            </div>
          </PlayerProvider>
        </AuthWallProvider>
      </UserProvider>
    </Router>
  );
}

export default App;
