import { useState, useEffect } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { getApiBaseUrl } from "../../utils/api";
import { getErrorMessage } from "../../utils/getErrorMessage";
import { authenticatedFetch } from "../../utils/authenticatedFetch";
import { motion, AnimatePresence } from "motion/react";
import { Key, Copy, Check, Warning, X } from "@phosphor-icons/react";

interface ApiKey {
  id: string;
  name: string;
  createdAt: string;
}

export default function ApiKeyManager() {
  const { getAccessTokenSilently } = useAuth0();
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [newKeyName, setNewKeyName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [setupUrlLoading, setSetupUrlLoading] = useState(false);

  // State for one-time key generated modal
  const [generatedKey, setGeneratedKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const fetchKeys = async () => {
    setLoading(true);
    setError(null);
    try {
      const baseUrl = getApiBaseUrl();
      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/user/keys`,
        {
          method: "GET",
          headers: {
            "ngrok-skip-browser-warning": "true",
          },
        },
      );

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to retrieve API keys");
      }

      setKeys(data);
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKeys();
  }, []);

  const handleCreateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const baseUrl = getApiBaseUrl();
      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/user/keys`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ name: newKeyName }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        // Pass response status along so the UI knows if it was a 402 Payment Required
        const err = new Error(
          data.error || "Failed to create API key",
        ) as Error & { status?: number };
        err.status = response.status;
        throw err;
      }

      setGeneratedKey(data.rawKey);
      setNewKeyName("");
      fetchKeys();
    } catch (err: unknown) {
      setError(getErrorMessage(err));
      setLoading(false);
    }
  };

  const handleSetupCheckout = async () => {
    setSetupUrlLoading(true);
    try {
      const baseUrl = getApiBaseUrl();
      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/payment/setup-checkout`,
        {
          method: "POST",
        },
      );

      const data = await response.json();
      if (!response.ok || !data.url) {
        throw new Error(data.error || "Failed to initialize payment setup");
      }

      // Redirect user directly to Stripe $0 Setup Checkout
      window.location.href = data.url;
    } catch (err: unknown) {
      setError(getErrorMessage(err));
    } finally {
      setSetupUrlLoading(false);
    }
  };

  const handleRevokeKey = async (id: string, name: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to revoke "${name}"? Any applications using this API key will immediately lose access.`,
    );

    if (!confirmed) return;

    setLoading(true);
    setError(null);

    try {
      const baseUrl = getApiBaseUrl();
      const response = await authenticatedFetch(
        getAccessTokenSilently,
        `${baseUrl}/user/keys/${id}`,
        {
          method: "DELETE",
        },
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to revoke API key");
      }

      fetchKeys();
    } catch (err: unknown) {
      setError(getErrorMessage(err));
      setLoading(false);
    }
  };

  const handleCopyKey = () => {
    if (!generatedKey) return;
    navigator.clipboard.writeText(generatedKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 select-none font-spotify-ui">
      <div>
        <h2 className="text-lg font-black text-white tracking-tight flex items-center gap-1.5">
          <Key size={20} weight="fill" className="text-spotify-green" />
          <span>API Credentials</span>
        </h2>
        <p className="text-xs text-spotify-text-muted mt-1 font-semibold">
          Generate API keys to integrate external tools and automate workflows.
        </p>
      </div>

      {/* API Key Creation Form */}
      <form onSubmit={handleCreateKey} className="flex gap-3">
        <input
          type="text"
          required
          placeholder="e.g. Developer Server Key"
          value={newKeyName}
          onChange={(e) => setNewKeyName(e.target.value)}
          className="flex-1 bg-spotify-mid-dark border border-transparent rounded-full px-4 py-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-spotify-green focus:bg-spotify-surface transition"
          maxLength={100}
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-white hover:bg-spotify-text-highlight text-black font-extrabold px-6 py-3 rounded-full transition-all duration-200 text-xs uppercase tracking-widest cursor-pointer disabled:opacity-50 hover:scale-[1.03] active:scale-97 shadow-spotify-medium"
        >
          {loading ? "Generating..." : "Create Key"}
        </button>
      </form>

      {/* Errors Banner */}
      {/* Errors Banner with Conditional Payment Button */}
      {error && (
        <div className="bg-red-950/30 border border-red-900/50 p-4 rounded-xl text-red-400 text-xs font-semibold leading-relaxed animate-fade-in flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-center sm:text-left flex-1">{error}</span>

          {(error.toLowerCase().includes("payment") ||
            error.toLowerCase().includes("checkout") ||
            error.toLowerCase().includes("card")) && (
            <button
              type="button"
              onClick={handleSetupCheckout}
              disabled={setupUrlLoading}
              className="bg-spotify-green hover:bg-spotify-green-hover text-black font-extrabold px-4 py-2 rounded-full transition-all duration-200 text-[11px] uppercase tracking-wider cursor-pointer whitespace-nowrap hover:scale-[1.03] active:scale-97 disabled:opacity-50 shadow-spotify-medium"
            >
              {setupUrlLoading ? "Redirecting..." : "Add Payment Method"}
            </button>
          )}
        </div>
      )}

      {/* Keys List */}
      <div className="bg-spotify-mid-dark border border-spotify-border/40 rounded-xl overflow-hidden shadow-spotify-medium">
        {loading && keys.length === 0 ? (
          <p className="text-spotify-text-muted text-center text-xs font-bold uppercase tracking-widest py-8 animate-pulse">
            Loading API keys...
          </p>
        ) : keys.length === 0 ? (
          <p className="text-spotify-text-muted text-center text-xs font-semibold italic py-8">
            No API credentials generated yet.
          </p>
        ) : (
          <div className="divide-y divide-spotify-border/60">
            {keys.map((key) => (
              <div
                key={key.id}
                className="p-4 flex justify-between items-center gap-4 hover:bg-spotify-surface-hover/20 transition duration-150"
              >
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-white truncate">
                    {key.name}
                  </p>
                  <p className="text-[10px] text-spotify-text-muted font-bold mt-0.5">
                    Created on {new Date(key.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={() => handleRevokeKey(key.id, key.name)}
                  className="bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 border border-red-500/20 px-3.5 py-1.5 rounded-full transition-all duration-200 text-[10px] font-black uppercase tracking-wider cursor-pointer"
                >
                  Revoke
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* One-Time Key Display Modal */}
      <AnimatePresence>
        {generatedKey && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setGeneratedKey(null)}
              className="absolute inset-0 bg-black/85 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="bg-spotify-surface border border-spotify-border w-full max-w-md p-6 rounded-2xl shadow-spotify-heavy space-y-6 relative z-10"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-black text-white tracking-tight">
                    API Key Generated
                  </h3>
                  <p className="text-xs text-spotify-text-muted mt-1 font-semibold">
                    Copy this key now. You will not be able to view it again.
                  </p>
                </div>
                <button
                  onClick={() => setGeneratedKey(null)}
                  className="text-spotify-text-muted hover:text-white transition cursor-pointer"
                >
                  <X size={18} weight="bold" />
                </button>
              </div>

              {/* Warning Alert Banner */}
              <div className="bg-spotify-green/10 border border-spotify-green/20 text-spotify-green p-4 rounded-xl text-xs leading-relaxed font-bold uppercase tracking-wider flex items-start gap-2.5">
                <Warning
                  size={18}
                  weight="fill"
                  className="flex-shrink-0 mt-0.5"
                />
                <span>
                  Save this key immediately! Once closed, this raw key is
                  permanently hidden.
                </span>
              </div>

              {/* Copy Field */}
              <div className="flex gap-2 bg-spotify-mid-dark border border-spotify-border/60 rounded-full pl-5 pr-2 py-2 items-center">
                <code className="flex-1 text-xs text-spotify-green select-all font-mono break-all leading-normal font-bold">
                  {generatedKey}
                </code>
                <button
                  onClick={handleCopyKey}
                  className="bg-white hover:bg-spotify-text-highlight text-black px-4 py-2 rounded-full transition-all duration-200 text-[10px] font-black uppercase tracking-wider cursor-pointer whitespace-nowrap"
                >
                  {copied ? (
                    <span className="flex items-center gap-1">
                      <Check size={10} weight="bold" />
                      <span>Copied</span>
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <Copy size={10} weight="bold" />
                      <span>Copy</span>
                    </span>
                  )}
                </button>
              </div>

              {/* Close Modal Button */}
              <button
                onClick={() => setGeneratedKey(null)}
                className="w-full bg-spotify-green hover:bg-spotify-green-hover text-black font-extrabold py-3.5 rounded-full transition-all duration-200 text-xs uppercase tracking-widest cursor-pointer hover:scale-[1.02] active:scale-98 shadow-spotify-medium"
              >
                Done, I have saved it
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
