// src/app/feed/page.tsx
import Link from "next/link";
import { prisma } from "@/lib/prisma";

const LIMIT = 20;

export default async function FeedPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? "1"));
  const skip = (page - 1) * LIMIT;

  const [pastes, total] = await Promise.all([
    prisma.paste.findMany({
      where: {
        visibility: "public",
        OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: LIMIT,
      select: {
        shortId: true,
        title: true,
        language: true,
        views: true,
        createdAt: true,
        user: { select: { name: true } },
      },
    }),
    prisma.paste.count({
      where: {
        visibility: "public",
        OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
      },
    }),
  ]);

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">Public Feed</h1>
        <p style={{ color: "var(--text-secondary)" }} className="text-sm">
          {total} public paste{total !== 1 ? "s" : ""}
        </p>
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
          No public pastes yet.{" "}
          <Link href="/" style={{ color: "var(--accent)" }}>
            Create one!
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
                <th
                  className="text-left px-4 py-3 font-medium"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Title
                </th>
                <th
                  className="text-left px-4 py-3 font-medium hidden md:table-cell"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Language
                </th>
                <th
                  className="text-left px-4 py-3 font-medium hidden md:table-cell"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Author
                </th>
                <th
                  className="text-left px-4 py-3 font-medium hidden sm:table-cell"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Views
                </th>
                <th
                  className="text-left px-4 py-3 font-medium"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Date
                </th>
              </tr>
            </thead>
            <tbody>
              {pastes.map((p, i) => (
                <tr
                  key={p.shortId}
                  style={{
                    background: i % 2 === 0 ? "var(--bg-secondary)" : "var(--bg-primary)",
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
                  </td>
                  <td
                    className="px-4 py-3 hidden md:table-cell font-mono text-xs"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {p.language}
                  </td>
                  <td
                    className="px-4 py-3 hidden md:table-cell text-xs"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {p.user?.name ?? "Anonymous"}
                  </td>
                  <td
                    className="px-4 py-3 hidden sm:table-cell text-xs"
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          {page > 1 && (
            <Link
              href={`/feed?page=${page - 1}`}
              className="px-3 py-1.5 rounded text-sm"
              style={{
                background: "var(--bg-secondary)",
                border: "1px solid var(--border)",
                color: "var(--text-secondary)",
              }}
            >
              ← Prev
            </Link>
          )}
          <span className="text-sm" style={{ color: "var(--text-secondary)" }}>
            Page {page} of {totalPages}
          </span>
          {page < totalPages && (
            <Link
              href={`/feed?page=${page + 1}`}
              className="px-3 py-1.5 rounded text-sm"
              style={{
                background: "var(--bg-secondary)",
                border: "1px solid var(--border)",
                color: "var(--text-secondary)",
              }}
            >
              Next →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
