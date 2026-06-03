// src/app/api/paste/[id]/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { searchParams } = new URL(req.url);
  const passwordAttempt = searchParams.get("password") ?? "";

  const paste = await prisma.paste.findUnique({ where: { shortId: id } });

  if (!paste) {
    return NextResponse.json({ error: "Paste not found." }, { status: 404 });
  }

  // Expiry check
  if (paste.expiresAt && paste.expiresAt < new Date()) {
    await prisma.paste.delete({ where: { shortId: id } });
    return NextResponse.json({ error: "This paste has expired." }, { status: 410 });
  }

  // Private paste — only owner
  if (paste.visibility === "private") {
    const session = await auth();
    const userId = (session?.user as { id?: string })?.id;
    if (!userId || userId !== paste.userId) {
      return NextResponse.json({ error: "Not authorised." }, { status: 403 });
    }
  }

  // Password-protected paste
  if (paste.password) {
    if (!passwordAttempt) {
      return NextResponse.json({ requiresPassword: true }, { status: 200 });
    }
    const valid = await bcrypt.compare(passwordAttempt, paste.password);
    if (!valid) {
      return NextResponse.json({ error: "Incorrect password." }, { status: 401 });
    }
  }

  // Increment views
  await prisma.paste.update({
    where: { shortId: id },
    data: { views: { increment: 1 } },
  });

  return NextResponse.json({
    id: paste.shortId,
    title: paste.title,
    content: paste.content,
    language: paste.language,
    visibility: paste.visibility,
    views: paste.views + 1,
    createdAt: paste.createdAt,
    expiresAt: paste.expiresAt,
    userId: paste.userId,
  });
}
