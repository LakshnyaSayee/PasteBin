// src/app/dashboard/page.tsx
import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import DeleteButton from "@/components/DeleteButton";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/auth/signin");

  const userId = (session.user as { id?: string }).id!;

  const pastes = await prisma.paste.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: {
      shortId: true,
      title: true,
      language: true,
      visibility: true,
      views: true,
      createdAt: true,
      expiresAt: true,
    },
  });

  const visColor: Record<string, string> = {
    public: "#3fb950",
    unlisted: "#e3b341",
    private: "#79c0ff",
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold mb-1">My Pastes</h1>
          <p style={{ color: "var(--text-secondary)" }} className="text-sm">
            {pastes.length} paste{pastes.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Link
          href="/"
          style={{
            background: "var(--accent-dim)",
            border: "1px solid var(--accent)",
            color: "#fff",
            borderRadius: "6px",
            padding: "0.5rem 1rem",
            fontSize: "0.875rem",
            fontWeight: 600,
            textDecoration: "none",
          }}
        >
          + New Paste
        </Link>
      </div>

      {pastes.length === 0 ? (
        <div
          className="text-center py-20 rounded-lg"
          style={{
            background: "var(--bg-secondary)",
            border: "1px solid var(--border)",
            color: "var(--text-secondary)",
          }}
        >
          You haven&apos;t created any pastes yet.{" "}
          <Link href="/" style={{ color: "var(--accent)" }}>
            Create your first one!
          </Link>
        </div>
      ) : (
        <div
          className="rounded-lg overflow-hidden"
          style={{ border: "1px solid var(--border)" }}
        >
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: "var(--bg-tertiary)" }}>
                {["Title", "Language", "Visibility", "Views", "Created", ""].map(
                  (h) => (
                    <th
                      key={h}
                      className="text-left px-4 py-3 font-medium"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {pastes.map((p, i) => (
                <tr
                  key={p.shortId}
                  style={{
                    background:
                      i % 2 === 0 ? "var(--bg-secondary)" : "var(--bg-primary)",
                    borderTop: "1px solid var(--border)",
                  }}
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/paste/${p.shortId}`}
                      className="font-medium hover:underline"
                      style={{ color: "var(--accent)" }}
                    >
                      {p.title}
                    </Link>
                    {p.expiresAt && p.expiresAt > new Date() && (
                      <span
                        className="ml-2 text-xs"
                        style={{ color: "#e3b341" }}
                      >
                        expires{" "}
                        {new Date(p.expiresAt).toLocaleDateString()}
                      </span>
                    )}
                  </td>
                  <td
                    className="px-4 py-3 font-mono text-xs"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {p.language}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className="text-xs font-medium"
                      style={{ color: visColor[p.visibility] }}
                    >
                      {p.visibility}
                    </span>
                  </td>
                  <td
                    className="px-4 py-3 text-xs"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {p.views}
                  </td>
                  <td
                    className="px-4 py-3 text-xs whitespace-nowrap"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {new Date(p.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <DeleteButton shortId={p.shortId} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
