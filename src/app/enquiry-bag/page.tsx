"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { buildEnquiryBagWhatsappMessage, buildWhatsappUrl } from "@/lib/whatsapp";

export default function EnquiryBagPage() {
  const {
    enquiryBag,
    updateBagQuantity,
    removeFromBag,
    clearBag,
    settings,
    notify,
  } = useStore();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [city, setCity] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const siteUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const whatsappUrl = buildWhatsappUrl(
    settings.whatsappNumber,
    buildEnquiryBagWhatsappMessage({
      items: enquiryBag,
      customerName,
      phone,
      city,
      eventDate,
      notes,
      siteUrl,
    })
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enquiryBag.length === 0) return;
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enquiry_type: "bag",
          customer_name: customerName,
          phone,
          email,
          event_date: eventDate,
          city,
          notes,
          items: enquiryBag,
        }),
      });
      const data = (await res.json()) as { enquiry?: { id: number }; error?: string };
      if (!res.ok) {
        setError(data.error || "Please review your contact fields.");
      } else {
        setSubmittedId(data.enquiry?.id ?? 1);
        notify("Combined enquiry submitted successfully!");
      }
    } catch {
      setError("Could not submit enquiry. You can send your list via WhatsApp directly.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedId !== null) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <div className="rounded-sm border border-[#C5A059]/35 bg-white p-10 luxury-card-shadow">
          <CheckCircle2 className="mx-auto h-12 w-12 text-[#294338]" />
          <p className="mt-4 text-[11px] font-medium uppercase tracking-[0.24em] text-[#C5A059]">
            Enquiry #{submittedId} Confirmed
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-[#191919]">
            Thank You, {customerName}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#5C5349]">
            Your curated shortlist has been received by our studio team. We will prepare pricing and availability details shortly.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-sm bg-[#294338] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F0]"
            >
              <MessageCircle className="h-4 w-4 text-[#C5A059]" />
              Also Send via WhatsApp
            </a>
            <button
              type="button"
              onClick={() => {
                clearBag();
                setSubmittedId(null);
              }}
              className="rounded-sm border border-[#191919]/25 px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#191919]"
            >
              Clear Bag &amp; Continue Browsing
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="border-b border-[#C5A059]/25 pb-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#C5A059]">
          Catalogue Shortlist
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[#191919] sm:text-5xl">
          Enquiry Bag
        </h1>
        <p className="mt-2 text-sm text-[#5C5349]">
          Review your selected décor pieces, adjust quantities, and request a combined quote or send directly via WhatsApp.
        </p>
      </div>

      {enquiryBag.length === 0 ? (
        <div className="mt-12 rounded-sm border border-[#C5A059]/25 bg-white p-14 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-[#C5A059]/65" />
          <h2 className="mt-4 font-serif text-2xl text-[#191919]">
            Your enquiry bag is currently empty
          </h2>
          <p className="mt-2 text-xs text-[#6B6257]">
            Explore our collections and add items to build a custom quote request.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-sm bg-[#191919] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF7F0] hover:bg-[#294338]"
          >
            Explore Collections <ArrowRight className="h-4 w-4 text-[#C5A059]" />
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Items List */}
          <div className="space-y-4 lg:col-span-7">
            {enquiryBag.map((item) => (
              <div
                key={`${item.productId}-${item.selectedColor || "default"}`}
                className="flex gap-4 rounded-sm border border-[#C5A059]/25 bg-white p-4 sm:p-5"
              >
                <Link
                  href={`/products/${item.slug}`}
                  className="relative h-24 w-20 shrink-0 overflow-hidden rounded-sm bg-[#F3EDE0] sm:h-28 sm:w-24"
                >
                  <Image src={item.image} alt={item.name} fill className="object-cover" />
                </Link>

                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#294338]">
                        {item.productCode}
                        {item.categoryName ? ` · ${item.categoryName}` : ""}
                      </p>
                      <Link
                        href={`/products/${item.slug}`}
                        className="mt-1 block font-serif text-xl font-medium text-[#191919] hover:text-[#A5823E]"
                      >
                        {item.name}
                      </Link>
                      {item.selectedColor && (
                        <p className="mt-0.5 text-xs text-[#6B6257]">
                          Finish: {item.selectedColor}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromBag(item.productId, item.selectedColor)}
                      aria-label={`Remove ${item.name}`}
                      className="p-1.5 text-[#7A6B55] hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-sm border border-[#C5A059]/40 bg-[#FAF7F0]">
                      <button
                        type="button"
                        onClick={() => updateBagQuantity(item.productId, item.selectedColor, -1)}
                        aria-label="Decrease quantity"
                        className="p-2 text-[#191919]"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-9 text-center text-xs font-medium">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateBagQuantity(item.productId, item.selectedColor, 1)}
                        aria-label="Increase quantity"
                        className="p-2 text-[#191919]"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <span className="text-xs font-medium text-[#A5823E]">Price on Request</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Combined Enquiry Form */}
          <div className="lg:col-span-5">
            <div className="rounded-sm border border-[#C5A059]/35 bg-white p-6 sm:p-8 luxury-card-shadow">
              <h2 className="font-serif text-2xl font-medium text-[#191919]">
                Submit Combined Enquiry
              </h2>
              <p className="mt-1 text-xs text-[#6B6257]">
                No online payment required. Share your details to receive pricing and availability.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                {error && (
                  <p className="rounded-sm border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
                    {error}
                  </p>
                )}

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#191919]">
                    Full Name / Company *
                  </label>
                  <input
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Aarav Events / Meera Nair"
                    className="w-full rounded-sm border border-[#C5A059]/35 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#C5A059]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#191919]">
                      Phone / WhatsApp *
                    </label>
                    <input
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className="w-full rounded-sm border border-[#C5A059]/35 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#C5A059]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#191919]">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full rounded-sm border border-[#C5A059]/35 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#C5A059]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#191919]">
                      Event / Requirement Date
                    </label>
                    <input
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full rounded-sm border border-[#C5A059]/35 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#C5A059]"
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
                      className="w-full rounded-sm border border-[#C5A059]/35 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#C5A059]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#191919]">
                    Additional Requirements
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Bulk quantities, preferred finishes, or delivery city..."
                    className="w-full rounded-sm border border-[#C5A059]/35 bg-[#FAF7F0]/50 px-3.5 py-2 text-sm outline-none focus:border-[#C5A059]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-sm bg-[#191919] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF7F0] transition-colors hover:bg-[#294338] disabled:opacity-60"
                >
                  {submitting ? "Submitting Enquiry..." : "Submit Combined Enquiry"}
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-sm bg-[#294338] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF7F0] transition-colors hover:bg-[#1D3128]"
                >
                  <MessageCircle className="h-4 w-4 text-[#C5A059]" />
                  Send Shortlist via WhatsApp
                </a>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
