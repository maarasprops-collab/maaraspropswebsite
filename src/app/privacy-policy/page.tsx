import React from "react";
import type { Metadata } from "next";
import { getSiteSettings } from "@/db/queries";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default async function PrivacyPolicyPage() {
  const settings = await getSiteSettings();
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="text-[11px] uppercase tracking-[0.24em] text-[#C5A059]">Legal</p>
      <h1 className="mt-2 font-serif text-4xl font-medium text-[#191919]">Privacy Policy</h1>
      <div className="mt-8 space-y-5 text-sm leading-relaxed text-[#4E4842]">
        <p>
          {settings.brandName} respects your privacy. Information submitted through our product enquiry forms, Enquiry Bag, or Contact Us page—such as your name, phone number, email address, city, and event requirements—is used solely to respond to your décor enquiries and prepare requested quotations.
        </p>
        <p>
          Wishlist and Enquiry Bag selections are stored locally in your browser so your shortlist persists across sessions without requiring account registration.
        </p>
        <p>
          We do not sell or rent customer contact details to third parties. For privacy requests or data removal, contact us at{" "}
          <span className="font-medium text-[#191919]">{settings.email}</span> or{" "}
          <span className="font-medium text-[#191919]">{settings.phoneDisplay}</span>.
        </p>
      </div>
    </div>
  );
}
