"use client";

import { useEffect, useState } from "react";
import { Breadcrumb } from "@/components/portal/Breadcrumb";
import { PageHeader } from "@/components/portal/PageHeader";

const ADMIN_SECRET_DEFAULT = "nsp_demo_admin_secret_change_me";
const STORAGE_KEY = "nsp_demo_api_keys_seen_v1";

interface KeyRow {
  id: string;
  label: string;
  createdAt: string;
  lastUsedAt: string | null;
  callCount: number;
  revoked: boolean;
}

interface SeenKey {
  id: string;
  label: string;
  rawKey: string;
  createdAt: string;
}

export default function ApiKeysPage() {
  const [adminSecret, setAdminSecret] = useState(ADMIN_SECRET_DEFAULT);
  const [label, setLabel] = useState("Friend's script");
  const [keys, setKeys] = useState<KeyRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [minted, setMinted] = useState<{ id: string; key: string; label: string } | null>(null);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [seenKeys, setSeenKeys] = useState<SeenKey[]>([]);

  // Load any previously-seen keys from this browser so the user can recover
  // a key they didn't have time to copy. This is per-browser only and is
  // the standard UX for one-time-show credential flows.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setSeenKeys(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  const persistSeen = (next: SeenKey[]) => {
    setSeenKeys(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  const fetchKeys = async () => {
    setLoading(true);
    setError("");
    try {
      const r = await fetch("/api/v1/admin/keys", {
        headers: { "X-Admin-Secret": adminSecret },
      });
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        setError(`Failed to fetch (${r.status}). ${j.message || "Check the admin secret."}`);
        setKeys([]);
        return;
      }
      const j = await r.json();
      setKeys(j.keys);
    } catch (e: any) {
      setError(e?.message || "Network error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKeys();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const mint = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const r = await fetch("/api/v1/admin/keys", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Admin-Secret": adminSecret },
        body: JSON.stringify({ label }),
      });
      const text = await r.text();
      let j: any = {};
      try { j = text ? JSON.parse(text) : {}; } catch { j = { raw: text }; }
      if (!r.ok) {
        setError(
          j.message
            ? `Mint failed (${r.status}): ${j.message}`
            : `Mint failed (${r.status}). ${text ? `Response: ${text.slice(0, 120)}` : ""}`,
        );
        return;
      }
      if (!j.apiKey) {
        setError("Server returned 200 but no apiKey in body. Check the dev server log.");
        return;
      }
      setMinted({ id: j.key.id, key: j.apiKey, label: j.key.label });
      setInfo(`Key ${j.key.id} minted successfully. Copy it below or from the table — it's also saved to this browser for the rest of this session.`);
      setLabel("");
      // Save to local "seen" list
      persistSeen([
        { id: j.key.id, label: j.key.label, rawKey: j.apiKey, createdAt: new Date().toISOString() },
        ...seenKeys.filter((k) => k.id !== j.key.id),
      ]);
      await fetchKeys();
    } catch (e: any) {
      setError(e?.message || "Network error");
    } finally {
      setLoading(false);
    }
  };

  const revoke = async (id: string) => {
    if (!confirm("Revoke this key? Requests using it will be rejected.")) return;
    setError("");
    try {
      const r = await fetch(`/api/v1/admin/keys?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: { "X-Admin-Secret": adminSecret },
      });
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        setError(j.message || `Revoke failed (${r.status})`);
        return;
      }
      await fetchKeys();
    } catch (e: any) {
      setError(e?.message || "Network error");
    }
  };

  const copy = async (text: string) => {
    try {
      await navigator.clipboard?.writeText(text);
      setInfo("Copied to clipboard.");
    } catch {
      setInfo("Copy failed. Please select the text and Ctrl+C / Cmd+C.");
    }
  };

  const forget = (id: string) => {
    if (!confirm("Forget this key from this browser? The key itself will NOT be revoked — only its copy is removed from this page.")) return;
    persistSeen(seenKeys.filter((k) => k.id !== id));
  };

  return (
    <div>
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "API Keys" },
        ]}
      />
      <PageHeader
        title="API Keys"
        subtitle="Generate an API key so your friend's software can use this portal on your behalf."
      />

      <div className="nsp-notice nsp-notice-warn mb-3">
        <svg className="nsp-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
        <div>
          <b>Demo keys only.</b> Anyone with the key can submit applications through this portal. Treat it like a password.
        </div>
      </div>

      {error && (
        <div className="nsp-notice nsp-notice-danger mb-3">
          <svg className="nsp-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <div>{error}</div>
        </div>
      )}
      {info && !error && (
        <div className="nsp-notice nsp-notice-success mb-3">
          <svg className="nsp-notice-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <div>{info}</div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <section className="nsp-card lg:col-span-1">
          <div className="nsp-card-header">Mint a New Key</div>
          <form onSubmit={mint} className="nsp-card-body space-y-3">
            <div>
              <label className="nsp-label">Label</label>
              <input
                className="nsp-input"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g. Friend's script"
                required
              />
            </div>
            <div>
              <label className="nsp-label">Admin Secret</label>
              <input
                className="nsp-input font-mono text-[11.5px]"
                value={adminSecret}
                onChange={(e) => setAdminSecret(e.target.value)}
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Default: <code className="bg-slate-100 px-1">nsp_demo_admin_secret_change_me</code>. Set the <code className="bg-slate-100 px-1">ADMIN_SECRET</code> env var in production.
              </p>
            </div>
            <button type="submit" disabled={loading} className="nsp-btn nsp-btn-primary w-full">
              {loading ? "Minting..." : "Mint New API Key"}
            </button>
          </form>
        </section>

        <section className="nsp-card lg:col-span-2">
          <div className="nsp-card-header">
            <span>Existing Keys ({keys.length})</span>
            <button onClick={fetchKeys} disabled={loading} className="nsp-btn nsp-btn-secondary !py-1 !px-2 !text-[11px]">
              Refresh
            </button>
          </div>
          {minted && (
            <div className="nsp-card-body border-b border-slate-200 bg-[#f0fdf4]">
              <div className="font-semibold text-[#166534] mb-1.5">
                ✓ Key minted — copy it now
              </div>
              <div className="text-[11.5px] text-slate-700 mb-2">
                Label: <b>{minted.label}</b> · ID: <span className="font-mono">{minted.id}</span>
              </div>
              <div className="flex items-stretch gap-2">
                <input
                  className="nsp-input font-mono text-[12px]"
                  readOnly
                  value={minted.key}
                  onFocus={(e) => e.currentTarget.select()}
                  data-testid="minted-key"
                />
                <button
                  onClick={() => copy(minted.key)}
                  className="nsp-btn nsp-btn-primary whitespace-nowrap"
                  data-testid="copy-key"
                >
                  Copy
                </button>
              </div>
            </div>
          )}
          <div className="nsp-card-body p-0 nsp-table-responsive">
            <table className="nsp-table">
              <thead>
                <tr>
                  <th>Label</th>
                  <th>ID</th>
                  <th>Created</th>
                  <th>Last Used</th>
                  <th>Calls</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {keys.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center text-slate-500 py-6">
                      No keys yet. Mint one above.
                    </td>
                  </tr>
                ) : (
                  keys.map((k) => (
                    <tr key={k.id}>
                      <td className="font-semibold text-[#1e3a8a]">{k.label}</td>
                      <td className="font-mono text-[11.5px]">{k.id}</td>
                      <td>{new Date(k.createdAt).toLocaleString()}</td>
                      <td>{k.lastUsedAt ? new Date(k.lastUsedAt).toLocaleString() : "—"}</td>
                      <td className="text-center">{k.callCount}</td>
                      <td>
                        {k.revoked ? (
                          <span className="nsp-status nsp-status-error">Revoked</span>
                        ) : (
                          <span className="nsp-status nsp-status-success">Active</span>
                        )}
                      </td>
                      <td>
                        {!k.revoked && (
                          <button onClick={() => revoke(k.id)} className="nsp-btn nsp-btn-danger !py-1 !px-2 !text-[11px]">
                            Revoke
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Locally-seen keys: a recovery list so the user can retrieve
          a key they just minted but didn't have time to copy. */}
      {seenKeys.length > 0 && (
        <section className="nsp-card mt-3">
          <div className="nsp-card-header">
            <span>Keys minted in this browser ({seenKeys.length})</span>
            <span className="text-[10.5px] font-normal normal-case text-white/80">
              Saved locally so you can recover them if you didn't copy in time. Not sent anywhere.
            </span>
          </div>
          <div className="nsp-card-body p-0 nsp-table-responsive">
            <table className="nsp-table">
              <thead>
                <tr>
                  <th>Label</th>
                  <th>ID</th>
                  <th>Created</th>
                  <th>Raw Key</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {seenKeys.map((k) => (
                  <tr key={k.id}>
                    <td className="font-semibold text-[#1e3a8a]">{k.label}</td>
                    <td className="font-mono text-[11.5px]">{k.id}</td>
                    <td>{new Date(k.createdAt).toLocaleString()}</td>
                    <td>
                      <input
                        readOnly
                        value={k.rawKey}
                        onFocus={(e) => e.currentTarget.select()}
                        className="nsp-input font-mono text-[11.5px] py-0.5"
                        style={{ minWidth: 320 }}
                      />
                    </td>
                    <td>
                      <div className="flex gap-1 flex-wrap">
                        <button onClick={() => copy(k.rawKey)} className="nsp-btn nsp-btn-secondary !py-1 !px-2 !text-[11px]">Copy</button>
                        <button onClick={() => forget(k.id)} className="nsp-btn nsp-btn-ghost !py-1 !px-2 !text-[11px]">Forget</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="nsp-card mt-3">
        <div className="nsp-card-header">How to use the key</div>
        <div className="nsp-card-body text-[12.5px] text-slate-700 space-y-2">
          <p>After minting, send the key to your friend. They use it as the <code className="bg-slate-100 px-1 font-mono">X-API-Key</code> header on every request to <code className="bg-slate-100 px-1 font-mono">/api/v1/*</code>.</p>
          <p>Example:</p>
          <pre className="text-[11.5px] bg-slate-900 text-slate-100 p-3 overflow-x-auto border border-slate-700 font-mono whitespace-pre">{`curl -H "X-API-Key: nsp_demo_sk_live_..." \\
  http://localhost:3000/api/v1/schemes`}</pre>
          <p>Full reference: <a className="nsp-link" href="/api-explorer">/api-explorer</a> · cURL examples for every endpoint, with a Try-it panel.</p>
        </div>
      </section>
    </div>
  );
}
