import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { Crown, X } from "@phosphor-icons/react";

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  message?: string;
}

export default function UpgradeModal({
  isOpen,
  onClose,
  title = "Subscription Limit Reached",
  message = "This action requires a higher subscription tier. Upgrade your plan to expand your playlists, tracks, privacy levels, and management delegation features.",
}: UpgradeModalProps) {
  const navigate = useNavigate();

  const handleUpgradeClick = () => {
    onClose();
    navigate("/pricing");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center p-4 z-50">
          {/* Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="bg-spotify-surface border border-spotify-border rounded-2xl p-6 max-w-md w-full text-center space-y-6 shadow-spotify-heavy relative z-10"
          >
            {/* Close Button X */}
            <button
              onClick={onClose}
              aria-label="Close modal"
              className="absolute right-4 top-4 text-spotify-text-muted hover:text-white transition-colors duration-200 cursor-pointer"
            >
              <X size={18} weight="bold" />
            </button>

            {/* Crown Icon Box */}
            <div className="w-16 h-16 rounded-full bg-spotify-green/10 border border-spotify-green/20 flex items-center justify-center mx-auto text-spotify-green shadow-spotify-medium">
              <Crown size={32} weight="fill" />
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-black text-white tracking-tight">{title}</h3>
              <p className="text-sm text-spotify-text-muted leading-relaxed font-medium">
                {message}
              </p>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={onClose}
                className="flex-1 bg-spotify-mid-dark hover:bg-spotify-surface-hover text-spotify-text-muted hover:text-white border border-spotify-border px-4 py-3 rounded-full transition-all duration-200 text-xs font-bold uppercase tracking-wider hover:scale-[1.02] active:scale-98 cursor-pointer"
              >
                Not Now
              </button>
              <button
                onClick={handleUpgradeClick}
                className="flex-1 bg-spotify-green hover:bg-spotify-green-hover text-black px-4 py-3 rounded-full transition-all duration-200 text-xs font-black uppercase tracking-wider hover:scale-[1.02] active:scale-98 shadow-spotify-medium cursor-pointer"
              >
                Upgrade Plan
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
