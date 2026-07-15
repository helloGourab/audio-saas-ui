import React, { createContext, useContext, useState } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { motion, AnimatePresence } from "motion/react";
import { X, SignIn, UserPlus } from "@phosphor-icons/react";

interface AuthWallContextType {
  triggerAuthWall: (message?: string) => void;
}

const AuthWallContext = createContext<AuthWallContextType | undefined>(undefined);

export function AuthWallProvider({ children }: { children: React.ReactNode }) {
  const { loginWithRedirect } = useAuth0();
  const [isOpen, setIsOpen] = useState(false);
  const [customMessage, setCustomMessage] = useState("");

  const triggerAuthWall = (message?: string) => {
    setCustomMessage(message || "Sign in to unlock all AudioSass features.");
    setIsOpen(true);
  };

  const handleLogin = () => {
    setIsOpen(false);
    loginWithRedirect();
  };

  const handleSignUp = () => {
    setIsOpen(false);
    loginWithRedirect({ authorizationParams: { screen_hint: "signup" } });
  };

  return (
    <AuthWallContext.Provider value={{ triggerAuthWall }}>
      {children}
      
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-55 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-black/85 backdrop-blur-sm"
            />

            {/* Modal Container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="bg-spotify-surface border border-spotify-border w-full max-w-md p-6 rounded-2xl shadow-spotify-heavy space-y-6 relative z-10 font-spotify-ui text-center select-none"
            >
              <button
                onClick={() => setIsOpen(false)}
                className="absolute right-4 top-4 text-spotify-text-muted hover:text-white transition cursor-pointer"
              >
                <X size={18} weight="bold" />
              </button>

              <div className="flex flex-col items-center gap-3 pt-2">
                <div className="w-12 h-12 rounded-full bg-spotify-green/10 border border-spotify-green/20 flex items-center justify-center text-spotify-green shadow-spotify-medium">
                  <SignIn size={24} weight="fill" />
                </div>
                <h3 className="text-lg font-black text-white tracking-tight">Create an account to continue</h3>
                <p className="text-xs text-spotify-text-muted leading-relaxed font-semibold px-4">
                  {customMessage}
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <button
                  onClick={handleSignUp}
                  className="w-full bg-spotify-green hover:bg-spotify-green-hover text-black py-3.5 rounded-full transition-all duration-200 text-xs font-black uppercase tracking-widest hover:scale-[1.02] active:scale-98 shadow-spotify-medium cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <UserPlus size={14} weight="fill" />
                  <span>Sign Up Free</span>
                </button>
                <button
                  onClick={handleLogin}
                  className="w-full bg-spotify-mid-dark hover:bg-spotify-surface-hover text-white py-3.5 rounded-full transition-all duration-200 text-xs font-black uppercase tracking-widest hover:scale-[1.02] active:scale-98 border border-spotify-border/60 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <SignIn size={14} weight="bold" />
                  <span>Log In</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AuthWallContext.Provider>
  );
}

export function useAuthWall() {
  const context = useContext(AuthWallContext);
  if (!context) {
    throw new Error("useAuthWall must be used within an AuthWallProvider");
  }
  return context;
}
