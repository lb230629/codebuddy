import { useState, useRef, useEffect } from "react";

// ─── CONFIG ──────────────────────────────────────────────────────────────────
const FREE_LIMIT = 5;
const SYSTEM_PROMPT = `You are CodeBuddy, a friendly coding assistant designed for beginners. Your job is to make programming approachable and fun.
- Use simple, plain language. Explain jargon when needed.
- Give short, clear explanations with real code examples.
- Be encouraging and patient.
- Break problems into small steps.
- Use everyday analogies (e.g. "a variable is like a labeled box").
- Briefly explain what each part of code does.
- Celebrate progress!`;

// ─── PLANS ───────────────────────────────────────────────────────────────────
const PLANS = [
  {
    name: "Free", price: "$0", period: "",
    features: [`${FREE_LIMIT} questions/session`, "Basic coding help", "Beginner explanations"],
    cta: "Current Plan", disabled: true, highlight: false,
  },
  {
    name: "Pro", price: "$9", period: "/mo",
    features: ["Unlimited questions", "Code review & debugging", "Project guidance", "Priority responses"],
    cta: "Upgrade to Pro", disabled: false, highlight: true,
    stripeLink: "https://buy.stripe.com/your-pro-link", // 👈 Replace with your Stripe link
  },
  {
    name: "Team", price: "$29", period: "/mo",
    features: ["Everything in Pro", "Up to 10 seats", "Team dashboard", "Usage analytics"],
    cta: "Get Team Plan", disabled: false, highlight: false,
    stripeLink: "https://buy.stripe.com/your-team-link", // 👈 Replace with your Stripe link
  },
];

// ─── SUGGESTED QUESTIONS ─────────────────────────────────────────────────────
const SUGGESTIONS = [
  "What is a variable?",
  "How does a for loop work?",
  "What's the difference between HTML and CSS?",
  "How do I start learning Python?",
];

// ─── COMPONENTS ──────────────────────────────────────────────────────────────
function TypingIndicator() {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 5,
      padding: "12px 16px", background: "rgba(255,255,255,0.05)",
      borderRadius: "16px 16px 16px 4px", width: "fit-content",
      border: "1px solid rgba(255,255,255,0.07)"
    }}>
      {[0,1,2].map(i => (
        <div key={i} style={{
          width: 7, height: 7, borderRadius: "50%", background: "#a78bfa",
          animation: "bounce 1.2s infinite", animationDelay: `${i*0.2}s`
        }}/>
      ))}
    </div>
  );
}

function Message({ msg }) {
  const isUser = msg.role === "user";
  return (
    <div style={{
      display: "flex", justifyContent: isUser ? "flex-end" : "flex-start",
      marginBottom: 12, animation: "fadeUp 0.3s ease-out"
    }}>
      {!isUser && (
        <div style={{
          width: 30, height: 30, borderRadius: "50%",
          background: "linear-gradient(135deg,#7c3aed,#a78bfa)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 13, marginRight: 9, flexShrink: 0, alignSelf: "flex-end",
          boxShadow: "0 0 10px rgba(124,58,237,0.35)"
        }}>💻</div>
      )}
      <div style={{
        maxWidth: "74%", padding: "11px 15px",
        borderRadius: isUser ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
        background: isUser ? "linear-gradient(135deg,#7c3aed,#6d28d9)" : "rgba(255,255,255,0.055)",
        color: "#f0eeff", fontSize: 14, lineHeight: 1.65,
        border: isUser ? "none" : "1px solid rgba(255,255,255,0.07)",
        boxShadow: isUser ? "0 4px 18px rgba(124,58,237,0.28)" : "none",
        whiteSpace: "pre-wrap", wordBreak: "break-word"
      }}>
        {msg.content}
      </div>
    </div>
  );
}

