// src/app/auth/register/page.tsx
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const inputStyle = {
  background: "var(--bg-tertiary)",
  border: "1px solid var(--border)",
  borderRadius: "6px",
  color: "var(--text-primary)",
  padding: "0.6rem 0.75rem",
  fontSize: "0.875rem",
  outline: "none",
  width: "100%",
};

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Registration failed.");
      return;
    }

    router.push("/auth/signin?registered=1");
  }

  return (
    <div className="flex items-center justify-center min-h-[70vh]">
      <div
        className="w-full max-w-md p-8 rounded-lg"
        style={{
          background: "var(--bg-secondary)",
          border: "1px solid var(--border)",
        }}
      >
        <h1 className="text-2xl font-bold mb-1">Create account</h1>
        <p className="text-sm mb-6" style={{ color: "var(--text-secondary)" }}>
          Join{" "}
          <span style={{ color: "var(--accent)" }}>{"<paste />"}</span> to
          save and manage your pastes.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && (
            <div
              className="text-sm px-4 py-3 rounded"
              style={{
                background: "#2d1a1a",
                border: "1px solid #6b1f1f",
                color: "#ff7b72",
              }}
            >
              {error}
            </div>
          )}

          <div>
            <label
              className="block text-xs mb-1.5 font-medium"
              style={{ color: "var(--text-secondary)" }}
            >
              Name
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={inputStyle}
              autoComplete="name"
            />
          </div>

          <div>
            <label
              className="block text-xs mb-1.5 font-medium"
              style={{ color: "var(--text-secondary)" }}
            >
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={inputStyle}
              autoComplete="email"
            />
          </div>

          <div>
            <label
              className="block text-xs mb-1.5 font-medium"
              style={{ color: "var(--text-secondary)" }}
            >
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={inputStyle}
              autoComplete="new-password"
            />
            <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
              Minimum 6 characters
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              background: loading ? "var(--bg-tertiary)" : "var(--accent-dim)",
              border: "1px solid var(--accent)",
              color: "#fff",
              borderRadius: "6px",
              padding: "0.6rem",
              fontWeight: 600,
              cursor: loading ? "not-allowed" : "pointer",
              marginTop: "0.5rem",
            }}
          >
            {loading ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p
          className="text-sm mt-6 text-center"
          style={{ color: "var(--text-secondary)" }}
        >
          Already have an account?{" "}
          <Link href="/auth/signin" style={{ color: "var(--accent)" }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
