// src/components/PasteViewer.tsx
// @ts-nocheck
"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";


type PasteData = {
  shortId: string;
  title: string;
  content: string;
  language: string;
  visibility: string;
  views: number;
  createdAt: string;
  expiresAt: string | null;
  hasPassword: boolean;
};

export default function PasteViewer({
  paste,
  isOwner,
}: {
  paste: PasteData;
  isOwner: boolean;
}) {
  const codeRef = useRef<HTMLElement>(null);
  const router = useRouter();
  const [unlocked, setUnlocked] = useState(!paste.hasPassword);
  const [pwInput, setPwInput] = useState("");
  const [pwError, setPwError] = useState("");
  const [pwLoading, setPwLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
  if (!unlocked || !codeRef.current) return;
  const load = async () => {
    const Prism = (await import("prismjs")).default;
    await import("prismjs/components/prism-javascript");
    await import("prismjs/components/prism-typescript");
    await import("prismjs/components/prism-python");
    await import("prismjs/components/prism-rust");
    await import("prismjs/components/prism-go");
    await import("prismjs/components/prism-java");
    await import("prismjs/components/prism-c");
    await import("prismjs/components/prism-cpp");
    await import("prismjs/components/prism-csharp");
    await import("prismjs/components/prism-php");
    await import("prismjs/components/prism-ruby");
    await import("prismjs/components/prism-bash");
    await import("prismjs/components/prism-sql");
    await import("prismjs/components/prism-css");
    await import("prismjs/components/prism-markup");
    await import("prismjs/components/prism-json");
    await import("prismjs/components/prism-yaml");
    await import("prismjs/components/prism-markdown");
    await import("prismjs/components/prism-graphql");
    await import("prismjs/components/prism-docker");
    if (codeRef.current) Prism.highlightElement(codeRef.current);
  };
  load();
}, [unlocked]);

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPwLoading(true);
    setPwError("");
    const res = await fetch(
      `/api/paste/${paste.shortId}?password=${encodeURIComponent(pwInput)}`
    );
    setPwLoading(false);
    if (res.ok) {
      setUnlocked(true);
    } else {
      setPwError("Incorrect password. Try again.");
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this paste? This cannot be undone.")) return;
    setDeleteLoading(true);
    const res = await fetch(`/api/paste/${paste.shortId}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/dashboard");
    } else {
      alert("Failed to delete paste.");
      setDeleteLoading(false);
    }
  }

  function handleCopy() {
    navigator.clipboard.writeText(paste.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleCopyLink() {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const createdDate = new Date(paste.createdAt).toLocaleString();
  const expiresDate = paste.expiresAt
    ? new Date(paste.expiresAt).toLocaleString()
    : null;

  const visibilityBadge: Record<string, { bg: string; text: string; label: string }> = {
    public:   { bg: "#0d2b1a", text: "#3fb950", label: "Public" },
    unlisted: { bg: "#1f1c0d", text: "#e3b341", label: "Unlisted" },
    private:  { bg: "#1a1a2e", text: "#79c0ff", label: "Private" },
  };
  const badge = visibilityBadge[paste.visibility] ?? visibilityBadge.public;

  // Password gate
  if (!unlocked) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <div
          className="w-full max-w-md p-8 rounded-lg"
          style={{
            background: "var(--bg-secondary)",
            border: "1px solid var(--border)",
          }}
        >
          <h2 className="text-lg font-semibold mb-1">🔒 Password Protected</h2>
          <p
            className="text-sm mb-6"
            style={{ color: "var(--text-secondary)" }}
          >
            This paste requires a password to view.
          </p>
          <form onSubmit={handlePasswordSubmit} className="flex flex-col gap-3">
            {pwError && (
              <p className="text-sm" style={{ color: "#ff7b72" }}>
                {pwError}
              </p>
            )}
            <input
              type="password"
              placeholder="Enter password"
              value={pwInput}
              onChange={(e) => setPwInput(e.target.value)}
              autoFocus
              style={{
                background: "var(--bg-tertiary)",
                border: "1px solid var(--border)",
                borderRadius: "6px",
                color: "var(--text-primary)",
                padding: "0.5rem 0.75rem",
                fontSize: "0.875rem",
                outline: "none",
              }}
            />
            <button
              type="submit"
              disabled={pwLoading}
              style={{
                background: "var(--accent-dim)",
                border: "1px solid var(--accent)",
                color: "#fff",
                borderRadius: "6px",
                padding: "0.5rem",
                fontWeight: 600,
                cursor: pwLoading ? "not-allowed" : "pointer",
              }}
            >
              {pwLoading ? "Checking..." : "Unlock"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const lineCount = paste.content.split("\n").length;

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start gap-4 mb-4">
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold truncate">{paste.title}</h1>
          <div
            className="flex flex-wrap items-center gap-3 mt-1 text-xs"
            style={{ color: "var(--text-secondary)" }}
          >
            <span>{createdDate}</span>
            <span>·</span>
            <span>{lineCount} lines</span>
            <span>·</span>
            <span>{paste.views} views</span>
            {expiresDate && (
              <>
                <span>·</span>
                <span style={{ color: "#e3b341" }}>Expires {expiresDate}</span>
              </>
            )}
            <span
              className="px-2 py-0.5 rounded-full text-xs font-medium"
              style={{ background: badge.bg, color: badge.text }}
            >
              {badge.label}
            </span>
            <span
              className="px-2 py-0.5 rounded-full text-xs font-medium"
              style={{
                background: "var(--bg-tertiary)",
                color: "var(--text-secondary)",
                border: "1px solid var(--border)",
              }}
            >
              {paste.language}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={handleCopy}
            style={{
              background: "var(--bg-secondary)",
              border: "1px solid var(--border)",
              color: copied ? "var(--accent)" : "var(--text-secondary)",
              borderRadius: "6px",
              padding: "0.4rem 0.9rem",
              fontSize: "0.8125rem",
              cursor: "pointer",
            }}
          >
            {copied ? "Copied!" : "Copy"}
          </button>
          <button
            onClick={handleCopyLink}
            style={{
              background: "var(--bg-secondary)",
              border: "1px solid var(--border)",
              color: "var(--text-secondary)",
              borderRadius: "6px",
              padding: "0.4rem 0.9rem",
              fontSize: "0.8125rem",
              cursor: "pointer",
            }}
          >
            Share Link
          </button>
          <a
            href={`/api/paste/${paste.shortId}/raw`}
            target="_blank"
            style={{
              background: "var(--bg-secondary)",
              border: "1px solid var(--border)",
              color: "var(--text-secondary)",
              borderRadius: "6px",
              padding: "0.4rem 0.9rem",
              fontSize: "0.8125rem",
              textDecoration: "none",
            }}
          >
            Raw
          </a>
          {isOwner && (
            <button
              onClick={handleDelete}
              disabled={deleteLoading}
              style={{
                background: "#2d1a1a",
                border: "1px solid #6b1f1f",
                color: "#ff7b72",
                borderRadius: "6px",
                padding: "0.4rem 0.9rem",
                fontSize: "0.8125rem",
                cursor: deleteLoading ? "not-allowed" : "pointer",
              }}
            >
              {deleteLoading ? "Deleting…" : "Delete"}
            </button>
          )}
        </div>
      </div>

      {/* Code block */}
      <div
        className="rounded-lg overflow-hidden"
        style={{ border: "1px solid var(--border)" }}
      >
        {/* File header bar */}
        <div
          className="flex items-center justify-between px-4 py-2"
          style={{
            background: "var(--bg-tertiary)",
            borderBottom: "1px solid var(--border)",
          }}
        >
          <span className="text-xs font-mono" style={{ color: "var(--text-secondary)" }}>
            {paste.title}
          </span>
          <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
            {paste.language}
          </span>
        </div>

        {/* Code content */}
        <div style={{ background: "var(--bg-secondary)", overflow: "auto" }}>
          <pre
            className={`language-${paste.language}`}
            style={{ margin: 0, borderRadius: 0 }}
          >
            <code ref={codeRef} className={`language-${paste.language}`}>
              {paste.content}
            </code>
          </pre>
        </div>
      </div>
    </div>
  );
}