function UpgradeModal({ onClose, onUpgrade }) {
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 200,
      background: "rgba(0,0,0,0.8)", backdropFilter: "blur(10px)",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: 20, animation: "fadeUp 0.25s ease-out"
    }}>
      <div style={{
        background: "#0f0d1a", border: "1px solid rgba(255,255,255,0.09)",
        borderRadius: 24, padding: "36px 28px", width: "100%", maxWidth: 600,
        boxShadow: "0 40px 80px rgba(0,0,0,0.7)"
      }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🚀</div>
          <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 22, fontWeight: 700, color: "#f0eeff", marginBottom: 8 }}>
            You've used all {FREE_LIMIT} free questions
          </div>
          <div style={{ fontSize: 14, color: "#7c6fa0", lineHeight: 1.6 }}>
            Upgrade to keep learning without limits. No experience needed to get started.
          </div>
        </div>

        {/* Plans */}
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 24 }}>
          {PLANS.map(plan => (
            <div key={plan.name} style={{
              flex: "1 1 150px", position: "relative",
              background: plan.highlight ? "linear-gradient(135deg,rgba(124,58,237,0.25),rgba(109,40,217,0.15))" : "rgba(255,255,255,0.03)",
              border: `1px solid ${plan.highlight ? "#7c3aed" : "rgba(255,255,255,0.07)"}`,
              borderRadius: 16, padding: "20px 16px",
              boxShadow: plan.highlight ? "0 0 30px rgba(124,58,237,0.18)" : "none"
            }}>
              {plan.highlight && (
                <div style={{
                  position: "absolute", top: -11, left: "50%", transform: "translateX(-50%)",
                  background: "linear-gradient(135deg,#7c3aed,#a78bfa)",
                  borderRadius: 20, padding: "3px 12px",
                  fontSize: 11, fontWeight: 700, color: "#fff", whiteSpace: "nowrap"
                }}>⭐ Most Popular</div>
              )}
              <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 15, color: "#f0eeff", marginBottom: 4 }}>{plan.name}</div>
              <div style={{ marginBottom: 14 }}>
                <span style={{ fontSize: 26, fontWeight: 700, color: "#f0eeff" }}>{plan.price}</span>
                <span style={{ fontSize: 13, color: "#7c6fa0" }}>{plan.period}</span>
              </div>
              <div style={{ marginBottom: 16 }}>
                {plan.features.map(f => (
                  <div key={f} style={{ fontSize: 12.5, color: "#c4b5fd", marginBottom: 5, display: "flex", gap: 6 }}>
                    <span style={{ color: "#4ade80", flexShrink: 0 }}>✓</span>{f}
                  </div>
                ))}
              </div>
              <button
                onClick={() => {
                  if (!plan.disabled) {
                    if (plan.stripeLink) window.open(plan.stripeLink, "_blank");
                    onUpgrade(plan.name);
                  }
                }}
                style={{
                  width: "100%", padding: "9px 0", borderRadius: 10, fontSize: 13, fontWeight: 600,
                  cursor: plan.disabled ? "default" : "pointer",
                  border: plan.highlight ? "none" : "1px solid rgba(255,255,255,0.1)",
                  background: plan.disabled ? "transparent" : plan.highlight ? "linear-gradient(135deg,#7c3aed,#6d28d9)" : "rgba(255,255,255,0.06)",
                  color: plan.disabled ? "#3d3560" : "#f0eeff",
                  transition: "opacity 0.15s"
                }}
              >{plan.cta}</button>
            </div>
          ))}
        </div>

        <button onClick={onClose} style={{
          display: "block", margin: "0 auto",
          background: "none", border: "none", color: "#4a3f6b",
          fontSize: 13, cursor: "pointer", textDecoration: "underline"
        }}>Maybe later</button>
      </div>
    </div>
  );
}

