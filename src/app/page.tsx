"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { FaceAuthClient } from "../api/face-auth-client";
import { FaceAuthCapture } from "../components/FaceAuthCapture";
import { InteractiveGrid } from "../components/auth/InteractiveGrid";
import {
  Mail,
  CheckCircle2,
  Copy,
  ExternalLink,
} from "lucide-react";

import { getApiBaseUrl } from "../lib/apiConfig";
import { dashboardService } from "../services/dashboardService";

const operatorAvatars = [
  { initials: "JD", role: "SecOps Lead" },
  { initials: "SK", role: "Biometric Admin" },
  { initials: "ML", role: "Perimeter Watch" },
];

export default function LoginPage() {
  const router = useRouter();
  const [baseUrl] = useState(getApiBaseUrl());

  const [errorMsg, setErrorMsg] = useState("");
  const [isDbEmpty, setIsDbEmpty] = useState(false);

  // Invite state for initial Super Admin setup
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [inviteSent, setInviteSent] = useState(false);
  const [inviteLink, setInviteLink] = useState<string | null>(null);
  const [sendingInvite, setSendingInvite] = useState(false);
  const [copied, setCopied] = useState(false);

  // Client instantiation
  const client = useRef(new FaceAuthClient({ baseUrl }));

  // Auto-redirect if already authenticated
  useEffect(() => {
    let isMounted = true;
    dashboardService
      .getCurrentUser()
      .then((user) => {
        if (isMounted && user) {
          router.replace("/dashboard");
        }
      })
      .catch(() => {
        // Not authenticated, stay on login page
      });
    return () => {
      isMounted = false;
    };
  }, [router]);

  // Check health and count users to see if DB is empty
  useEffect(() => {
    client.current = new FaceAuthClient({ baseUrl });
    const checkDbStatus = async () => {
      try {
        const res = await fetch(`${baseUrl}/dashboard/cards`);
        const body = await res.json();
        if (body.success && body.data.users === 0) {
          setIsDbEmpty(true);
        }
      } catch {
        // Fallback
      }
    };
    void checkDbStatus();
  }, [baseUrl]);

  const handleSuccess = () => {
    setErrorMsg("");
    router.push("/dashboard");
  };

  const handleSendBootstrapInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail || !inviteName) return;

    setSendingInvite(true);
    setErrorMsg("");
    setInviteLink(null);

    try {
      const res = await fetch(`${baseUrl}/auth/invite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: inviteEmail,
          name: inviteName,
          role: "SUPER_ADMIN",
        }),
      });
      const body = await res.json();
      if (!res.ok) {
        throw new Error(body.detail || body.message || "Failed to send invite");
      }
      setInviteSent(true);
      if (body.data?.invite_link) {
        setInviteLink(body.data.invite_link);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to send invitation");
    } finally {
      setSendingInvite(false);
    }
  };

  const handleCopyLink = () => {
    if (inviteLink) {
      navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  return (
    <div className="predator-landing-shell">
      {/* Interactive White + Light Green Hover Grid */}
      <InteractiveGrid
        cellSize={44}
        hoverColor="#34ebac"
        strokeColor="rgba(0, 150, 105, 0.14)"
      />

      {/* Subtle Soft Emerald Ambient Glows on White */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: "-18%",
          left: "-8%",
          width: "520px",
          height: "520px",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(52, 235, 172, 0.14) 0%, rgba(52, 235, 172, 0) 70%)",
          filter: "blur(60px)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: "-20%",
          right: "-6%",
          width: "560px",
          height: "560px",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(0, 150, 105, 0.12) 0%, rgba(0, 150, 105, 0) 70%)",
          filter: "blur(70px)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      {/* Split Landing Layout */}
      <main className="predator-landing-grid">
        {/* Left Column: Cinematic Brand Narrative */}
        <section
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: "1.6rem",
          }}
        >
          {/* Display Title + Tagline */}
          <div>
            <h1
              style={{
                margin: 0,
                fontSize: "clamp(3.1rem, 6vw, 5.4rem)",
                lineHeight: 0.96,
                letterSpacing: "0.03em",
                fontFamily:
                  "var(--font-archivo-black), Impact, 'Arial Black', sans-serif",
                fontWeight: 900,
                textTransform: "uppercase",
                backgroundImage:
                  "linear-gradient(135deg, #064e3b 0%, #009669 55%, #10b981 100%)",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                color: "transparent",
              }}
            >
              PREDATOR
            </h1>
            <p
              style={{
                margin: "0.85rem 0 0 0",
                fontSize: "clamp(1.15rem, 1.8vw, 1.5rem)",
                fontWeight: 600,
                letterSpacing: "0.04em",
                color: "#059669",
                fontFamily: "var(--font-inter), sans-serif",
              }}
            >
              See. Identify. Secure.
            </p>
          </div>

          {/* Cinematic Project Description */}
          <p
            style={{
              margin: 0,
              maxWidth: "520px",
              fontSize: "1.02rem",
              lineHeight: 1.7,
              color: "#475569",
              fontFamily: "var(--font-inter), sans-serif",
            }}
          >
            No passwords. No second guesses. Just step into frame. Predator
            knows who belongs in the room and quietly locks the door on
            everyone else.
          </p>

          {/* Operator Clearance Strip */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "1rem",
              paddingTop: "0.85rem",
              borderTop: "1px solid rgba(15, 23, 42, 0.08)",
              width: "100%",
              maxWidth: "520px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center" }}>
              {operatorAvatars.map((op, idx) => (
                <div
                  key={op.initials}
                  title={op.role}
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "9999px",
                    backgroundColor: "#ecfdf5",
                    border: "2px solid #ffffff",
                    boxShadow: "0 0 0 1px rgba(0, 150, 105, 0.35)",
                    display: "grid",
                    placeItems: "center",
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    fontFamily: "var(--font-jetbrains-mono), monospace",
                    color: "#009669",
                    marginLeft: idx === 0 ? 0 : "-10px",
                  }}
                >
                  {op.initials}
                </div>
              ))}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.15rem" }}>
              <span
                style={{
                  fontSize: "0.84rem",
                  fontWeight: 600,
                  color: "#0f172a",
                  fontFamily: "var(--font-inter), sans-serif",
                }}
              >
                Authorized Biometric Access
              </span>
            </div>
          </div>
        </section>

        {/* Right Column: Biometric Camera Console */}
        <section
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
          }}
        >
          <div
            style={{
              position: "relative",
              width: "100%",
              maxWidth: "410px",
              borderRadius: "24px",
              background:
                "linear-gradient(165deg, rgba(255, 255, 255, 0.94) 0%, rgba(240, 253, 249, 0.96) 100%)",
              border: "1px solid rgba(0, 150, 105, 0.22)",
              boxShadow:
                "0 24px 60px -18px rgba(15, 23, 42, 0.14), 0 0 32px -12px rgba(52, 235, 172, 0.28)",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
              padding: "1.1rem 1.25rem",
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "0.75rem",
            }}
          >
            {/* Console Action Title */}
            <h2
              style={{
                margin: 0,
                fontSize: "1.02rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.12em",
                textAlign: "center",
                color: "#0f172a",
                fontFamily: "var(--font-inter), sans-serif",
              }}
            >
              {isDbEmpty ? "Initialize Super Admin" : "Scan Face to Authenticate"}
            </h2>

            {/* If Database is empty, show Email Invite Request Card */}
            {isDbEmpty ? (
              <div
                style={{
                  width: "100%",
                  display: "flex",
                  flexDirection: "column",
                  gap: "1rem",
                  boxSizing: "border-box",
                }}
              >
                {!inviteSent ? (
                  <form
                    onSubmit={handleSendBootstrapInvite}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "1rem",
                    }}
                  >
                    <div>
                      <p
                        style={{
                          margin: "0 0 0.85rem 0",
                          fontSize: "0.82rem",
                          color: "#9ca3af",
                          lineHeight: 1.5,
                        }}
                      >
                        System database is empty. Enter your details to generate a
                        secure invitation link for initial Super Admin
                        registration.
                      </p>
                      <label
                        style={{
                          display: "block",
                          fontSize: "0.75rem",
                          color: "#e5e7eb",
                          marginBottom: "0.35rem",
                          fontWeight: 600,
                        }}
                      >
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Raksha"
                        value={inviteName}
                        onChange={(e) => setInviteName(e.target.value)}
                        className="neon-input"
                        style={{ width: "100%", marginBottom: "0.85rem" }}
                      />

                      <label
                        style={{
                          display: "block",
                          fontSize: "0.75rem",
                          color: "#e5e7eb",
                          marginBottom: "0.35rem",
                          fontWeight: 600,
                        }}
                      >
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="e.g. ashwin@example.com"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        className="neon-input"
                        style={{ width: "100%" }}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={sendingInvite}
                      style={{
                        width: "100%",
                        padding: "0.8rem",
                        borderRadius: "12px",
                        background: "linear-gradient(90deg, #009669, #059669)",
                        color: "#ffffff",
                        border: "1px solid rgba(52, 235, 172, 0.35)",
                        fontSize: "0.85rem",
                        fontWeight: 700,
                        letterSpacing: "0.06em",
                        cursor: sendingInvite ? "not-allowed" : "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "0.5rem",
                        boxShadow: "0 0 20px rgba(0, 150, 105, 0.35)",
                      }}
                    >
                      <Mail style={{ width: 16, height: 16 }} />
                      <span>
                        {sendingInvite
                          ? "Sending Email Invite..."
                          : "Send Invitation Email"}
                      </span>
                    </button>
                  </form>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "1rem",
                      alignItems: "center",
                      textAlign: "center",
                      padding: "0.5rem 0",
                    }}
                  >
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: "50%",
                        backgroundColor: "rgba(16, 185, 129, 0.15)",
                        border: "1px solid #10b981",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <CheckCircle2
                        style={{ width: 28, height: 28, color: "#10b981" }}
                      />
                    </div>

                    <div>
                      <h4
                        style={{
                          margin: 0,
                          color: "#34ebac",
                          fontSize: "1rem",
                          fontWeight: 700,
                        }}
                      >
                        Invitation Link Generated
                      </h4>
                      <p
                        style={{
                          margin: "0.4rem 0 0 0",
                          color: "#9ca3af",
                          fontSize: "0.8rem",
                          lineHeight: 1.45,
                        }}
                      >
                        An invitation link has been sent to{" "}
                        <strong>{inviteEmail}</strong>. Click the link in your
                        email to open the face registration console.
                      </p>
                    </div>

                    {inviteLink && (
                      <div
                        style={{
                          width: "100%",
                          display: "flex",
                          flexDirection: "column",
                          gap: "0.5rem",
                          marginTop: "0.25rem",
                        }}
                      >
                        <div style={{ display: "flex", gap: "0.5rem" }}>
                          <input
                            type="text"
                            readOnly
                            value={inviteLink}
                            style={{
                              flex: 1,
                              padding: "0.5rem 0.75rem",
                              borderRadius: "8px",
                              backgroundColor: "#1f2937",
                              border: "1px solid #374151",
                              color: "#e5e7eb",
                              fontSize: "0.75rem",
                              fontFamily: "var(--font-mono)",
                            }}
                          />
                          <button
                            type="button"
                            onClick={handleCopyLink}
                            style={{
                              padding: "0.5rem 0.85rem",
                              borderRadius: "8px",
                              backgroundColor: "#374151",
                              color: "#ffffff",
                              border: "none",
                              fontSize: "0.75rem",
                              fontWeight: 600,
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              gap: "0.35rem",
                            }}
                          >
                            <Copy style={{ width: 14, height: 14 }} />
                            <span>{copied ? "Copied" : "Copy"}</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => (window.location.href = inviteLink)}
                          style={{
                            width: "100%",
                            padding: "0.75rem 1rem",
                            borderRadius: "10px",
                            backgroundColor: "#009669",
                            color: "#ffffff",
                            border: "none",
                            fontSize: "0.82rem",
                            fontWeight: 700,
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: "0.5rem",
                            boxShadow: "0 0 15px rgba(0, 150, 105, 0.4)",
                          }}
                        >
                          <span>Open Registration Link Now</span>
                          <ExternalLink style={{ width: 15, height: 15 }} />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              /* Standard Face Login View */
              <FaceAuthCapture
                key={`login-${baseUrl}`}
                client={client.current}
                mode="face-login"
                theme="light"
                onSuccess={handleSuccess}
                onError={(err) => setErrorMsg(err.message)}
              />
            )}

            {errorMsg && (
              <p
                style={{
                  color: "#f87171",
                  fontSize: "0.78rem",
                  textAlign: "center",
                  margin: 0,
                  fontWeight: 600,
                }}
              >
                {errorMsg}
              </p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
