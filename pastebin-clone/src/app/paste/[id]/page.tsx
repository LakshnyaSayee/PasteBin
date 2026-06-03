// src/app/paste/[id]/page.tsx
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import PasteViewer from "@/components/PasteViewer";

export default async function PastePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const paste = await prisma.paste.findUnique({ where: { shortId: id } });
  if (!paste) notFound();

  // Check expiry
  if (paste.expiresAt && paste.expiresAt < new Date()) {
    await prisma.paste.delete({ where: { shortId: id } });
    notFound();
  }

  const session = await auth();
  const userId = (session?.user as { id?: string })?.id;

  // Private paste guard
  if (paste.visibility === "private" && paste.userId !== userId) {
    return (
      <div className="text-center py-24" style={{ color: "var(--text-secondary)" }}>
        <p className="text-4xl mb-4">🔒</p>
        <p className="text-lg font-medium">This paste is private.</p>
      </div>
    );
  }

  const isOwner = !!userId && userId === paste.userId;

  return (
    <PasteViewer
      paste={{
        shortId: paste.shortId,
        title: paste.title,
        content: paste.content,
        language: paste.language,
        visibility: paste.visibility,
        views: paste.views,
        createdAt: paste.createdAt.toISOString(),
        expiresAt: paste.expiresAt?.toISOString() ?? null,
        hasPassword: !!paste.password,
      }}
      isOwner={isOwner}
    />
  );
}
