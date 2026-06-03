// src/app/api/paste/[id]/delete/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();
  const userId = (session?.user as { id?: string })?.id;

  if (!userId) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const paste = await prisma.paste.findUnique({ where: { shortId: id } });
  if (!paste) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  if (paste.userId !== userId) {
    return NextResponse.json({ error: "Not authorised." }, { status: 403 });
  }

  await prisma.paste.delete({ where: { shortId: id } });
  return NextResponse.json({ ok: true });
}
