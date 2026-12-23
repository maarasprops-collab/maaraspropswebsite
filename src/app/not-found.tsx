import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-28 text-center">
      <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-[#C5A059]">
        Error 404
      </p>
      <h1 className="mt-3 font-serif text-5xl font-medium text-[#191919] sm:text-6xl">
        Page Not Found
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-[#5C5349]">
        The décor collection or page you are looking for may have moved or is no longer available.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-sm bg-[#191919] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF7F0] hover:bg-[#294338]"
        >
          Return Home <ArrowRight className="h-4 w-4 text-[#C5A059]" />
        </Link>
        <Link
          href="/products"
          className="rounded-sm border border-[#C5A059] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#191919]"
        >
          Browse Catalogue
        </Link>
      </div>
    </div>
  );
}
