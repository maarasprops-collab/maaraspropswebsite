"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Invalid credentials");
      } else {
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setError("Network error during login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#191919] px-4 py-12 text-[#FAF7F0]">
      <div className="w-full max-w-md rounded-sm border border-[#C5A059]/35 bg-[#22201E] p-8 shadow-2xl">
        <div className="flex justify-center">
          <BrandLogo variant="light" />
        </div>

        <div className="mt-6 text-center">
          <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#C5A059]">
            Studio Management
          </p>
          <h1 className="mt-1 font-serif text-3xl font-medium">Admin Portal</h1>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          {error && (
            <p className="rounded-sm border border-red-400/40 bg-red-950/60 px-3 py-2 text-xs text-red-200">
              {error}
            </p>
          )}

          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-[#E6D1BD]">
              Username
            </label>
            <input
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-sm border border-[#C5A059]/35 bg-[#191919] px-3.5 py-2.5 text-sm text-[#FAF7F0] outline-none focus:border-[#C5A059]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs uppercase tracking-wider text-[#E6D1BD]">
              Password
            </label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="w-full rounded-sm border border-[#C5A059]/35 bg-[#191919] px-3.5 py-2.5 text-sm text-[#FAF7F0] outline-none focus:border-[#C5A059]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-sm bg-[#C5A059] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#191919] transition-colors hover:bg-[#DFC690] disabled:opacity-60"
          >
            <Lock className="h-3.5 w-3.5" />
            {loading ? "Signing In..." : "Sign In to Dashboard"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link href="/" className="text-xs text-[#E6D1BD]/75 hover:text-[#C5A059]">
            &larr; Return to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
