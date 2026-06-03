// src/components/PasteEditor.tsx
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LANGUAGES, EXPIRY_OPTIONS } from "@/lib/languages";

const inputStyle = {
  background: "var(--bg-secondary)",
  border: "1px solid var(--border)",
  borderRadius: "6px",
  color: "var(--text-primary)",
  padding: "0.5rem 0.75rem",
  fontSize: "0.875rem",
  outline: "none",
  width: "100%",
};

const selectStyle = {
  ...inputStyle,
  cursor: "pointer",
};

export default function PasteEditor({ isLoggedIn }: { isLoggedIn: boolean }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [language, setLanguage] = useState("plaintext");
  const [visibility, setVisibility] = useState("public");
  const [expiry, setExpiry] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) {
      setError("Paste content cannot be empty.");
      return;
    }
    setLoading(true);
    setError("");

    const res = await fetch("/api/paste", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, content, language, visibility, expiry, password }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Failed to create paste.");
      return;
    }
    router.push(`/paste/${data.shortId}`);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {error && (
        <div
          className="text-sm px-4 py-3 rounded"
          style={{ background: "#2d1a1a", border: "1px solid #6b1f1f", color: "#ff7b72" }}
        >
          {error}
        </div>
      )}

      <input
        type="text"
        placeholder="Paste title (optional)"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        style={inputStyle}
        maxLength={120}
      />

      <textarea
        placeholder="Paste your code or text here..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        required
        rows={20}
        style={{
          ...inputStyle,
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: "0.8125rem",
          lineHeight: "1.7",
          resize: "vertical",
          minHeight: "320px",
        }}
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div>
          <label className="block text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
            Language
          </label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            style={selectStyle}
          >
            {LANGUAGES.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
            Visibility
          </label>
          <select
            value={visibility}
            onChange={(e) => setVisibility(e.target.value)}
            style={selectStyle}
          >
            <option value="public">Public</option>
            <option value="unlisted">Unlisted</option>
            {isLoggedIn && <option value="private">Private</option>}
          </select>
        </div>

        <div>
          <label className="block text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
            Expires
          </label>
          <select
            value={expiry}
            onChange={(e) => setExpiry(e.target.value)}
            style={selectStyle}
          >
            {EXPIRY_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
            Password (optional)
          </label>
          <input
            type="password"
            placeholder="No password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={inputStyle}
            autoComplete="new-password"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={loading}
          style={{
            background: loading ? "var(--bg-tertiary)" : "var(--accent-dim)",
            border: "1px solid var(--accent)",
            color: "#fff",
            borderRadius: "6px",
            padding: "0.5rem 1.5rem",
            fontWeight: 600,
            cursor: loading ? "not-allowed" : "pointer",
            transition: "opacity 0.15s",
          }}
        >
          {loading ? "Submitting..." : "Create Paste →"}
        </button>
      </div>
    </form>
  );
}
