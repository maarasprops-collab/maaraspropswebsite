import React from "react";
import type { Metadata } from "next";
import { getSiteSettings } from "@/db/queries";

export const metadata: Metadata = {
  title: "Shipping & Return Policy",
};

export default async function ShippingReturnsPage() {
  const settings = await getSiteSettings();
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <p className="text-[11px] uppercase tracking-[0.24em] text-[#C5A059]">Policy</p>
      <h1 className="mt-2 font-serif text-4xl font-medium text-[#191919]">
        Shipping &amp; Return Policy
      </h1>
      <div className="mt-8 space-y-5 text-sm leading-relaxed text-[#4E4842]">
        <p>
          Because wedding props and event décor structures vary widely in size, fragility, and order volume, {settings.brandName} coordinates dispatch and logistics individually for every confirmed enquiry.
        </p>
        <p>
          Packaging requirements, transport partners, lead times, and inspection terms are shared alongside your formal quotation prior to order confirmation.
        </p>
        <p>
          For dispatch or post-delivery assistance, please contact our team at{" "}
          <span className="font-medium text-[#191919]">{settings.phoneDisplay}</span>.
        </p>
      </div>
    </div>
  );
}
