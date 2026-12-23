import React from "react";
import type { Metadata } from "next";
import { getSiteSettings } from "@/db/queries";
import { ContactFormClient } from "@/components/contact/ContactFormClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Contact Maaras Props for wedding prop enquiries, bulk pricing, and digital catalogues.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const [sp, settings] = await Promise.all([searchParams, getSiteSettings()]);
  const defaultType = sp.type === "catalogue" ? "catalogue" : "contact";

  return <ContactFormClient settings={settings} defaultType={defaultType} />;
}
