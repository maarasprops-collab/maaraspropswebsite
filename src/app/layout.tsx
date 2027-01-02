import type { Metadata } from "next";
import { Cormorant_Garamond, Poppins } from "next/font/google";
import "./globals.css";
import { getCategories, getSiteSettings } from "@/db/queries";
import { StoreProvider } from "@/context/StoreContext";
import { ConditionalShell } from "@/components/ConditionalShell";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-poppins",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: settings.seoTitle,
      template: `%s | ${settings.brandName}`,
    },
    description: settings.seoDescription,
    keywords: settings.seoKeywords,
    openGraph: {
      title: settings.seoTitle,
      description: settings.seoDescription,
      type: "website",
      siteName: settings.brandName,
      images: [
        {
          url: "/images/placeholders/hero-1.webp",
          width: 1200,
          height: 675,
          alt: `${settings.brandName} Luxury Wedding Props`,
        },
      ],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings, categories] = await Promise.all([
    getSiteSettings(),
    getCategories(false),
  ]);

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.brandName,
    description: settings.seoDescription,
    url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    telephone: settings.phoneDisplay,
    email: settings.email,
    sameAs: [settings.instagramUrl],
  };

  return (
    <html lang="en" className={`${cormorant.variable} ${poppins.variable}`}>
      <body className="bg-[#FAF7F0] text-[#191919] antialiased selection:bg-[#C5A059]/30">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <StoreProvider initialSettings={settings}>
          <ConditionalShell categories={categories}>{children}</ConditionalShell>
        </StoreProvider>
      </body>
    </html>
  );
}
