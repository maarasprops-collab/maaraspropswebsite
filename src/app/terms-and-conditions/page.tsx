import React from "react";
import type { Metadata } from "next";
import { getSiteSettings } from "@/db/queries";

export const metadata: Metadata = {
  title: "Terms & Conditions",
};

export default async function TermsPage() {
  const settings = await getSiteSettings();
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="text-[11px] uppercase tracking-[0.24em] text-[#C5A059]">Legal</p>
      <h1 className="mt-2 font-serif text-4xl font-medium text-[#191919]">
        Terms &amp; Conditions
      </h1>
      <div className="mt-8 space-y-5 text-sm leading-relaxed text-[#4E4842]">
        <p>
          Welcome to {settings.brandName}. This website serves as a curated product showcase and enquiry catalogue for wedding and event décor items.
        </p>
        <p>
          Submitting an Enquiry Bag or Ask for Price request constitutes a quotation request rather than a binding purchase order. Final pricing, stock availability, finish customization, dispatch timelines, and transport terms are confirmed directly in writing by our team.
        </p>
        <p>
          Slight handcrafted variations in finish, tone, or dimension may occur across artisanal metal, fiber, brass, and floral pieces.
        </p>
      </div>
    </div>
  );
}