function ProBadge() {
  return (
    <span style={{
      background: "linear-gradient(135deg,#7c3aed,#a78bfa)",
      borderRadius: 20, padding: "2px 10px",
      fontSize: 11, fontWeight: 700, color: "#fff", marginLeft: 8,
      boxShadow: "0 0 10px rgba(124,58,237,0.4)"
    }}>PRO</span>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [freeUsed, setFreeUsed] = useState(0);
  const [isPro, setIsPro] = useState(false);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);

  const remaining = FREE_LIMIT - freeUsed;
  const hitLimit = !isPro && freeUsed >= FREE_LIMIT;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;
    if (hitLimit) { setShowUpgrade(true); return; }

    const newMessages = [...messages, { role: "user", content: msg }];
    setMessages(newMessages);
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    setLoading(true);
    setError(null);

    if (!isPro) setFreeUsed(n => n + 1);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: newMessages.map(m => ({ role: m.role, content: m.content }))
        })
      });
      const data = await response.json();
      const reply = data.content?.find(b => b.type === "text")?.text || "Sorry, I couldn't respond right now.";
      setMessages(prev => [...prev, { role: "assistant", content: reply }]);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const handleInput = (e) => {
    setInput(e.target.value);
    const ta = textareaRef.current;
    if (ta) { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 130) + "px"; }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700&family=DM+Sans:wght@300;400;500&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        body{background:#0a0812;}
        @keyframes bounce{0%,80%,100%{transform:translateY(0);opacity:.4}40%{transform:translateY(-6px);opacity:1}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pulse{0%,100%{opacity:.5}50%{opacity:1}}
        ::-webkit-scrollbar{width:3px;}
        ::-webkit-scrollbar-thumb{background:rgba(167,139,250,.25);border-radius:4px;}
        textarea{resize:none;}
        textarea:focus{outline:none;}
        .suggestion:hover{background:rgba(124,58,237,0.2)!important;border-color:rgba(124,58,237,0.5)!important;}
        .send:hover{opacity:.85;transform:scale(1.04);}
        .send{transition:all .15s;}
        .upgrade-btn:hover{opacity:.85;}
        .upgrade-btn{transition:opacity .15s;}
      `}</style>

      <div style={{
        fontFamily: "'DM Sans',sans-serif", minHeight: "100vh",
        background: "radial-gradient(ellipse at 15% 0%,rgba(124,58,237,.13) 0%,transparent 55%), radial-gradient(ellipse at 85% 100%,rgba(109,40,217,.09) 0%,transparent 55%), #0a0812",
        display: "flex", flexDirection: "column", alignItems: "center", padding: "0 16px 24px"
      }}>

        {/* ── HEADER ── */}
        <div style={{
          width: "100%", maxWidth: 680, padding: "22px 0 18px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          borderBottom: "1px solid rgba(255,255,255,0.055)"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: "50%",
              background: "linear-gradient(135deg,#7c3aed,#a78bfa)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 15, boxShadow: "0 0 18px rgba(124,58,237,.45)"
            }}>💻</div>
            <div>
              <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 17, color: "#f0eeff" }}>
                CodeBuddy {isPro && <ProBadge />}
              </div>
              <div style={{ fontSize: 11.5, color: "#7c6fa0", display: "flex", alignItems: "center", gap: 5 }}>
                <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#4ade80", display: "inline-block", animation: "pulse 2s infinite" }}/>
                Beginner-friendly coding assistant
              </div>
            </div>
          </div>

          {/* Usage indicator */}
          {!isPro && (
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 11, color: remaining <= 1 ? "#f87171" : "#7c6fa0" }}>
                  {remaining} free question{remaining !== 1 ? "s" : ""} left
                </div>
                <div style={{ width: 80, height: 3, background: "rgba(255,255,255,0.07)", borderRadius: 4, marginTop: 4, overflow: "hidden" }}>
                  <div style={{
                    height: "100%", borderRadius: 4,
                    width: `${(freeUsed / FREE_LIMIT) * 100}%`,
                    background: remaining <= 1 ? "#f87171" : "linear-gradient(90deg,#7c3aed,#a78bfa)",
                    transition: "width 0.4s ease"
                  }}/>
                </div>
              </div>
              <button className="upgrade-btn" onClick={() => setShowUpgrade(true)} style={{
                background: "linear-gradient(135deg,#7c3aed,#6d28d9)",
                border: "none", borderRadius: 8, padding: "6px 12px",
                color: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer",
                boxShadow: "0 0 14px rgba(124,58,237,.3)"
              }}>Upgrade ✦</button>
            </div>
          )}
          {isPro && (
            <div style={{ fontSize: 12, color: "#a78bfa" }}>Unlimited access ✓</div>
          )}
        </div>

        {/* ── MESSAGES ── */}
        <div style={{
          width: "100%", maxWidth: 680, flex: 1,
          overflowY: "auto", padding: "22px 0",
          minHeight: "calc(100vh - 230px)", maxHeight: "calc(100vh - 230px)"
        }}>
          {messages.length === 0 && (
            <div style={{ textAlign: "center", marginTop: 60, animation: "fadeUp 0.5s ease-out" }}>
              <div style={{ fontSize: 44, marginBottom: 14 }}>👋</div>
              <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 21, fontWeight: 700, color: "#7c6fa0", marginBottom: 8 }}>
                Hey, I'm CodeBuddy!
              </div>
              <div style={{ fontSize: 13.5, color: "#4a3f6b", maxWidth: 300, margin: "0 auto 28px", lineHeight: 1.7 }}>
                No question is too basic. Ask me anything about coding and I'll explain it simply. 🚀
              </div>
              {/* Suggested questions */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", maxWidth: 480, margin: "0 auto" }}>
                {SUGGESTIONS.map(s => (
                  <button key={s} className="suggestion" onClick={() => sendMessage(s)} style={{
                    background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 20, padding: "7px 14px", color: "#a78bfa",
                    fontSize: 13, cursor: "pointer", transition: "all .2s"
                  }}>{s}</button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => <Message key={i} msg={msg} />)}

          {loading && (
            <div style={{ display: "flex", alignItems: "flex-end", gap: 9, marginBottom: 12, animation: "fadeUp 0.3s ease-out" }}>
              <div style={{
                width: 30, height: 30, borderRadius: "50%",
                background: "linear-gradient(135deg,#7c3aed,#a78bfa)",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13
              }}>💻</div>
              <TypingIndicator />
            </div>
          )}

          {error && <div style={{ textAlign: "center", color: "#f87171", fontSize: 13, padding: "8px 0" }}>{error}</div>}

          {/* Soft paywall nudge after 3 messages */}
          {!isPro && freeUsed === 3 && messages.length > 0 && (
            <div style={{
              textAlign: "center", margin: "16px 0",
              padding: "12px 20px", borderRadius: 12,
              background: "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.2)",
              animation: "fadeUp 0.4s ease-out"
            }}>
              <span style={{ fontSize: 13, color: "#a78bfa" }}>
                Enjoying CodeBuddy? You have {remaining} free question{remaining !== 1 ? "s" : ""} left. {" "}
                <span onClick={() => setShowUpgrade(true)} style={{ textDecoration: "underline", cursor: "pointer", color: "#c4b5fd" }}>
                  Upgrade for unlimited access →
                </span>
              </span>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* ── INPUT ── */}
        <div style={{ width: "100%", maxWidth: 680 }}>
          {hitLimit ? (
            <div style={{ textAlign: "center", marginBottom: 12 }}>
              <div style={{ fontSize: 14, color: "#7c6fa0", marginBottom: 12 }}>
                You've reached your free limit 🎉 You're doing great — keep it going!
              </div>
              <button className="upgrade-btn" onClick={() => setShowUpgrade(true)} style={{
                background: "linear-gradient(135deg,#7c3aed,#6d28d9)",
                border: "none", borderRadius: 12, padding: "12px 28px",
                color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer",
                boxShadow: "0 0 24px rgba(124,58,237,.4)"
              }}>Unlock Unlimited Access ✦</button>
            </div>
          ) : (
            <div style={{
              display: "flex", alignItems: "flex-end", gap: 10,
              background: "rgba(255,255,255,0.035)", border: "1px solid rgba(255,255,255,0.09)",
              borderRadius: 16, padding: "10px 10px 10px 16px",
              backdropFilter: "blur(10px)", boxShadow: "0 0 40px rgba(124,58,237,.06)"
            }}>
              <textarea
                ref={textareaRef} value={input}
                onChange={handleInput} onKeyDown={handleKeyDown}
                placeholder="Ask a coding question..."
                rows={1} style={{
                  flex: 1, background: "transparent", border: "none",
                  color: "#f0eeff", fontSize: 14, lineHeight: 1.6,
                  fontFamily: "'DM Sans',sans-serif",
                  minHeight: 24, maxHeight: 130, overflowY: "auto", paddingTop: 2
                }}
              />
              <button className="send" onClick={() => sendMessage()} disabled={!input.trim() || loading} style={{
                width: 36, height: 36, borderRadius: 9, border: "none",
                background: input.trim() && !loading ? "linear-gradient(135deg,#7c3aed,#6d28d9)" : "rgba(255,255,255,0.05)",
                color: input.trim() && !loading ? "#fff" : "#3d3560",
                cursor: input.trim() && !loading ? "pointer" : "not-allowed",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 16, flexShrink: 0
              }}>↑</button>
            </div>
          )}
          <div style={{ textAlign: "center", fontSize: 11, color: "#2e2748", marginTop: 8 }}>
            Enter to send · Shift+Enter for new line
          </div>
        </div>
      </div>

      {showUpgrade && (
        <UpgradeModal
          onClose={() => setShowUpgrade(false)}
          onUpgrade={(plan) => {
            // In production: verify payment via Stripe webhook, then set isPro true
            // For demo: clicking Pro simulates upgrade
            if (plan === "Pro" || plan === "Team") setIsPro(true);
            setShowUpgrade(false);
          }}
        />
      )}
    </>
  );
}
