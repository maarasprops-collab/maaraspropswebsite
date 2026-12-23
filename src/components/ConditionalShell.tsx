"use client";

import React from "react";
import { usePathname } from "next/navigation";
import type { Category } from "@/types";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { GlobalModals } from "./GlobalModals";

export function ConditionalShell({
  children,
  categories,
}: {
  children: React.ReactNode;
  categories: Category[];
}) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar categories={categories} />
      <main className="flex-1">{children}</main>
      <Footer categories={categories} />
      <GlobalModals />
    </div>
  );
}
