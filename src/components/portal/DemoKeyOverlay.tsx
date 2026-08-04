"use client";

import { useEffect, useState } from "react";

/**
 * Floating bottom-right overlay that displays the raw demo API key
 * for anyone visiting the site. Intended for the live preview demo
 * only — option C in the design discussion.
 *
 * - Fetches the key from /api/v1/admin/demo-key on first mount.
 *   That endpoint auto-mints a key if none exists yet and returns
 *   the raw value. In a real deployment this endpoint would not exist.
 * - The key is fetched at runtime (not embedded in static HTML),
 *   so it doesn't appear in view-source of the prerendered pages,
 *   but it IS shown to every visitor via this overlay.
 * - The endpoint refuses to return a key if NODE_ENV === 'production'
 *   unless ALLOW_PUBLIC_DEMO_KEY=true is explicitly set.
 */

const ADMIN_SECRET_DEFAULT = "nsp_demo_admin_secret_change_me";

export function DemoKeyOverlay() {
  const [open, setOpen] = useState(false);
  const [key, setKey] = useState<string>("");
  const [keyId, setKeyId] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await fetch("/api/v1/admin/demo-key", {
          headers: { "X-Admin-Secret": ADMIN_SECRET_DEFAULT },
        });
        if (!r.ok) {
          const j = await r.json().catch(() => ({}));
          if (!cancelled) setError(j.message || `Failed (${r.status})`);
          return;
        }
        const j = await r.json();
        if (!cancelled) {
          setKey(j.apiKey || "");
          setKeyId(j.key?.id || "");
        }
      } catch (e: any) {
        if (!cancelled) setError(e?.message || "Network error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const copy = async () => {
    if (!key) return;
    try {
      await navigator.clipboard.writeText(key);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  };

  return (
    <>
      {/* Persistent pill — always visible, low-prominence. */}
      <div
        style={{
          position: "fixed",
          right: 12,
          bottom: 12,
          zIndex: 60,
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
        }}
      >
        {!open && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 border-2 border-[#fbbf24] bg-[#fef3c7] text-[#92400e] text-[11px] font-bold uppercase tracking-wider shadow-lg hover:bg-[#fde68a]"
            title="Show demo API key (option C — visible to every visitor)"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            DEMO API KEY
          </button>
        )}
        {open && (
          <div className="bg-white border-2 border-[#fbbf24] shadow-2xl" style={{ minWidth: 320 }}>
            <div className="flex items-center justify-between bg-[#fef3c7] px-2.5 py-1.5 border-b border-[#fbbf24]">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#92400e]">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                DEMO API KEY · visible to all visitors
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-[#92400e] hover:text-[#78350f] text-[14px] leading-none"
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <div className="p-2.5 text-[11px] text-slate-700 space-y-1.5">
              {error ? (
                <div className="text-[#991b1b]">
                  Failed to fetch: {error}
                </div>
              ) : !key ? (
                <div className="text-slate-500">Loading key…</div>
              ) : (
                <>
                  <div>
                    Anyone visiting this page can copy this key. Do not use in any real scenario. Mint a fresh key per environment.
                  </div>
                  <div className="flex items-stretch gap-1">
                    <input
                      readOnly
                      className="flex-1 px-2 py-1 border border-slate-300 bg-slate-50 font-mono text-[10.5px] text-slate-900"
                      value={key}
                      onFocus={(e) => e.currentTarget.select()}
                    />
                    <button
                      type="button"
                      onClick={copy}
                      className="px-2 py-1 bg-[#1d4ed8] text-white text-[10.5px] font-bold border border-[#1e3a8a] hover:bg-[#1e40af]"
                    >
                      {copied ? "COPIED" : "COPY"}
                    </button>
                  </div>
                  {keyId && (
                    <div className="text-[10px] text-slate-500">
                      Key ID: <span className="font-mono">{keyId}</span>
                    </div>
                  )}
                  <div className="text-[10px] text-slate-500 border-t border-slate-200 pt-1.5 mt-1.5">
                    Send it as <code className="bg-slate-100 px-1 font-mono">X-API-Key</code> on requests to <code className="bg-slate-100 px-1 font-mono">/api/v1/*</code>.
                    See <a className="text-[#1d4ed8] underline" href="/api-explorer">/api-explorer</a> for the full reference.
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
