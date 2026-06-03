// src/app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";
import { auth } from "@/lib/auth";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "PasteBin Clone",
  description: "Share code and text snippets with syntax highlighting",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <html lang="en">
      <body>
        <Navbar session={session} />
        <main className="max-w-6xl mx-auto px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
