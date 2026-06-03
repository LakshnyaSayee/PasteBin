// src/app/page.tsx
import PasteEditor from "@/components/PasteEditor";
import { auth } from "@/lib/auth";

export default async function HomePage() {
  const session = await auth();
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">New Paste</h1>
        <p style={{ color: "var(--text-secondary)" }} className="text-sm">
          Share code, text, or any snippet with syntax highlighting.
        </p>
      </div>
      <PasteEditor isLoggedIn={!!session} />
    </div>
  );
}
