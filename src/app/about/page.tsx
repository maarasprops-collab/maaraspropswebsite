import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { getSiteSettings } from "@/db/queries";
import { WhyChooseSection } from "@/components/home/HomeSections";
import { buildWhatsappUrl } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Discover the design philosophy and commitment to luxury wedding décor behind Maaras Props.",
};

export default async function AboutPage() {
  const settings = await getSiteSettings();
  const whatsappUrl = buildWhatsappUrl(
    settings.whatsappNumber,
    "Hello Maaras Props, I would like to know more about your collections and bulk enquiries."
  );

  return (
    <div>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#C5A059]">
              Our Story &amp; Philosophy
            </p>
            <h1 className="mt-2 font-serif text-4xl font-medium leading-tight text-[#191919] sm:text-5xl">
              {settings.aboutHeading}
            </h1>
            <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#4E4842] sm:text-base">
              <p>{settings.aboutStory}</p>
              <p>{settings.aboutPhilosophy}</p>
              <p>{settings.aboutCommitment}</p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-sm bg-[#191919] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF7F0] hover:bg-[#294338]"
              >
                Explore Collections <ArrowRight className="h-4 w-4 text-[#C5A059]" />
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-sm border border-[#294338] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#294338] hover:bg-[#294338] hover:text-[#FAF7F0]"
              >
                <MessageCircle className="h-4 w-4" /> Connect on WhatsApp
              </a>
            </div>
          </div>

          <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-[#C5A059]/35 lg:col-span-6 luxury-card-shadow">
            <Image
              src={settings.aboutImageUrl || "/images/placeholders/about-showroom.webp"}
              alt={`${settings.brandName} Studio`}
              fill
              className="object-cover"
              priority
            />
          </div>
        </div>
      </section>

      <WhyChooseSection settings={settings} />
    </div>
  );
}
