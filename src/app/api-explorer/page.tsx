"use client";

import React, { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Key,
  Send,
  Copy,
  Check,
  ChevronRight,
  Shield,
  Zap,
  Crown,
  FileSearch,
  Rocket,
  BarChart3,
  AlertTriangle,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";

// ─── Types ───────────────────────────────────────────────────────────────────

type Tier = "FREE" | "STANDARD" | "PREMIUM";

interface GeneratedKey {
  apiKey: string;
  tier: Tier;
  owner: string;
  rateLimit: string;
  permissions: string[];
  expiresAt: string;
}

interface APIResponse {
  endpoint: string;
  method: string;
  status: number;
  data: unknown;
  timestamp: string;
}

// ─── Tier Cards ──────────────────────────────────────────────────────────────

const TIER_INFO: Record<
  Tier,
  {
    icon: React.ReactNode;
    color: string;
    bg: string;
    border: string;
    label: string;
    rate: string;
    features: string[];
  }
> = {
  FREE: {
    icon: <Shield size={20} />,
    color: "#6ee7b7",
    bg: "rgba(110,231,183,0.08)",
    border: "rgba(110,231,183,0.25)",
    label: "Free",
    rate: "10 req/min",
    features: ["List Scholarships", "Check Status"],
  },
  STANDARD: {
    icon: <Zap size={20} />,
    color: "#60a5fa",
    bg: "rgba(96,165,250,0.08)",
    border: "rgba(96,165,250,0.25)",
    label: "Standard",
    rate: "60 req/min",
    features: ["List Scholarships", "Submit Applications", "Check Status", "Advance Stage"],
  },
  PREMIUM: {
    icon: <Crown size={20} />,
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.08)",
    border: "rgba(245,158,11,0.25)",
    label: "Premium",
    rate: "300 req/min",
    features: [
      "All Standard features",
      "Read Applicant Data",
      "Analytics",
      "Webhooks",
    ],
  },
};

// ─── Component ───────────────────────────────────────────────────────────────

