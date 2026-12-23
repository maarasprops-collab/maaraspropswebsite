"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ExternalLink,
  FolderTree,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  MessageSquareQuote,
  Package,
  Settings,
  Sparkles,
} from "lucide-react";
import type {
  Banner,
  Category,
  Enquiry,
  GalleryItem,
  InstagramPost,
  Product,
  SiteSettings,
  Testimonial,
} from "@/types";
import { BrandLogo } from "@/components/BrandLogo";
import { AdminProductsTab } from "./AdminProductsTab";
import {
  AdminBannersTab,
  AdminCategoriesTab,
  AdminEnquiriesTab,
  AdminMediaTab,
  AdminSettingsTab,
  AdminTestimonialsTab,
} from "./AdminCmsTabs";

type TabId =
  | "overview"
  | "products"
  | "categories"
  | "enquiries"
  | "banners"
  | "media"
  | "testimonials"
  | "settings";

interface AdminDashboardClientProps {
  initialData: {
    products: Product[];
    categories: Category[];
    banners: Banner[];
    galleryItems: GalleryItem[];
    instagramPosts: InstagramPost[];
    testimonials: Testimonial[];
    enquiries: Enquiry[];
    settings: SiteSettings;
  };
}

export function AdminDashboardClient({ initialData }: AdminDashboardClientProps) {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("overview");
  const [data, setData] = useState(initialData);
  const [toast, setToast] = useState("");

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  };

  const refreshAll = async () => {
    const [p, c, b, g, i, t, e, s] = await Promise.all([
      fetch("/api/products?includeInactive=true&limit=200").then((r) => r.json()),
      fetch("/api/categories?includeInactive=true").then((r) => r.json()),
      fetch("/api/banners?includeInactive=true").then((r) => r.json()),
      fetch("/api/gallery?includeInactive=true").then((r) => r.json()),
      fetch("/api/instagram?includeInactive=true").then((r) => r.json()),
      fetch("/api/testimonials?all=true").then((r) => r.json()),
      fetch("/api/enquiries").then((r) => r.json()),
      fetch("/api/settings").then((r) => r.json()),
    ]);
    setData({
      products: p.products ?? data.products,
      categories: c.categories ?? data.categories,
      banners: b.banners ?? data.banners,
      galleryItems: g.items ?? data.galleryItems,
      instagramPosts: i.posts ?? data.instagramPosts,
      testimonials: t.testimonials ?? data.testimonials,
      enquiries: e.enquiries ?? data.enquiries,
      settings: s.settings ?? data.settings,
    });
    router.refresh();
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const navItems: Array<{
    id: TabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "products", label: "Products", icon: Package },
    { id: "categories", label: "Categories", icon: FolderTree },
    { id: "enquiries", label: "Enquiries", icon: Inbox },
    { id: "banners", label: "Banners", icon: Sparkles },
    { id: "media", label: "Gallery & IG", icon: ImageIcon },
    { id: "testimonials", label: "Testimonials", icon: MessageSquareQuote },
    { id: "settings", label: "Settings & SEO", icon: Settings },
  ];

  const newEnquiriesCount = data.enquiries.filter((e) => e.status === "new").length;
  const ver = data.settings.assetVerificationNotes;

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#191919]">
      {/* Top Admin Header */}
      <header className="border-b border-[#C5A059]/30 bg-[#191919] px-4 py-3.5 text-[#FAF7F0] sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <BrandLogo variant="light" compact />

          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-sm border border-[#C5A059]/40 px-3 py-1.5 text-xs text-[#E6D1BD] hover:border-[#C5A059] hover:text-[#FAF7F0]"
            >
              View Live Site <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-sm bg-[#294338] px-3 py-1.5 text-xs text-[#FAF7F0] hover:bg-[#1D3128]"
            >
              <LogOut className="h-3.5 w-3.5 text-[#C5A059]" /> Logout
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3">
          <nav className="flex flex-wrap gap-1.5 lg:flex-col">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex items-center justify-between rounded-sm border px-3.5 py-2.5 text-xs font-medium transition-colors ${
                    active
                      ? "border-[#191919] bg-[#191919] text-[#FAF7F0]"
                      : "border-[#C5A059]/25 bg-white text-[#191919] hover:border-[#C5A059]"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-[#C5A059]" />
                    {item.label}
                  </span>
                  {item.id === "enquiries" && newEnquiriesCount > 0 && (
                    <span className="rounded-full bg-[#C5A059] px-1.5 py-0.5 text-[10px] font-semibold text-[#191919]">
                      {newEnquiriesCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Workspace Content */}
        <main className="lg:col-span-9">
          {tab === "overview" && (
            <div className="space-y-8">
              <div>
                <h1 className="font-serif text-4xl font-medium">Studio Dashboard</h1>
                <p className="mt-1 text-xs text-[#6B6257]">
                  Manage catalogue items, gallery photography, customer enquiries, and storefront settings.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[
                  { label: "Products", value: data.products.length },
                  { label: "Categories", value: data.categories.length },
                  { label: "Total Enquiries", value: data.enquiries.length },
                  { label: "Gallery Photos", value: data.galleryItems.length },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-sm border border-[#C5A059]/30 bg-white p-5"
                  >
                    <p className="text-[11px] uppercase tracking-wider text-[#6B6257]">
                      {stat.label}
                    </p>
                    <p className="mt-2 font-serif text-4xl text-[#191919]">{stat.value}</p>
                  </div>
                ))}
              </div>

              {/* Production Asset Readiness Alert */}
              <div className="rounded-sm border border-[#C5A059]/45 bg-[#FFFDF8] p-6">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#C5A059]" />
                  <div>
                    <h2 className="font-serif text-2xl text-[#191919]">
                      Pre-Production Client Asset Checklist
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#5C5349]">
                      Development placeholder imagery and directory-sourced contact defaults are currently active because @maaras_props Instagram assets could not be accessed directly. Replace and confirm each item below before live launch:
                    </p>

                    <ul className="mt-4 space-y-2 text-xs">
                      {[
                        [ver.logoVerified, "Official Maaras Props Logo (Settings & SEO)"],
                        [ver.photosVerified, "Original Maaras Props Product Photography (Products)"],
                        [ver.contactVerified, "Confirmed Address, Google Maps, Phone & Email (Settings)"],
                        [ver.instagramSynced, "Authorised @maaras_props Instagram Media (Gallery & IG)"],
                        [ver.testimonialsVerified, "Genuine Customer Testimonials (Testimonials)"],
                      ].map(([done, label]) => (
                        <li key={String(label)} className="flex items-center gap-2">
                          <span
                            className={`inline-block h-2.5 w-2.5 rounded-full ${
                              done ? "bg-[#294338]" : "bg-[#C5A059]"
                            }`}
                          />
                          <span className={done ? "line-through text-[#7A6B55]" : "text-[#191919]"}>
                            {String(label)} — {done ? "Verified" : "Placeholder Active"}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "products" && (
            <AdminProductsTab
              products={data.products}
              categories={data.categories}
              onRefresh={refreshAll}
              notify={notify}
            />
          )}

          {tab === "categories" && (
            <AdminCategoriesTab
              categories={data.categories}
              onRefresh={refreshAll}
              notify={notify}
            />
          )}

          {tab === "enquiries" && (
            <AdminEnquiriesTab
              enquiries={data.enquiries}
              settings={data.settings}
              onRefresh={refreshAll}
              notify={notify}
            />
          )}

          {tab === "banners" && (
            <AdminBannersTab
              banners={data.banners}
              onRefresh={refreshAll}
              notify={notify}
            />
          )}

          {tab === "media" && (
            <AdminMediaTab
              galleryItems={data.galleryItems}
              instagramPosts={data.instagramPosts}
              products={data.products}
              onRefresh={refreshAll}
              notify={notify}
            />
          )}

          {tab === "testimonials" && (
            <AdminTestimonialsTab
              testimonials={data.testimonials}
              onRefresh={refreshAll}
              notify={notify}
            />
          )}

          {tab === "settings" && (
            <AdminSettingsTab
              settings={data.settings}
              onRefresh={refreshAll}
              notify={notify}
            />
          )}
        </main>
      </div>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-sm border border-[#C5A059]/45 bg-[#191919] px-4 py-2.5 text-xs text-[#FAF7F0] shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
