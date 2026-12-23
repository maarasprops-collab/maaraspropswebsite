"use client";

import React, { useState } from "react";
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { SiteSettings } from "@/types";
import { buildWhatsappUrl } from "@/lib/whatsapp";

export function ContactFormClient({
  settings,
  defaultType = "contact",
}: {
  settings: SiteSettings;
  defaultType?: "contact" | "catalogue";
}) {
  const [enquiryType, setEnquiryType] = useState<"contact" | "catalogue">(defaultType);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const whatsappUrl = buildWhatsappUrl(
    settings.whatsappNumber,
    enquiryType === "catalogue"
      ? "Hello Maaras Props, I would like to request your latest wedding & event decor catalogue."
      : "Hello Maaras Props, I have an enquiry regarding your wedding props."
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enquiry_type: enquiryType,
          customer_name: name,
          phone,
          email,
          city,
          notes,
          items: [],
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Please check your details and try again.");
      } else {
        setSent(true);
      }
    } catch {
      setError("Network error while sending message. Please try WhatsApp directly.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#C5A059]">
          Connect With Our Studio
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[#191919] sm:text-5xl">
          Contact Us &amp; Catalogue Requests
        </h1>
        <p className="mt-3 text-sm text-[#5C5349]">
          Reach out to discuss wedding prop selections, bulk orders, showroom visits, or curated digital catalogues.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Info Panel */}
        <div className="space-y-6 rounded-sm border border-[#C5A059]/30 bg-[#191919] p-8 text-[#FAF7F0] lg:col-span-5">
          <h2 className="font-serif text-3xl font-medium text-[#C5A059]">
            {settings.brandName}
          </h2>
          <p className="text-xs leading-relaxed text-[#E6D1BD]/85">{settings.aboutStory}</p>

          <ul className="space-y-4 pt-2 text-xs text-[#E6D1BD]">
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A059]" />
              <div>
                <p>{settings.address}</p>
                {settings.googleMapsUrl && (
                  <a
                    href={settings.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-block text-[#C5A059] underline"
                  >
                    Open in Google Maps
                  </a>
                )}
              </div>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="h-4 w-4 shrink-0 text-[#C5A059]" />
              <a href={`tel:${settings.phoneDisplay.replace(/\s+/g, "")}`}>
                {settings.phoneDisplay}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="h-4 w-4 shrink-0 text-[#C5A059]" />
              <a href={`mailto:${settings.email}`}>{settings.email}</a>
            </li>
            <li className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A059]" />
              <span>{settings.businessHours}</span>
            </li>
          </ul>

          <div className="pt-4">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#294338] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F0] hover:bg-[#1D3128]"
            >
              <MessageCircle className="h-4 w-4 text-[#C5A059]" />
              Chat Directly on WhatsApp
            </a>
          </div>
        </div>

        {/* Form Panel */}
        <div className="rounded-sm border border-[#C5A059]/30 bg-white p-8 lg:col-span-7 luxury-card-shadow">
          {sent ? (
            <div className="py-12 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-[#294338]" />
              <h2 className="mt-4 font-serif text-3xl text-[#191919]">Message Received</h2>
              <p className="mt-2 text-sm text-[#5C5349]">
                Thank you, {name}. Our team will connect with you shortly regarding your{" "}
                {enquiryType === "catalogue" ? "catalogue request" : "enquiry"}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setNotes("");
                }}
                className="mt-6 rounded-sm border border-[#191919] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.16em]"
              >
                Send Another Enquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex gap-2 border-b border-[#C5A059]/20 pb-4">
                <button
                  type="button"
                  onClick={() => setEnquiryType("contact")}
                  className={`rounded-sm px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] ${
                    enquiryType === "contact"
                      ? "bg-[#191919] text-[#FAF7F0]"
                      : "bg-[#FAF7F0] text-[#191919]"
                  }`}
                >
                  General / Bulk Enquiry
                </button>
                <button
                  type="button"
                  onClick={() => setEnquiryType("catalogue")}
                  className={`rounded-sm px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] ${
                    enquiryType === "catalogue"
                      ? "bg-[#191919] text-[#FAF7F0]"
                      : "bg-[#FAF7F0] text-[#191919]"
                  }`}
                >
                  Request a Catalogue
                </button>
              </div>

              {error && (
                <p className="rounded-sm border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {error}
                </p>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#191919]">
                    Full Name / Studio *
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name or business"
                    className="w-full rounded-sm border border-[#C5A059]/35 bg-[#FAF7F0]/40 px-3.5 py-2.5 text-sm outline-none focus:border-[#C5A059]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#191919]">
                    Phone / WhatsApp *
                  </label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full rounded-sm border border-[#C5A059]/35 bg-[#FAF7F0]/40 px-3.5 py-2.5 text-sm outline-none focus:border-[#C5A059]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#191919]">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full rounded-sm border border-[#C5A059]/35 bg-[#FAF7F0]/40 px-3.5 py-2.5 text-sm outline-none focus:border-[#C5A059]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#191919]">
                    City
                  </label>
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Madurai"
                    className="w-full rounded-sm border border-[#C5A059]/35 bg-[#FAF7F0]/40 px-3.5 py-2.5 text-sm outline-none focus:border-[#C5A059]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#191919]">
                  Message / Requirements
                </label>
                <textarea
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Tell us about the categories, event dates, or bulk quantities you are exploring..."
                  className="w-full rounded-sm border border-[#C5A059]/35 bg-[#FAF7F0]/40 px-3.5 py-2.5 text-sm outline-none focus:border-[#C5A059]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-sm bg-[#191919] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF7F0] transition-colors hover:bg-[#294338] disabled:opacity-60"
              >
                {submitting
                  ? "Sending..."
                  : enquiryType === "catalogue"
                  ? "Request Digital Catalogue"
                  : "Submit Enquiry"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
