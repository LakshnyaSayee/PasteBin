// src/components/DeleteButton.tsx
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function DeleteButton({ shortId }: { shortId: string }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleDelete() {
    if (!confirm("Delete this paste permanently?")) return;
    setLoading(true);
    const res = await fetch(`/api/paste/${shortId}/delete`, {
      method: "DELETE",
    });
    if (res.ok) {
      router.refresh();
    } else {
      alert("Failed to delete paste.");
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      style={{
        background: "transparent",
        border: "1px solid #6b1f1f",
        color: "#ff7b72",
        borderRadius: "4px",
        padding: "0.25rem 0.6rem",
        fontSize: "0.75rem",
        cursor: loading ? "not-allowed" : "pointer",
        opacity: loading ? 0.6 : 1,
      }}
    >
      {loading ? "…" : "Delete"}
    </button>
  );
}