export default function NSPApiExplorerPage() {
  const [ownerName, setOwnerName] = useState("Hackathon Team");
  const [selectedTier, setSelectedTier] = useState<Tier>("PREMIUM");
  const [generatedKey, setGeneratedKey] = useState<GeneratedKey | null>(null);
  const [activeKey, setActiveKey] = useState("SETU-PREMIUM-DEMO-2026-HACKATHON");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [responses, setResponses] = useState<APIResponse[]>([]);
  const [activeTab, setActiveTab] = useState<"generate" | "explore" | "workflow">(
    "generate"
  );

  // ─── Generate Key ────────────────────────────────────────────────────────

  const handleGenerateKey = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/nsp/keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ owner: ownerName, tier: selectedTier }),
      });
      const data = await res.json();
      if (data.success) {
        setGeneratedKey({
          apiKey: data.apiKey,
          tier: data.tier,
          owner: data.owner,
          rateLimit: data.rateLimit,
          permissions: data.permissions,
          expiresAt: data.expiresAt,
        });
        setActiveKey(data.apiKey);
      }
    } catch (err) {
      console.error("Key generation failed:", err);
    } finally {
      setLoading(false);
    }
  }, [ownerName, selectedTier]);

  const copyKey = useCallback(() => {
    const key = generatedKey?.apiKey || activeKey;
    navigator.clipboard.writeText(key);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [generatedKey, activeKey]);

  // ─── API Calls ───────────────────────────────────────────────────────────

  const callAPI = useCallback(
    async (
      endpoint: string,
      method: "GET" | "POST" | "DELETE",
      body?: unknown
    ) => {
      setLoading(true);
      try {
        const options: RequestInit = {
          method,
          headers: {
            "Content-Type": "application/json",
            "x-api-key": activeKey,
          },
        };
        if (body && method !== "GET") {
          options.body = JSON.stringify(body);
        }
        const res = await fetch(endpoint, options);
        const data = await res.json();
        const entry: APIResponse = {
          endpoint,
          method,
          status: res.status,
          data,
          timestamp: new Date().toLocaleTimeString(),
        };
        setResponses((prev) => [entry, ...prev].slice(0, 10));
      } catch (err) {
        console.error("API call failed:", err);
      } finally {
        setLoading(false);
      }
    },
    [activeKey]
  );

  // ─── Full Workflow ───────────────────────────────────────────────────────

  const [workflowStep, setWorkflowStep] = useState(0);
  const [workflowAppId, setWorkflowAppId] = useState("");
  const [workflowRunning, setWorkflowRunning] = useState(false);

  const runFullWorkflow = useCallback(async () => {
    setWorkflowRunning(true);
    setWorkflowStep(0);
    setResponses([]);

    const headers = {
      "Content-Type": "application/json",
      "x-api-key": activeKey,
    };

    try {
      // Step 1: List scholarships
      setWorkflowStep(1);
      const listRes = await fetch("/api/nsp/scholarships?status=OPEN", {
        headers,
      });
      const listData = await listRes.json();
      setResponses((prev) => [
        {
          endpoint: "/api/nsp/scholarships?status=OPEN",
          method: "GET",
          status: listRes.status,
          data: listData,
          timestamp: new Date().toLocaleTimeString(),
        },
        ...prev,
      ]);

      await new Promise((r) => setTimeout(r, 1200));

      // Step 2: Submit application
      setWorkflowStep(2);
      const applyRes = await fetch("/api/nsp/apply", {
        method: "POST",
        headers,
        body: JSON.stringify({
          scholarshipId: "NSP-SS-OBC-004",
        }),
      });
      const applyData = await applyRes.json();
      const appId = applyData.applicationId;
      setWorkflowAppId(appId);
      setResponses((prev) => [
        {
          endpoint: "/api/nsp/apply",
          method: "POST",
          status: applyRes.status,
          data: applyData,
          timestamp: new Date().toLocaleTimeString(),
        },
        ...prev,
      ]);

      await new Promise((r) => setTimeout(r, 1200));

      // Step 3: Check status
      setWorkflowStep(3);
      const statusRes = await fetch(
        `/api/nsp/status?applicationId=${appId}`,
        { headers }
      );
      const statusData = await statusRes.json();
      setResponses((prev) => [
        {
          endpoint: `/api/nsp/status?applicationId=${appId}`,
          method: "GET",
          status: statusRes.status,
          data: statusData,
          timestamp: new Date().toLocaleTimeString(),
        },
        ...prev,
      ]);

      await new Promise((r) => setTimeout(r, 1200));

      // Steps 4–8: Advance stages
      for (let i = 4; i <= 8; i++) {
        setWorkflowStep(i);
        const advRes = await fetch("/api/nsp/status", {
          method: "POST",
          headers,
          body: JSON.stringify({ applicationId: appId }),
        });
        const advData = await advRes.json();
        setResponses((prev) => [
          {
            endpoint: "/api/nsp/status (advance)",
            method: "POST",
            status: advRes.status,
            data: advData,
            timestamp: new Date().toLocaleTimeString(),
          },
          ...prev,
        ]);
        await new Promise((r) => setTimeout(r, 1000));
      }

      setWorkflowStep(9);
    } catch (err) {
      console.error("Workflow failed:", err);
    } finally {
      setWorkflowRunning(false);
    }
  }, [activeKey]);

  // ─── Render ──────────────────────────────────────────────────────────────

  const WORKFLOW_LABELS = [
    "Ready",
    "Fetching Scholarships…",
    "Submitting Application…",
    "Checking Status…",
    "Institute Verification…",
    "District Verification…",
    "State Verification…",
    "Central Review…",
    "Approval & Disbursement…",
    "✅ Workflow Complete!",
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #0a0e1a 0%, #111827 50%, #0f172a 100%)",
        color: "#e2e8f0",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      {/* Header */}
      <header
        style={{
          padding: "20px 32px",
          display: "flex",
          alignItems: "center",
          gap: 16,
          borderBottom: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <Link
          href="/"
          style={{
            color: "#94a3b8",
            textDecoration: "none",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <ArrowLeft size={16} />
          Home
        </Link>
        <div style={{ flex: 1 }} />
        <h1
          style={{
            fontSize: 20,
            fontWeight: 700,
            background: "linear-gradient(135deg, #f59e0b, #ef4444)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          🔐 Mock NSP API Explorer
        </h1>
        <div style={{ flex: 1 }} />
        <span
          style={{
            fontSize: 11,
            background: "rgba(245,158,11,0.15)",
            color: "#f59e0b",
            padding: "4px 10px",
            borderRadius: 6,
            fontWeight: 600,
          }}
        >
          HACKATHON MOCK
        </span>
      </header>

      {/* Tabs */}
      <nav
        style={{
          display: "flex",
          gap: 0,
          padding: "0 32px",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        {(
          [
            { key: "generate", label: "🔑 Generate Key", icon: <Key size={14} /> },
            { key: "explore", label: "📡 API Explorer", icon: <FileSearch size={14} /> },
            { key: "workflow", label: "🚀 Full Workflow", icon: <Rocket size={14} /> },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              padding: "14px 24px",
              background: "none",
              border: "none",
              color: activeTab === tab.key ? "#f59e0b" : "#94a3b8",
              fontWeight: activeTab === tab.key ? 700 : 400,
              fontSize: 14,
              cursor: "pointer",
              borderBottom:
                activeTab === tab.key ? "2px solid #f59e0b" : "2px solid transparent",
              display: "flex",
              alignItems: "center",
              gap: 6,
              transition: "all 0.2s",
            }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </nav>

      <main style={{ padding: "32px", maxWidth: 1200, margin: "0 auto" }}>
        <AnimatePresence mode="wait">
          {/* ─── Tab: Generate Key ──────────────────────────────────────── */}
          {activeTab === "generate" && (
            <motion.div
              key="generate"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              {/* Tier Selection */}
              <h2 style={{ fontSize: 16, marginBottom: 20, color: "#cbd5e1" }}>
                Select API Key Tier
              </h2>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                  gap: 16,
                  marginBottom: 28,
                }}
              >
                {(Object.keys(TIER_INFO) as Tier[]).map((tier) => {
                  const info = TIER_INFO[tier];
                  const isSelected = selectedTier === tier;
                  return (
                    <motion.button
                      key={tier}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSelectedTier(tier)}
                      style={{
                        padding: 20,
                        borderRadius: 12,
                        background: isSelected ? info.bg : "rgba(255,255,255,0.02)",
                        border: `2px solid ${isSelected ? info.color : "rgba(255,255,255,0.08)"}`,
                        cursor: "pointer",
                        textAlign: "left",
                        color: "#e2e8f0",
                        transition: "all 0.2s",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          marginBottom: 10,
                          color: info.color,
                        }}
                      >
                        {info.icon}
                        <span style={{ fontWeight: 700, fontSize: 16 }}>{info.label}</span>
                        <span
                          style={{
                            marginLeft: "auto",
                            fontSize: 11,
                            opacity: 0.7,
                          }}
                        >
                          {info.rate}
                        </span>
                      </div>
                      <ul
                        style={{
                          listStyle: "none",
                          padding: 0,
                          margin: 0,
                          fontSize: 13,
                        }}
                      >
                        {info.features.map((f) => (
                          <li
                            key={f}
                            style={{
                              padding: "3px 0",
                              color: "#94a3b8",
                              display: "flex",
                              alignItems: "center",
                              gap: 6,
                            }}
                          >
                            <ChevronRight size={10} style={{ color: info.color }} />
                            {f}
                          </li>
                        ))}
                      </ul>
                    </motion.button>
                  );
                })}
              </div>

              {/* Owner Input */}
              <div
                style={{
                  display: "flex",
                  gap: 12,
                  alignItems: "center",
                  marginBottom: 20,
                }}
              >
                <input
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="Key owner name"
                  style={{
                    flex: 1,
                    padding: "12px 16px",
                    borderRadius: 8,
                    border: "1px solid rgba(255,255,255,0.1)",
                    background: "rgba(255,255,255,0.04)",
                    color: "#e2e8f0",
                    fontSize: 14,
                    outline: "none",
                  }}
                />
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleGenerateKey}
                  disabled={loading}
                  style={{
                    padding: "12px 28px",
                    borderRadius: 8,
                    background: "linear-gradient(135deg, #f59e0b, #ef4444)",
                    border: "none",
                    color: "#fff",
                    fontWeight: 700,
                    fontSize: 14,
                    cursor: loading ? "wait" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <Key size={16} />
                  {loading ? "Generating…" : "Generate API Key"}
                </motion.button>
              </div>

              {/* Generated Key Display */}
              {generatedKey && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{
                    padding: 24,
                    borderRadius: 12,
                    background: "rgba(245,158,11,0.06)",
                    border: "1px solid rgba(245,158,11,0.2)",
                  }}
                >
                  <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 8 }}>
                    YOUR API KEY
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      marginBottom: 16,
                    }}
                  >
                    <code
                      style={{
                        flex: 1,
                        padding: "12px 16px",
                        borderRadius: 8,
                        background: "rgba(0,0,0,0.4)",
                        color: "#f59e0b",
                        fontSize: 15,
                        fontFamily: "monospace",
                        letterSpacing: 0.5,
                      }}
                    >
                      {generatedKey.apiKey}
                    </code>
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={copyKey}
                      style={{
                        padding: "10px 14px",
                        borderRadius: 8,
                        background: "rgba(255,255,255,0.06)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        color: copied ? "#6ee7b7" : "#94a3b8",
                        cursor: "pointer",
                      }}
                    >
                      {copied ? <Check size={16} /> : <Copy size={16} />}
                    </motion.button>
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                      gap: 12,
                      fontSize: 13,
                      color: "#94a3b8",
                    }}
                  >
                    <div>
                      <strong>Tier:</strong> {generatedKey.tier}
                    </div>
                    <div>
                      <strong>Owner:</strong> {generatedKey.owner}
                    </div>
                    <div>
                      <strong>Rate Limit:</strong> {generatedKey.rateLimit}
                    </div>
                    <div>
                      <strong>Expires:</strong>{" "}
                      {new Date(generatedKey.expiresAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div style={{ marginTop: 12, fontSize: 12, color: "#64748b" }}>
                    <strong>Permissions:</strong>{" "}
                    {generatedKey.permissions.join(", ")}
                  </div>
                </motion.div>
              )}

              {/* Default Demo Key Notice */}
              <div
                style={{
                  marginTop: 24,
                  padding: 16,
                  borderRadius: 8,
                  background: "rgba(96,165,250,0.06)",
                  border: "1px solid rgba(96,165,250,0.15)",
                  fontSize: 13,
                  color: "#94a3b8",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <AlertTriangle size={16} style={{ color: "#60a5fa" }} />
                <div>
                  <strong>Pre-seeded Demo Key:</strong>{" "}
                  <code
                    style={{
                      color: "#60a5fa",
                      fontFamily: "monospace",
                      fontSize: 12,
                    }}
                  >
                    SETU-PREMIUM-DEMO-2026-HACKATHON
                  </code>{" "}
                  — works instantly with all endpoints.
                </div>
              </div>
            </motion.div>
          )}

          {/* ─── Tab: API Explorer ──────────────────────────────────────── */}
          {activeTab === "explore" && (
            <motion.div
              key="explore"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              {/* Active Key Display */}
              <div
                style={{
                  marginBottom: 20,
                  padding: 14,
                  borderRadius: 8,
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.06)",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  fontSize: 13,
                }}
              >
                <Key size={14} style={{ color: "#f59e0b" }} />
                <span style={{ color: "#94a3b8" }}>Active Key:</span>
                <code
                  style={{
                    color: "#f59e0b",
                    fontFamily: "monospace",
                    fontSize: 12,
                  }}
                >
                  {activeKey}
                </code>
              </div>

              {/* Endpoint Buttons */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                  gap: 12,
                  marginBottom: 24,
                }}
              >
                {[
                  {
                    label: "List All Scholarships",
                    method: "GET" as const,
                    endpoint: "/api/nsp/scholarships",
                    icon: <FileSearch size={16} />,
                  },
                  {
                    label: "Open Scholarships Only",
                    method: "GET" as const,
                    endpoint: "/api/nsp/scholarships?status=OPEN",
                    icon: <FileSearch size={16} />,
                  },
                  {
                    label: "OBC Scholarships",
                    method: "GET" as const,
                    endpoint: "/api/nsp/scholarships?category=OBC",
                    icon: <FileSearch size={16} />,
                  },
                  {
                    label: "Submit Demo Application",
                    method: "POST" as const,
                    endpoint: "/api/nsp/apply",
                    body: { scholarshipId: "NSP-SS-OBC-004" },
                    icon: <Send size={16} />,
                  },
                  {
                    label: "List All Applications",
                    method: "GET" as const,
                    endpoint: "/api/nsp/status",
                    icon: <BarChart3 size={16} />,
                  },
                  {
                    label: "List All API Keys",
                    method: "GET" as const,
                    endpoint: "/api/nsp/keys",
                    icon: <Key size={16} />,
                  },
                ].map((btn) => (
                  <motion.button
                    key={btn.label}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() =>
                      callAPI(
                        btn.endpoint,
                        btn.method,
                        "body" in btn ? btn.body : undefined
                      )
                    }
                    disabled={loading}
                    style={{
                      padding: "14px 18px",
                      borderRadius: 10,
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      color: "#e2e8f0",
                      cursor: "pointer",
                      textAlign: "left",
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      fontSize: 13,
                      fontWeight: 500,
                      transition: "all 0.2s",
                    }}
                  >
                    {btn.icon}
                    {btn.label}
                    <span
                      style={{
                        marginLeft: "auto",
                        fontSize: 10,
                        fontWeight: 700,
                        color:
                          btn.method === "POST" ? "#60a5fa" : "#6ee7b7",
                        background:
                          btn.method === "POST"
                            ? "rgba(96,165,250,0.1)"
                            : "rgba(110,231,183,0.1)",
                        padding: "2px 8px",
                        borderRadius: 4,
                      }}
                    >
                      {btn.method}
                    </span>
                  </motion.button>
                ))}
              </div>

              {/* Response Log */}
              <h3 style={{ fontSize: 14, marginBottom: 12, color: "#cbd5e1" }}>
                Response Log
              </h3>
              <div
                style={{
                  maxHeight: 500,
                  overflowY: "auto",
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                {responses.length === 0 && (
                  <div
                    style={{
                      textAlign: "center",
                      padding: 40,
                      color: "#64748b",
                      fontSize: 14,
                    }}
                  >
                    Click an endpoint button above to see the response here.
                  </div>
                )}
                {responses.map((r, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    style={{
                      padding: 16,
                      borderRadius: 10,
                      background: "rgba(0,0,0,0.3)",
                      border: `1px solid ${r.status < 400 ? "rgba(110,231,183,0.15)" : "rgba(239,68,68,0.2)"}`,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        marginBottom: 8,
                        fontSize: 12,
                      }}
                    >
                      <span
                        style={{
                          fontWeight: 700,
                          color:
                            r.method === "POST" ? "#60a5fa" : "#6ee7b7",
                        }}
                      >
                        {r.method}
                      </span>
                      <span style={{ color: "#94a3b8" }}>{r.endpoint}</span>
                      <span style={{ marginLeft: "auto", color: "#64748b" }}>
                        {r.timestamp}
                      </span>
                      <span
                        style={{
                          fontWeight: 700,
                          color:
                            r.status < 400 ? "#6ee7b7" : "#f87171",
                        }}
                      >
                        {r.status}
                      </span>
                    </div>
                    <pre
                      style={{
                        fontSize: 11,
                        color: "#94a3b8",
                        margin: 0,
                        overflowX: "auto",
                        maxHeight: 200,
                        fontFamily: "monospace",
                        lineHeight: 1.5,
                      }}
                    >
                      {JSON.stringify(r.data, null, 2)}
                    </pre>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* ─── Tab: Full Workflow ─────────────────────────────────────── */}
          {activeTab === "workflow" && (
            <motion.div
              key="workflow"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <div
                style={{
                  textAlign: "center",
                  marginBottom: 32,
                }}
              >
                <h2
                  style={{
                    fontSize: 20,
                    fontWeight: 700,
                    marginBottom: 8,
                    background: "linear-gradient(135deg, #f59e0b, #ef4444)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  🚀 End-to-End Mock NSP Workflow
                </h2>
                <p style={{ color: "#94a3b8", fontSize: 14 }}>
                  Demonstrates the complete lifecycle: Fetch Scholarships → Submit
                  Application → Track through all verification stages → Disbursement
                </p>
              </div>

              {/* Workflow Progress */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                  marginBottom: 24,
                }}
              >
                {WORKFLOW_LABELS.map((label, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      padding: "10px 16px",
                      borderRadius: 8,
                      background:
                        idx < workflowStep
                          ? "rgba(110,231,183,0.06)"
                          : idx === workflowStep && workflowRunning
                          ? "rgba(245,158,11,0.08)"
                          : "rgba(255,255,255,0.02)",
                      border: `1px solid ${
                        idx < workflowStep
                          ? "rgba(110,231,183,0.2)"
                          : idx === workflowStep && workflowRunning
                          ? "rgba(245,158,11,0.3)"
                          : "rgba(255,255,255,0.05)"
                      }`,
                      transition: "all 0.3s",
                    }}
                  >
                    <div
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 11,
                        fontWeight: 700,
                        background:
                          idx < workflowStep
                            ? "#6ee7b7"
                            : idx === workflowStep && workflowRunning
                            ? "#f59e0b"
                            : "rgba(255,255,255,0.06)",
                        color:
                          idx < workflowStep || (idx === workflowStep && workflowRunning)
                            ? "#0a0e1a"
                            : "#64748b",
                      }}
                    >
                      {idx < workflowStep ? (
                        <Check size={12} />
                      ) : idx === workflowStep && workflowRunning ? (
                        <RefreshCw size={12} className="spin" />
                      ) : (
                        idx
                      )}
                    </div>
                    <span
                      style={{
                        fontSize: 13,
                        color:
                          idx < workflowStep
                            ? "#6ee7b7"
                            : idx === workflowStep && workflowRunning
                            ? "#f59e0b"
                            : "#64748b",
                        fontWeight: idx === workflowStep ? 600 : 400,
                      }}
                    >
                      {label}
                    </span>
                  </div>
                ))}
              </div>

              {workflowAppId && (
                <div
                  style={{
                    padding: 14,
                    borderRadius: 8,
                    background: "rgba(96,165,250,0.06)",
                    border: "1px solid rgba(96,165,250,0.15)",
                    fontSize: 13,
                    color: "#94a3b8",
                    marginBottom: 20,
                    textAlign: "center",
                  }}
                >
                  Application ID:{" "}
                  <code style={{ color: "#60a5fa", fontFamily: "monospace" }}>
                    {workflowAppId}
                  </code>
                </div>
              )}

              <div style={{ textAlign: "center" }}>
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={runFullWorkflow}
                  disabled={workflowRunning}
                  style={{
                    padding: "14px 40px",
                    borderRadius: 10,
                    background: workflowRunning
                      ? "rgba(255,255,255,0.06)"
                      : "linear-gradient(135deg, #f59e0b, #ef4444)",
                    border: "none",
                    color: "#fff",
                    fontWeight: 700,
                    fontSize: 15,
                    cursor: workflowRunning ? "wait" : "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <Rocket size={18} />
                  {workflowRunning ? "Running…" : "Run Full Workflow Demo"}
                </motion.button>
              </div>

              {/* Response Log */}
              {responses.length > 0 && (
                <div style={{ marginTop: 28 }}>
                  <h3 style={{ fontSize: 14, marginBottom: 12, color: "#cbd5e1" }}>
                    Workflow Responses
                  </h3>
                  <div
                    style={{
                      maxHeight: 400,
                      overflowY: "auto",
                      display: "flex",
                      flexDirection: "column",
                      gap: 8,
                    }}
                  >
                    {responses.map((r, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        style={{
                          padding: 14,
                          borderRadius: 8,
                          background: "rgba(0,0,0,0.3)",
                          border: "1px solid rgba(255,255,255,0.06)",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                            marginBottom: 6,
                            fontSize: 11,
                          }}
                        >
                          <span style={{ fontWeight: 700, color: r.method === "POST" ? "#60a5fa" : "#6ee7b7" }}>
                            {r.method}
                          </span>
                          <span style={{ color: "#94a3b8" }}>{r.endpoint}</span>
                          <span style={{ marginLeft: "auto", fontWeight: 700, color: r.status < 400 ? "#6ee7b7" : "#f87171" }}>
                            {r.status}
                          </span>
                        </div>
                        <pre
                          style={{
                            fontSize: 10,
                            color: "#64748b",
                            margin: 0,
                            overflowX: "auto",
                            maxHeight: 140,
                            fontFamily: "monospace",
                          }}
                        >
                          {JSON.stringify(r.data, null, 2)}
                        </pre>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <style jsx global>{`
        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }
        .spin {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  );
}
