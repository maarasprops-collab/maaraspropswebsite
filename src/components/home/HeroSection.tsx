"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, MessageCircle } from "lucide-react";
import type { Banner } from "@/types";
import { useStore } from "@/context/StoreContext";
import { buildWhatsappUrl } from "@/lib/whatsapp";

export function HeroSection({ slides }: { slides: Banner[] }) {
  const { settings } = useStore();
  const [index, setIndex] = useState(0);

  const activeSlides = slides.length > 0
    ? slides
    : [
        {
          id: 0,
          type: "hero" as const,
          title: "Where Every Celebration Becomes Extraordinary",
          subtitle:
            "Discover exquisite wedding props and elegant décor collections designed to transform unforgettable celebrations.",
          cta_text: "Explore Collections",
          cta_link: "/products",
          secondary_cta_text: "Enquire on WhatsApp",
          secondary_cta_link: "whatsapp",
          image_url: "/images/placeholders/hero-1.webp",
          display_order: 1,
          is_active: true,
        },
      ];

  useEffect(() => {
    if (activeSlides.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % activeSlides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [activeSlides.length]);

  const current = activeSlides[index % activeSlides.length];
  const whatsappUrl = buildWhatsappUrl(
    settings.whatsappNumber,
    "Hello Maaras Props, I would like to explore your luxury wedding props and request a catalogue."
  );

  return (
    <section
      aria-label="Hero showcase"
      className="relative h-[78vh] min-h-[540px] max-h-[860px] w-full overflow-hidden bg-[#191919]"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id + "-" + index}
          initial={{ opacity: 0.35, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0.25 }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          className="absolute inset-0"
        >
          <Image
            src={current.image_url}
            alt={current.title}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#191919]/82 via-[#191919]/52 to-[#191919]/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#191919]/75 via-transparent to-[#191919]/25" />
        </motion.div>
      </AnimatePresence>

      {/* Content */}
      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-center px-4 sm:px-6 lg:px-8">
        <motion.div
          key={`copy-${index}`}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: "easeOut" }}
          className="max-w-2xl"
        >
          <div className="inline-flex flex-col items-start gap-1.5 border-l-2 border-[#C5A059] bg-[#360E66]/70 px-4 py-2.5 backdrop-blur-md">
            <p className="font-serif text-2xl font-bold uppercase tracking-[0.18em] text-[#FAF7F0] drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] sm:text-3xl lg:text-4xl">
              {settings.brandName}
            </p>
            <span className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[#DFC690]">
              Props and Decor · Luxury Wedding &amp; Event Studio
            </span>
          </div>

          <h1 className="mt-5 font-serif text-4xl font-medium leading-[1.08] tracking-tight text-[#FAF7F0] sm:text-5xl lg:text-6xl">
            Wedding Props &amp; Decor Supplier in Madurai
          </h1>

          {current.subtitle && (
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#E6D1BD] sm:text-base">
              {current.subtitle}
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              href={current.cta_link || "/products"}
              className="inline-flex items-center gap-2 rounded-sm bg-[#C5A059] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#191919] transition-colors hover:bg-[#DFC690]"
            >
              {current.cta_text || "Explore Collections"}
              <ArrowRight className="h-4 w-4" />
            </Link>

            <a
              href={
                current.secondary_cta_link === "whatsapp" || !current.secondary_cta_link
                  ? whatsappUrl
                  : current.secondary_cta_link
              }
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-sm border border-[#C5A059]/75 bg-[#191919]/55 px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF7F0] backdrop-blur-sm transition-colors hover:bg-[#294338] hover:border-[#294338]"
            >
              <MessageCircle className="h-4 w-4 text-[#C5A059]" />
              {current.secondary_cta_text || "Enquire on WhatsApp"}
            </a>
          </div>
        </motion.div>
      </div>

      {/* Controls */}
      {activeSlides.length > 1 && (
        <>
          <div className="absolute bottom-7 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2.5">
            {activeSlides.map((s, idx) => (
              <button
                key={s.id + "-" + idx}
                type="button"
                onClick={() => setIndex(idx)}
                aria-label={`Go to hero slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  idx === index ? "w-9 bg-[#C5A059]" : "w-3 bg-[#FAF7F0]/45 hover:bg-[#FAF7F0]/75"
                }`}
              />
            ))}
          </div>

          <div className="absolute bottom-6 right-6 z-20 hidden items-center gap-2 sm:flex">
            <button
              type="button"
              onClick={() =>
                setIndex((prev) => (prev - 1 + activeSlides.length) % activeSlides.length)
              }
              aria-label="Previous slide"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C5A059]/45 bg-[#191919]/60 text-[#FAF7F0] backdrop-blur-sm transition-colors hover:bg-[#C5A059] hover:text-[#191919]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev + 1) % activeSlides.length)}
              aria-label="Next slide"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C5A059]/45 bg-[#191919]/60 text-[#FAF7F0] backdrop-blur-sm transition-colors hover:bg-[#C5A059] hover:text-[#191919]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </>
      )}
    </section>
  );
}
