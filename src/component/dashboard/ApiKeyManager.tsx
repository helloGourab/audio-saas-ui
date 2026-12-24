import { useState, useEffect, type FormEvent } from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { CaretDown, Key, Copy, Check, Plus, Code } from "@phosphor-icons/react";
import { getApiBaseUrl } from "../../utils/api";
import { getErrorMessage } from "../../utils/getErrorMessage";
import { authenticatedFetch } from "../../utils/authenticatedFetch";
import StudioDialog from "./StudioDialog";

interface ApiKey {
  id: string;
  name: string;
  createdAt: string;
}

type Action =
  | { kind: "create" }
  | { kind: "revoke"; key: ApiKey }
  | { kind: "reveal"; secret: string };

function RevealKey({ secret, close }: { secret: string; close: () => void }) {
  const [copy, setCopy] = useState<"ready" | "done" | "failed">("ready");
  async function copyKey() {
    try {
      await navigator.clipboard.writeText(secret);
      setCopy("done");
    } catch {
      setCopy("failed");
    }
  }
  return (
    <StudioDialog title="Save your API key" close={close}>
      <p>
        Copy this key and store it somewhere safe. You won’t be able to see it
        again.
      </p>
      <code>{secret}</code>
      {copy === "failed" && (
        <p role="alert">
          Clipboard unavailable. Select the key above and copy it manually.
        </p>
      )}
      <footer>
        <button className="p-btn" onClick={copyKey} aria-live="polite">
          {copy === "done" ? (
            <>
              <Check /> Copied
            </>
          ) : (
            <>
              <Copy /> Copy key
            </>
          )}
        </button>
        <button className="p-btn primary" onClick={close}>
          Done
        </button>
      </footer>
    </StudioDialog>
  );
}

export default function ApiKeyManager() {
  const { getAccessTokenSilently } = useAuth0();
  const [keys, setKeys] = useState<ApiKey[] | null>(null);
  const [revision, setRevision] = useState(0);
  const [loadError, setLoadError] = useState("");
  const [action, setAction] = useState<Action | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [needsPayment, setNeedsPayment] = useState(false);
  const url = getApiBaseUrl() + "/user/keys";

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await authenticatedFetch(getAccessTokenSilently, url, {
          signal: controller.signal,
        });
        const data = await response.json();
        if (!response.ok)
          throw new Error(data.error || "Could not load API keys.");
        if (!controller.signal.aborted) setKeys(data);
      } catch (err) {
        if (!controller.signal.aborted) setLoadError(getErrorMessage(err));
      }
    }
    load();
    return () => controller.abort();
  }, [getAccessTokenSilently, url, revision]);

  function reload() {
    setLoadError("");
    setKeys(null);
    setRevision((value) => value + 1);
  }

  function close() {
    setAction(null);
    setError("");
    setNeedsPayment(false);
  }

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = String(
      new FormData(event.currentTarget).get("name") ?? "",
    ).trim();
    if (!name) return setError("Enter a key name.");
    setBusy(true);
    setError("");
    setNeedsPayment(false);
    try {
      const response = await authenticatedFetch(getAccessTokenSilently, url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await response.json();
      if (!response.ok) {
        setNeedsPayment(
          response.status === 402 || /payment|checkout|card/i.test(data.error),
        );
        throw new Error(data.error || "Could not create an API key.");
      }
      setAction({ kind: "reveal", secret: data.rawKey });
      reload();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function setupPayment() {
    setBusy(true);
    try {
      const response = await authenticatedFetch(
        getAccessTokenSilently,
        getApiBaseUrl() + "/payment/setup-checkout",
        {
          method: "POST",
        },
      );
      const data = await response.json();
      if (!response.ok || !data.url)
        throw new Error(data.error || "Could not open payment setup.");
      window.location.href = data.url;
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  }

  async function revoke(key: ApiKey) {
    setBusy(true);
    setError("");
    try {
      const response = await authenticatedFetch(
        getAccessTokenSilently,
        url + "/" + key.id,
        { method: "DELETE" },
      );
      if (!response.ok)
        throw new Error(
          (await response.json()).error || "Could not revoke this key.",
        );
      close();
      reload();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="profile-panel profile-tools">
      <details>
        <summary>
          <Code aria-hidden="true" /> Developer tools
          <span>
            {keys
              ? `${keys.length} API ${keys.length === 1 ? "key" : "keys"}`
              : loadError
                ? "Keys unavailable"
                : "Loading…"}
          </span>
          <CaretDown />
        </summary>
        <div className="profile-keys">
          <div>
            <h3>API keys</h3>
            <p>Connect your apps and tools to AudioSaaS.</p>
          </div>
          <button
            className="p-btn"
            disabled={!keys}
            onClick={() => setAction({ kind: "create" })}
          >
            <Plus /> Create key
          </button>
        </div>
        {loadError ? (
          <p role="alert">
            {loadError}{" "}
            <button className="p-btn" onClick={reload}>
              Try again
            </button>
          </p>
        ) : !keys ? (
          <p role="status">Loading API keys…</p>
        ) : !keys.length ? (
          <p>You haven’t created any API keys yet.</p>
        ) : (
          <ul>
            {keys.map((key) => (
              <li key={key.id}>
                <Key aria-hidden="true" />
                <div>
                  <strong>{key.name}</strong>
                  <p>Created {new Date(key.createdAt).toLocaleDateString()}</p>
                </div>
                <button
                  className="p-btn quiet"
                  aria-label={"Revoke " + key.name}
                  onClick={() => setAction({ kind: "revoke", key })}
                >
                  Revoke
                </button>
              </li>
            ))}
          </ul>
        )}
      </details>

      {action?.kind === "create" && (
        <StudioDialog title="Create API key" close={close} busy={busy}>
          <form onSubmit={create}>
            <label>
              Key name
              <input
                name="name"
                required
                maxLength={100}
                placeholder="e.g. Studio automation"
                readOnly={busy}
              />
            </label>
            {error && <p role="alert">{error}</p>}
            <footer>
              <button
                type="button"
                className="p-btn"
                disabled={busy}
                onClick={close}
              >
                Cancel
              </button>
              {needsPayment ? (
                <button
                  type="button"
                  className="p-btn primary"
                  disabled={busy}
                  onClick={setupPayment}
                >
                  {busy ? "Opening…" : "Add payment method"}
                </button>
              ) : (
                <button className="p-btn primary" disabled={busy}>
                  {busy ? "Creating…" : "Create key"}
                </button>
              )}
            </footer>
          </form>
        </StudioDialog>
      )}
      {action?.kind === "reveal" && (
        <RevealKey secret={action.secret} close={close} />
      )}
      {action?.kind === "revoke" && (
        <StudioDialog title="Revoke API key?" close={close} busy={busy}>
          <p>
            Apps using <strong>{action.key.name}</strong> will lose access
            immediately. You can’t undo this.
          </p>
          {error && <p role="alert">{error}</p>}
          <footer>
            <button className="p-btn" onClick={close} disabled={busy}>
              Cancel
            </button>
            <button
              className="p-btn destructive"
              onClick={() => revoke(action.key)}
              disabled={busy}
            >
              {busy ? "Revoking…" : "Revoke key"}
            </button>
          </footer>
        </StudioDialog>
      )}
    </section>
  );
}
