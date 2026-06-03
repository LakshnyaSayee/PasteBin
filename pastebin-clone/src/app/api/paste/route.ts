// src/app/api/paste/route.ts
import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { parseExpiry } from "@/lib/languages";
import { z } from "zod";
import { startCronJobs } from "@/lib/cron";

startCronJobs();

const schema = z.object({
  title:      z.string().max(120).optional(),
  content:    z.string().min(1).max(500_000),
  language:   z.string().max(40).default("plaintext"),
  visibility: z.enum(["public", "unlisted", "private"]).default("public"),
  expiry:     z.string().optional(),
  password:   z.string().max(72).optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input." }, { status: 400 });
    }

    const { title, content, language, visibility, expiry, password } = parsed.data;
    const session = await auth();
    const userId = (session?.user as { id?: string })?.id ?? undefined;

    // Private pastes require auth
    if (visibility === "private" && !userId) {
      return NextResponse.json(
        { error: "You must be logged in to create private pastes." },
        { status: 401 }
      );
    }

    const shortId = nanoid(8);
    const hashedPassword = password ? await bcrypt.hash(password, 10) : null;
    const expiresAt = parseExpiry(expiry ?? "");

    const paste = await prisma.paste.create({
      data: {
        shortId,
        title: title || "Untitled Paste",
        content,
        language,
        visibility,
        password: hashedPassword,
        expiresAt,
        userId: userId ?? null,
      },
    });

    return NextResponse.json({ shortId: paste.shortId }, { status: 201 });
  } catch (err) {
    console.error("POST /api/paste error:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
