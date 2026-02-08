import { useState } from "react";

const COLORS = {
  bg: "#0f1117",
  surface: "#1a1d27",
  surfaceHover: "#232736",
  border: "#2a2e3d",
  accent: "#f97316",
  accentMuted: "#f9731620",
  accentSoft: "#f9731640",
  green: "#22c55e",
  greenMuted: "#22c55e20",
  blue: "#3b82f6",
  blueMuted: "#3b82f620",
  purple: "#a855f7",
  purpleMuted: "#a855f720",
  red: "#ef4444",
  redMuted: "#ef444420",
  yellow: "#eab308",
  yellowMuted: "#eab30820",
  text: "#e2e8f0",
  textMuted: "#94a3b8",
  textDim: "#64748b",
};

const stateMachine = [
  { state: "Draft", color: COLORS.textDim, desc: "Customer uploads photos & item details" },
  { state: "Priced", color: COLORS.blue, desc: "Pricing engine calculates deterministic price" },
  { state: "Booked", color: COLORS.purple, desc: "Payment captured, funds held in escrow" },
  { state: "Offered", color: COLORS.yellow, desc: "Job dispatched to eligible providers (cascade)" },
  { state: "Accepted", color: COLORS.accent, desc: "Provider accepted, preparing to depart" },
  { state: "En Route", color: COLORS.accent, desc: "GPS tracking active, ETA visible to customer" },
  { state: "On Site", color: COLORS.accent, desc: "Provider at location performing removal" },
  { state: "Completed", color: COLORS.green, desc: "Post-job photos uploaded, pending confirmation" },
  { state: "Confirmed", color: COLORS.green, desc: "Customer confirmed, escrow released" },
  { state: "Paid Out", color: COLORS.green, desc: "Provider payout transferred — terminal state" },
];

const services = [
  {
    name: "Job Service",
    icon: "📋",
    color: COLORS.accent,
    bg: COLORS.accentMuted,
    desc: "State machine, CRUD, lifecycle management. Enforces all transition guards.",
    tech: ["PostgreSQL", "Redis Cache", "Event Emitter"],
  },
  {
    name: "Pricing Engine",
    icon: "💰",
    color: COLORS.green,
    bg: COLORS.greenMuted,
    desc: "Deterministic pricing: labor + volume + weight + distance + surcharges + platform fee.",
    tech: ["Pure Functions", "Redis Config Cache", "< 50ms Response"],
  },
  {
    name: "Matching & Dispatch",
    icon: "🎯",
    color: COLORS.blue,
    bg: COLORS.blueMuted,
    desc: "Weighted scoring (distance 40%, rating 30%, completion 20%, recency 10%). Cascade offers with 2-min timeout.",
    tech: ["PostGIS", "Scoring Algorithm", "SQS Queue"],
  },
  {
    name: "Payment Service",
    icon: "💳",
    color: COLORS.purple,
    bg: COLORS.purpleMuted,
    desc: "Stripe Connect: capture → escrow → split payout. 48hr auto-confirm. Dispute freeze.",
    tech: ["Stripe Connect", "Webhooks", "Escrow Logic"],
  },
  {
    name: "GPS Tracker",
    icon: "📍",
    color: COLORS.yellow,
    bg: COLORS.yellowMuted,
    desc: "5s updates en-route, geofencing for arrival/departure, ETA via Google Directions API.",
    tech: ["TimescaleDB", "Redis PubSub", "WebSockets"],
  },
  {
    name: "Provider Vetting",
    icon: "🛡️",
    color: COLORS.red,
    bg: COLORS.redMuted,
    desc: "Identity + background check (Checkr), insurance upload, vehicle verification, admin approval gate.",
    tech: ["Checkr API", "S3 Documents", "Admin Queue"],
  },
];

const pricingInputs = [
  { label: "Volume", example: "3 cu yd", icon: "📦" },
  { label: "Weight", example: "400 lbs", icon: "⚖️" },
  { label: "Labor Time", example: "45 min", icon: "⏱️" },
  { label: "Distance", example: "8.2 mi", icon: "🚛" },
  { label: "Disposal Fee", example: "$35/cu yd", icon: "🏭" },
  { label: "Access", example: "2nd floor", icon: "🪜" },
];

