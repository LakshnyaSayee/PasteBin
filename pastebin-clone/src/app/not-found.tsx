// src/app/not-found.tsx
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <p className="text-6xl mb-4">404</p>
      <h1
        className="text-2xl font-bold mb-2"
        style={{ color: "var(--text-primary)" }}
      >
        Paste not found
      </h1>
      <p className="text-sm mb-6" style={{ color: "var(--text-secondary)" }}>
        This paste may have expired or been deleted.
      </p>
      <Link
        href="/"
        style={{
          background: "var(--accent-dim)",
          border: "1px solid var(--accent)",
          color: "#fff",
          borderRadius: "6px",
          padding: "0.5rem 1.5rem",
          fontWeight: 600,
          textDecoration: "none",
          fontSize: "0.875rem",
        }}
      >
        Create a new paste
      </Link>
    </div>
  );
}
