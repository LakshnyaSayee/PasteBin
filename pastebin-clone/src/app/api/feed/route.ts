// src/app/api/feed/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
  const limit = 20;
  const skip = (page - 1) * limit;

  const [pastes, total] = await Promise.all([
    prisma.paste.findMany({
      where: {
        visibility: "public",
        OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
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

  return NextResponse.json({
    pastes,
    total,
    page,
    pages: Math.ceil(total / limit),
  });
}