const tabs = [
  { id: "arch", label: "Architecture" },
  { id: "state", label: "State Machine" },
  { id: "pricing", label: "Pricing Engine" },
  { id: "dispatch", label: "Dispatch Flow" },
  { id: "payment", label: "Payment Flow" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("arch");
  const [hoveredService, setHoveredService] = useState(null);
  const [activeState, setActiveState] = useState(null);

  return (
    <div style={{ background: COLORS.bg, color: COLORS.text, minHeight: "100vh", fontFamily: "'IBM Plex Sans', -apple-system, sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={{ padding: "32px 32px 0", borderBottom: `1px solid ${COLORS.border}` }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 16, marginBottom: 8 }}>
          <h1 style={{ fontSize: 28, fontWeight: 700, margin: 0, letterSpacing: "-0.02em" }}>
            <span style={{ color: COLORS.accent }}>Haul</span>Away
          </h1>
          <span style={{ fontSize: 13, color: COLORS.textDim, fontFamily: "'IBM Plex Mono', monospace" }}>v1.0 MVP</span>
        </div>
        <p style={{ color: COLORS.textMuted, fontSize: 14, margin: "0 0 20px", maxWidth: 600 }}>
          Two-sided junk removal marketplace — platform-controlled pricing, automated dispatch, GPS tracking, escrowed payments.
        </p>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4 }}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: "10px 20px",
                background: activeTab === tab.id ? COLORS.surface : "transparent",
                color: activeTab === tab.id ? COLORS.text : COLORS.textDim,
                border: "none",
                borderRadius: "8px 8px 0 0",
                cursor: "pointer",
                fontSize: 13,
                fontWeight: activeTab === tab.id ? 600 : 400,
                fontFamily: "inherit",
                borderBottom: activeTab === tab.id ? `2px solid ${COLORS.accent}` : "2px solid transparent",
                transition: "all 0.15s",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: 32 }}>
        {activeTab === "arch" && (
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 600, margin: "0 0 20px", color: COLORS.textMuted }}>Service Architecture</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 16 }}>
              {services.map((svc) => (
                <div
                  key={svc.name}
                  onMouseEnter={() => setHoveredService(svc.name)}
                  onMouseLeave={() => setHoveredService(null)}
                  style={{
                    background: hoveredService === svc.name ? COLORS.surfaceHover : COLORS.surface,
                    border: `1px solid ${hoveredService === svc.name ? svc.color + "60" : COLORS.border}`,
                    borderRadius: 12,
                    padding: 24,
                    cursor: "default",
                    transition: "all 0.2s",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: 10, background: svc.bg,
                      display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20,
                    }}>
                      {svc.icon}
                    </div>
                    <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>{svc.name}</h3>
                  </div>
                  <p style={{ color: COLORS.textMuted, fontSize: 13, lineHeight: 1.6, margin: "0 0 14px" }}>{svc.desc}</p>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {svc.tech.map((t) => (
                      <span key={t} style={{
                        fontSize: 11, padding: "3px 8px", borderRadius: 4,
                        background: svc.bg, color: svc.color, fontFamily: "'IBM Plex Mono', monospace",
                      }}>
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Data Layer */}
            <h2 style={{ fontSize: 18, fontWeight: 600, margin: "32px 0 16px", color: COLORS.textMuted }}>Data Layer</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 12 }}>
              {[
                { name: "PostgreSQL + PostGIS", role: "Primary datastore", icon: "🐘" },
                { name: "TimescaleDB", role: "GPS telemetry", icon: "📈" },
                { name: "Redis", role: "Cache + PubSub", icon: "⚡" },
                { name: "S3 / CDN", role: "Photos & docs", icon: "📸" },
                { name: "SQS / SNS", role: "Event bus", icon: "📨" },
              ].map((d) => (
                <div key={d.name} style={{
                  background: COLORS.surface, border: `1px solid ${COLORS.border}`,
                  borderRadius: 10, padding: "16px 20px", display: "flex", alignItems: "center", gap: 12,
                }}>
                  <span style={{ fontSize: 24 }}>{d.icon}</span>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{d.name}</div>
                    <div style={{ fontSize: 11, color: COLORS.textDim }}>{d.role}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "state" && (
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 600, margin: "0 0 20px", color: COLORS.textMuted }}>Job State Machine</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {stateMachine.map((s, i) => (
                <div
                  key={s.state}
                  onClick={() => setActiveState(activeState === i ? null : i)}
                  style={{
                    display: "flex", alignItems: "center", gap: 16, padding: "14px 20px",
                    background: activeState === i ? COLORS.surfaceHover : COLORS.surface,
                    border: `1px solid ${activeState === i ? s.color + "50" : COLORS.border}`,
                    borderRadius: 10, cursor: "pointer", transition: "all 0.15s",
                  }}
                >
                  {/* Step number */}
                  <div style={{
                    width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
                    background: s.color + "20", color: s.color,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 12, fontWeight: 700, fontFamily: "'IBM Plex Mono', monospace",
                  }}>
                    {i + 1}
                  </div>

                  {/* Connector line */}
                  {i < stateMachine.length - 1 && (
                    <div style={{
                      position: "absolute", left: 45, top: "100%", width: 2, height: 2,
                      background: COLORS.border,
                    }} />
                  )}

                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, fontFamily: "'IBM Plex Mono', monospace", color: s.color }}>
                      {s.state}
                    </div>
                    {activeState === i && (
                      <div style={{ fontSize: 12, color: COLORS.textMuted, marginTop: 4, lineHeight: 1.5 }}>
                        {s.desc}
                      </div>
                    )}
                  </div>

                  {i < stateMachine.length - 1 && (
                    <span style={{ color: COLORS.textDim, fontSize: 18 }}>→</span>
                  )}
                </div>
              ))}
            </div>

            {/* Side states */}
            <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
              {[
                { state: "Disputed", color: COLORS.red, from: "From Completed or Confirmed" },
                { state: "Cancelled", color: COLORS.textDim, from: "From Draft, Priced, Booked, or Offered" },
              ].map((s) => (
                <div key={s.state} style={{
                  flex: 1, padding: "14px 20px", background: COLORS.surface,
                  border: `1px solid ${s.color}30`, borderRadius: 10,
                  borderLeft: `3px solid ${s.color}`,
                }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: s.color, fontFamily: "'IBM Plex Mono', monospace" }}>
                    ⚠ {s.state}
                  </div>
                  <div style={{ fontSize: 11, color: COLORS.textDim, marginTop: 4 }}>{s.from}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "pricing" && (
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 600, margin: "0 0 20px", color: COLORS.textMuted }}>Deterministic Pricing Engine</h2>

            {/* Inputs */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 24 }}>
              {pricingInputs.map((inp) => (
                <div key={inp.label} style={{
                  background: COLORS.surface, border: `1px solid ${COLORS.border}`,
                  borderRadius: 10, padding: "14px 16px", display: "flex", alignItems: "center", gap: 10,
                }}>
                  <span style={{ fontSize: 20 }}>{inp.icon}</span>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 600 }}>{inp.label}</div>
                    <div style={{ fontSize: 11, color: COLORS.textDim, fontFamily: "'IBM Plex Mono', monospace" }}>{inp.example}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Formula */}
            <div style={{
              background: COLORS.surface, border: `1px solid ${COLORS.border}`,
              borderRadius: 12, padding: 24, fontFamily: "'IBM Plex Mono', monospace",
            }}>
              <div style={{ fontSize: 12, color: COLORS.accent, fontWeight: 600, marginBottom: 16, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Customer Price Formula
              </div>

              {[
                { label: "Base Labor", formula: "labor_rate × estimated_minutes", color: COLORS.blue },
                { label: "Volume", formula: "volume_cuyd × volume_rate", color: COLORS.green },
                { label: "Weight", formula: "weight_lbs × weight_rate", color: COLORS.purple },
                { label: "Distance", formula: "disposal_miles × mileage_rate", color: COLORS.yellow },
                { label: "Access", formula: "stairs + carry_distance + disassembly", color: COLORS.red },
                { label: "Platform Fee", formula: "subtotal × fee_percentage", color: COLORS.accent },
                { label: "Disposal Cost", formula: "volume × site_fee_per_cuyd", color: COLORS.textDim },
              ].map((line, i) => (
                <div key={line.label} style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "8px 0", borderTop: i > 0 ? `1px solid ${COLORS.border}` : "none",
                }}>
                  <span style={{ color: line.color, fontSize: 16, width: 20, textAlign: "center" }}>
                    {i === 0 ? "=" : "+"}
                  </span>
                  <span style={{ fontSize: 12, color: COLORS.text, width: 120, fontWeight: 500 }}>{line.label}</span>
                  <span style={{ fontSize: 11, color: COLORS.textMuted }}>{line.formula}</span>
                </div>
              ))}

              <div style={{ marginTop: 16, paddingTop: 16, borderTop: `2px solid ${COLORS.accent}40` }}>
                <div style={{ fontSize: 12, color: COLORS.green, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  Provider Payout
                </div>
                <div style={{ fontSize: 13, color: COLORS.textMuted, marginTop: 6 }}>
                  = customer_price − platform_fee − disposal_cost
                </div>
              </div>
            </div>

            <div style={{
              marginTop: 16, padding: "12px 16px", background: COLORS.greenMuted,
              borderRadius: 8, border: `1px solid ${COLORS.green}30`,
              fontSize: 12, color: COLORS.green,
            }}>
              ⚡ Pure function with cached config — target latency &lt; 50ms. No ML, no external API calls.
            </div>
          </div>
        )}

        {activeTab === "dispatch" && (
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 600, margin: "0 0 20px", color: COLORS.textMuted }}>Provider Matching & Cascade Dispatch</h2>

            {/* Scoring weights */}
            <div style={{
              background: COLORS.surface, border: `1px solid ${COLORS.border}`,
              borderRadius: 12, padding: 24, marginBottom: 20,
            }}>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 16 }}>Scoring Weights</div>
              {[
                { factor: "GPS Distance", weight: 40, color: COLORS.blue },
                { factor: "Provider Rating", weight: 30, color: COLORS.green },
                { factor: "Completion Rate", weight: 20, color: COLORS.purple },
                { factor: "Recency Bonus", weight: 10, color: COLORS.yellow },
              ].map((w) => (
                <div key={w.factor} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
                  <div style={{ width: 100, fontSize: 12, color: COLORS.textMuted }}>{w.factor}</div>
                  <div style={{ flex: 1, height: 24, background: COLORS.bg, borderRadius: 6, overflow: "hidden" }}>
                    <div style={{
                      width: `${w.weight}%`, height: "100%", background: w.color + "60",
                      borderRadius: 6, display: "flex", alignItems: "center", paddingLeft: 8,
                    }}>
                      <span style={{ fontSize: 11, fontWeight: 600, color: w.color, fontFamily: "'IBM Plex Mono', monospace" }}>
                        {w.weight}%
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Cascade flow */}
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Cascade Dispatch Flow</div>
            {[
              { step: 1, title: "Query Eligible Providers", desc: "Filter by: approved status, available, capacity ≥ volume, category match, rating ≥ 3.5, within 15mi radius" },
              { step: 2, title: "Score & Rank", desc: "Apply weighted scoring algorithm, sort descending" },
              { step: 3, title: "Offer to #1 Provider", desc: "Push notification with job summary. 2-minute response window." },
              { step: 4, title: "Await Response", desc: "Accept → job transitions to 'Accepted'. Decline/Timeout → cascade to next provider." },
              { step: 5, title: "Exhaust List or Match", desc: "If all decline: cancel job, refund customer, notify." },
            ].map((s) => (
              <div key={s.step} style={{
                display: "flex", gap: 16, padding: "16px 20px",
                background: COLORS.surface, border: `1px solid ${COLORS.border}`,
                borderRadius: 10, marginBottom: 8,
              }}>
                <div style={{
                  width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
                  background: COLORS.accentMuted, color: COLORS.accent,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 14, fontWeight: 700, fontFamily: "'IBM Plex Mono', monospace",
                }}>
                  {s.step}
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{s.title}</div>
                  <div style={{ fontSize: 12, color: COLORS.textMuted, marginTop: 2, lineHeight: 1.5 }}>{s.desc}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "payment" && (
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 600, margin: "0 0 20px", color: COLORS.textMuted }}>Stripe Connect Payment Flow</h2>

            {/* Payment timeline */}
            {[
              { phase: "Capture", icon: "💳", color: COLORS.blue, event: "Customer books job", detail: "PaymentIntent created + captured. Funds held by Stripe." },
              { phase: "Escrow", icon: "🔒", color: COLORS.yellow, event: "Job in progress", detail: "Funds held. No transfers until completion confirmed." },
              { phase: "Release", icon: "✅", color: COLORS.green, event: "Customer confirms (or 48hr auto)", detail: "Escrow released. Split payout initiated." },
              { phase: "Payout", icon: "💸", color: COLORS.accent, event: "Funds distributed", detail: "Provider receives payout via Connected Account. Platform retains fee." },
            ].map((p, i) => (
              <div key={p.phase} style={{ display: "flex", gap: 20, marginBottom: 4 }}>
                {/* Timeline line */}
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 40 }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: "50%", background: p.color + "20",
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18,
                    border: `2px solid ${p.color}`,
                  }}>
                    {p.icon}
                  </div>
                  {i < 3 && <div style={{ width: 2, flex: 1, background: COLORS.border, minHeight: 20 }} />}
                </div>

                <div style={{
                  flex: 1, padding: "10px 20px 24px",
                  background: COLORS.surface, borderRadius: 10,
                  border: `1px solid ${COLORS.border}`, marginBottom: 8,
                }}>
                  <div style={{
                    fontSize: 11, fontWeight: 600, color: p.color, textTransform: "uppercase",
                    letterSpacing: "0.05em", fontFamily: "'IBM Plex Mono', monospace",
                  }}>
                    {p.phase}
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 600, marginTop: 4 }}>{p.event}</div>
                  <div style={{ fontSize: 12, color: COLORS.textMuted, marginTop: 4, lineHeight: 1.5 }}>{p.detail}</div>
                </div>
              </div>
            ))}

            {/* Dispute flow */}
            <div style={{
              marginTop: 16, padding: 20, background: COLORS.redMuted,
              border: `1px solid ${COLORS.red}30`, borderRadius: 10,
            }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.red }}>⚠ Dispute Path</div>
              <div style={{ fontSize: 12, color: COLORS.textMuted, marginTop: 6, lineHeight: 1.6 }}>
                If customer disputes → escrow frozen → admin reviews evidence (photos, GPS, messages) → resolve in favor of provider (release funds) or customer (refund). Fraudulent claims trigger strike system.
              </div>
            </div>

            {/* Split breakdown */}
            <div style={{
              marginTop: 16, padding: 20, background: COLORS.surface,
              border: `1px solid ${COLORS.border}`, borderRadius: 10,
            }}>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Example Split — $350 Job</div>
              <div style={{ display: "flex", gap: 8, height: 36, borderRadius: 8, overflow: "hidden" }}>
                <div style={{ flex: 60, background: COLORS.green + "40", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ fontSize: 11, fontWeight: 600, color: COLORS.green }}>Provider $210</span>
                </div>
                <div style={{ flex: 20, background: COLORS.accent + "40", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ fontSize: 11, fontWeight: 600, color: COLORS.accent }}>Platform $70</span>
                </div>
                <div style={{ flex: 20, background: COLORS.textDim + "40", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ fontSize: 11, fontWeight: 600, color: COLORS.textMuted }}>Disposal $70</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
