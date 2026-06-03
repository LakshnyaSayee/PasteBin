// src/app/api/paste/[id]/raw/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const paste = await prisma.paste.findUnique({ where: { shortId: id } });

  if (!paste) {
    return new NextResponse("Not found", { status: 404 });
  }

  if (paste.expiresAt && paste.expiresAt < new Date()) {
    return new NextResponse("Paste has expired", { status: 410 });
  }

  if (paste.password) {
    return new NextResponse("Password protected", { status: 401 });
  }

  return new NextResponse(paste.content, {
    status: 200,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
