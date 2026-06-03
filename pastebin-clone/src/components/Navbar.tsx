// src/components/Navbar.tsx
"use client";
import Link from "next/link";
import { signOut } from "next-auth/react";
import type { Session } from "next-auth";

export default function Navbar({ session }: { session: Session | null }) {
  return (
    <nav
      style={{
        background: "var(--bg-secondary)",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link
          href="/"
          className="font-semibold text-lg tracking-tight"
          style={{ color: "var(--accent)" }}
        >
          {"<paste />"}
        </Link>

        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="text-sm hover:text-white transition-colors"
            style={{ color: "var(--text-secondary)" }}
          >
            New Paste
          </Link>
          <Link
            href="/feed"
            className="text-sm hover:text-white transition-colors"
            style={{ color: "var(--text-secondary)" }}
          >
            Feed
          </Link>

          {session?.user ? (
            <>
              <Link
                href="/dashboard"
                className="text-sm hover:text-white transition-colors"
                style={{ color: "var(--text-secondary)" }}
              >
                My Pastes
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="text-sm px-3 py-1.5 rounded transition-colors"
                style={{
                  background: "var(--bg-tertiary)",
                  border: "1px solid var(--border)",
                  color: "var(--text-secondary)",
                }}
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/auth/signin"
                className="text-sm hover:text-white transition-colors"
                style={{ color: "var(--text-secondary)" }}
              >
                Sign in
              </Link>
              <Link
                href="/auth/register"
                className="text-sm px-3 py-1.5 rounded transition-colors"
                style={{
                  background: "var(--accent-dim)",
                  color: "#fff",
                  border: "1px solid var(--accent)",
                }}
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
