"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Check, MessageCircle, Plus, Trash2, Upload } from "lucide-react";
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
import { buildWhatsappUrl } from "@/lib/whatsapp";

/* ---------------- CATEGORIES TAB ---------------- */
export function AdminCategoriesTab({
  categories,
  onRefresh,
  notify,
}: {
  categories: Category[];
  onRefresh: () => Promise<void>;
  notify: (m: string) => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("/images/placeholders/cat-metal-props.webp");
  const [subNames, setSubNames] = useState("");

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        description,
        image_url: imageUrl,
        subcategories: subNames
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
          .map((n, i) => ({ name: n, display_order: i + 1 })),
      }),
    });
    if (res.ok) {
      setName("");
      setDescription("");
      setSubNames("");
      notify("Category created");
      await onRefresh();
    } else {
      notify("Failed to create category");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this category?")) return;
    const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
    if (res.ok) {
      notify("Category removed");
      await onRefresh();
    }
  };

  return (
    <div className="space-y-8">
      <h2 className="font-serif text-3xl font-medium">Categories &amp; Subcategories</h2>

      <form
        onSubmit={handleCreate}
        className="grid grid-cols-1 gap-4 rounded-sm border border-[#C5A059]/30 bg-white p-5 sm:grid-cols-2"
      >
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Category Name (e.g. Metal Props)"
          className="rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
        />
        <input
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="Image URL"
          className="rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
        />
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short description"
          className="rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
        />
        <input
          value={subNames}
          onChange={(e) => setSubNames(e.target.value)}
          placeholder="Subcategories (comma-separated)"
          className="rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
        />
        <button
          type="submit"
          className="sm:col-span-2 inline-flex items-center justify-center gap-2 rounded-sm bg-[#191919] py-2.5 text-xs uppercase tracking-wider text-[#FAF7F0]"
        >
          <Plus className="h-4 w-4 text-[#C5A059]" /> Add Category
        </button>
      </form>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="flex items-start gap-4 rounded-sm border border-[#C5A059]/25 bg-white p-4"
          >
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-sm bg-[#F3EDE0]">
              <Image
                src={cat.image_url || "/images/placeholders/cat-metal-props.webp"}
                alt={cat.name}
                fill
                className="object-cover"
              />
            </div>
            <div className="flex-1">
              <p className="font-serif text-xl text-[#191919]">{cat.name}</p>
              <p className="text-xs text-[#6B6257]">{cat.description}</p>
              {cat.subcategories && cat.subcategories.length > 0 && (
                <p className="mt-1.5 text-[11px] text-[#294338]">
                  Subcategories: {cat.subcategories.map((s) => s.name).join(" · ")}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => handleDelete(cat.id)}
              className="p-1.5 text-red-700 hover:bg-red-50 rounded-sm"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- BANNERS TAB ---------------- */
export function AdminBannersTab({
  banners,
  onRefresh,
  notify,
}: {
  banners: Banner[];
  onRefresh: () => Promise<void>;
  notify: (m: string) => void;
}) {
  const [type, setType] = useState<"hero" | "promo">("hero");
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [ctaText, setCtaText] = useState("Explore Collections");
  const [ctaLink, setCtaLink] = useState("/products");
  const [imageUrl, setImageUrl] = useState("/images/placeholders/hero-1.webp");

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/banners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type,
        title,
        subtitle,
        cta_text: ctaText,
        cta_link: ctaLink,
        image_url: imageUrl,
        display_order: banners.length + 1,
      }),
    });
    if (res.ok) {
      setTitle("");
      setSubtitle("");
      notify("Banner added");
      await onRefresh();
    }
  };

  const handleDelete = async (id: number) => {
    const res = await fetch(`/api/banners/${id}`, { method: "DELETE" });
    if (res.ok) {
      notify("Banner deleted");
      await onRefresh();
    }
  };

  return (
    <div className="space-y-8">
      <h2 className="font-serif text-3xl font-medium">Homepage Banners</h2>
      <form
        onSubmit={handleAdd}
        className="grid grid-cols-1 gap-3 rounded-sm border border-[#C5A059]/30 bg-white p-5 sm:grid-cols-2"
      >
        <select
          value={type}
          onChange={(e) => setType(e.target.value as "hero" | "promo")}
          className="rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs bg-white"
        >
          <option value="hero">Hero Slide</option>
          <option value="promo">Promotional Split Banner</option>
        </select>
        <input
          required
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="Banner Image URL"
          className="rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
        />
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Heading Title"
          className="rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
        />
        <input
          value={subtitle}
          onChange={(e) => setSubtitle(e.target.value)}
          placeholder="Subtitle"
          className="rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
        />
        <input
          value={ctaText}
          onChange={(e) => setCtaText(e.target.value)}
          placeholder="CTA Label"
          className="rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
        />
        <input
          value={ctaLink}
          onChange={(e) => setCtaLink(e.target.value)}
          placeholder="CTA Link (/products)"
          className="rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
        />
        <button
          type="submit"
          className="sm:col-span-2 rounded-sm bg-[#191919] py-2.5 text-xs uppercase tracking-wider text-[#FAF7F0]"
        >
          Add Banner
        </button>
      </form>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {banners.map((b) => (
          <div
            key={b.id}
            className="flex items-start gap-4 rounded-sm border border-[#C5A059]/25 bg-white p-4"
          >
            <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-sm">
              <Image src={b.image_url} alt={b.title} fill className="object-cover" />
            </div>
            <div className="flex-1">
              <span className="text-[10px] uppercase tracking-widest text-[#C5A059]">
                {b.type}
              </span>
              <h3 className="font-serif text-lg">{b.title}</h3>
              <p className="text-xs text-[#6B6257]">{b.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(b.id)}
              className="p-1.5 text-red-700"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- GALLERY & INSTAGRAM TAB ---------------- */
export function AdminMediaTab({
  galleryItems,
  instagramPosts,
  products,
  onRefresh,
  notify,
}: {
  galleryItems: GalleryItem[];
  instagramPosts: InstagramPost[];
  products: Product[];
  onRefresh: () => Promise<void>;
  notify: (m: string) => void;
}) {
  const [gTitle, setGTitle] = useState("");
  const [gCat, setGCat] = useState("Weddings");
  const [gUrl, setGUrl] = useState("/images/placeholders/hero-1.webp");
  const [gProdId, setGProdId] = useState("");

  const [iCaption, setICaption] = useState("");
  const [iMediaUrl, setIMediaUrl] = useState("/images/placeholders/hero-2.webp");
  const [iPostUrl, setIPostUrl] = useState("https://www.instagram.com/maaras_props/");
  const [iType, setIType] = useState<"image" | "reel">("image");

  const addGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/gallery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: gTitle,
        category: gCat,
        image_url: gUrl,
        product_id: gProdId ? Number(gProdId) : null,
      }),
    });
    if (res.ok) {
      setGTitle("");
      notify("Gallery item added");
      await onRefresh();
    }
  };

  const addInsta = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/instagram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        caption: iCaption,
        media_url: iMediaUrl,
        post_url: iPostUrl,
        media_type: iType,
      }),
    });
    if (res.ok) {
      setICaption("");
      notify("Instagram showcase item added");
      await onRefresh();
    }
  };

  return (
    <div className="space-y-12">
      {/* Gallery */}
      <div className="space-y-4">
        <h2 className="font-serif text-3xl font-medium">Inspiration Gallery</h2>
        <form
          onSubmit={addGallery}
          className="grid grid-cols-1 gap-3 rounded-sm border border-[#C5A059]/30 bg-white p-5 sm:grid-cols-4"
        >
          <input
            required
            value={gTitle}
            onChange={(e) => setGTitle(e.target.value)}
            placeholder="Setup Title"
            className="rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
          />
          <input
            required
            value={gCat}
            onChange={(e) => setGCat(e.target.value)}
            placeholder="Category (e.g. Weddings)"
            className="rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
          />
          <input
            required
            value={gUrl}
            onChange={(e) => setGUrl(e.target.value)}
            placeholder="Image URL"
            className="rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
          />
          <select
            value={gProdId}
            onChange={(e) => setGProdId(e.target.value)}
            className="rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs bg-white"
          >
            <option value="">Link Product (Optional)</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="sm:col-span-4 rounded-sm bg-[#191919] py-2.5 text-xs uppercase tracking-wider text-[#FAF7F0]"
          >
            Add Gallery Photo
          </button>
        </form>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {galleryItems.map((item) => (
            <div
              key={item.id}
              className="overflow-hidden rounded-sm border border-[#C5A059]/25 bg-white"
            >
              <div className="relative aspect-square">
                <Image src={item.image_url} alt={item.title} fill className="object-cover" />
              </div>
              <div className="flex items-center justify-between p-2.5 text-xs">
                <span className="truncate font-medium">{item.title}</span>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/gallery/${item.id}`, { method: "DELETE" });
                    notify("Gallery item removed");
                    await onRefresh();
                  }}
                  className="text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Instagram */}
      <div className="space-y-4 border-t border-[#C5A059]/25 pt-8">
        <h2 className="font-serif text-3xl font-medium">Instagram Showcase (@maaras_props)</h2>
        <form
          onSubmit={addInsta}
          className="grid grid-cols-1 gap-3 rounded-sm border border-[#C5A059]/30 bg-white p-5 sm:grid-cols-4"
        >
          <input
            value={iCaption}
            onChange={(e) => setICaption(e.target.value)}
            placeholder="Post caption"
            className="rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
          />
          <input
            required
            value={iMediaUrl}
            onChange={(e) => setIMediaUrl(e.target.value)}
            placeholder="Media Image URL"
            className="rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
          />
          <input
            required
            value={iPostUrl}
            onChange={(e) => setIPostUrl(e.target.value)}
            placeholder="Instagram Post URL"
            className="rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
          />
          <select
            value={iType}
            onChange={(e) => setIType(e.target.value as "image" | "reel")}
            className="rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs bg-white"
          >
            <option value="image">Image Post</option>
            <option value="reel">Reel</option>
          </select>
          <button
            type="submit"
            className="sm:col-span-4 rounded-sm bg-[#294338] py-2.5 text-xs uppercase tracking-wider text-[#FAF7F0]"
          >
            Add Instagram Media
          </button>
        </form>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {instagramPosts.map((post) => (
            <div
              key={post.id}
              className="overflow-hidden rounded-sm border border-[#C5A059]/25 bg-white"
            >
              <div className="relative aspect-square">
                <Image src={post.media_url} alt="" fill className="object-cover" />
              </div>
              <div className="flex items-center justify-between p-2.5 text-xs">
                <span className="truncate">{post.caption || post.media_type}</span>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/instagram/${post.id}`, { method: "DELETE" });
                    notify("Instagram post removed");
                    await onRefresh();
                  }}
                  className="text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------- TESTIMONIALS TAB ---------------- */
export function AdminTestimonialsTab({
  testimonials,
  onRefresh,
  notify,
}: {
  testimonials: Testimonial[];
  onRefresh: () => Promise<void>;
  notify: (m: string) => void;
}) {
  const [name, setName] = useState("");
  const [eventType, setEventType] = useState("");
  const [review, setReview] = useState("");
  const [rating, setRating] = useState(5);
  const [verified, setVerified] = useState(true);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/testimonials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customer_name: name,
        event_type: eventType,
        review_text: review,
        rating,
        is_verified: verified,
        is_active: true,
      }),
    });
    if (res.ok) {
      setName("");
      setEventType("");
      setReview("");
      notify("Testimonial added");
      await onRefresh();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-medium">Customer Testimonials</h2>
        <p className="text-xs text-[#6B6257]">
          The Testimonials section stays hidden on the website until at least one genuine review is marked Verified &amp; Active.
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="space-y-3 rounded-sm border border-[#C5A059]/30 bg-white p-5"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Customer Name"
            className="rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
          />
          <input
            value={eventType}
            onChange={(e) => setEventType(e.target.value)}
            placeholder="Event / Studio Role"
            className="rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
          />
          <select
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs bg-white"
          >
            {[5, 4, 3].map((r) => (
              <option key={r} value={r}>
                {r} Stars
              </option>
            ))}
          </select>
        </div>
        <textarea
          required
          rows={3}
          value={review}
          onChange={(e) => setReview(e.target.value)}
          placeholder="Verified customer review text..."
          className="w-full rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
        />
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={verified}
              onChange={(e) => setVerified(e.target.checked)}
            />
            Verified genuine review (publish on homepage)
          </label>
          <button
            type="submit"
            className="rounded-sm bg-[#191919] px-5 py-2 text-xs uppercase tracking-wider text-[#FAF7F0]"
          >
            Save Testimonial
          </button>
        </div>
      </form>

      {testimonials.length === 0 ? (
        <p className="rounded-sm border border-[#C5A059]/25 bg-white p-6 text-xs text-[#6B6257]">
          No testimonials added yet. Homepage testimonials section is currently hidden.
        </p>
      ) : (
        <div className="space-y-3">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="flex items-start justify-between gap-4 rounded-sm border border-[#C5A059]/25 bg-white p-4"
            >
              <div>
                <p className="font-medium text-sm">{t.customer_name}</p>
                <p className="text-xs text-[#6B6257] mt-1">{t.review_text}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/testimonials/${t.id}`, {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ is_verified: !t.is_verified }),
                    });
                    await onRefresh();
                  }}
                  className={`rounded-sm px-2.5 py-1 text-[11px] ${
                    t.is_verified ? "bg-[#294338] text-white" : "bg-[#E6D1BD] text-[#191919]"
                  }`}
                >
                  {t.is_verified ? "Verified" : "Pending"}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/testimonials/${t.id}`, { method: "DELETE" });
                    await onRefresh();
                  }}
                  className="text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------- ENQUIRIES TAB ---------------- */
export function AdminEnquiriesTab({
  enquiries,
  settings,
  onRefresh,
  notify,
}: {
  enquiries: Enquiry[];
  settings: SiteSettings;
  onRefresh: () => Promise<void>;
  notify: (m: string) => void;
}) {
  return (
    <div className="space-y-6">
      <h2 className="font-serif text-3xl font-medium">Customer Enquiries</h2>

      {enquiries.length === 0 ? (
        <div className="rounded-sm border border-[#C5A059]/25 bg-white p-10 text-center text-xs text-[#6B6257]">
          No customer enquiries submitted yet. Enquiries from Enquiry Bag, Ask for Price, and Contact Us appear here automatically.
        </div>
      ) : (
        <div className="space-y-4">
          {enquiries.map((enq) => (
            <div
              key={enq.id}
              className="rounded-sm border border-[#C5A059]/25 bg-white p-5 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="rounded-sm bg-[#F3EDE0] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[#294338]">
                    {enq.enquiry_type} · #{enq.id}
                  </span>
                  <h3 className="mt-1 font-serif text-2xl">{enq.customer_name}</h3>
                  <p className="text-xs text-[#5C5349]">
                    {enq.phone} {enq.email ? `· ${enq.email}` : ""}{" "}
                    {enq.city ? `· ${enq.city}` : ""}
                    {enq.event_date ? ` · Event: ${enq.event_date}` : ""}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={enq.status}
                    onChange={async (e) => {
                      await fetch(`/api/enquiries/${enq.id}`, {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ status: e.target.value }),
                      });
                      notify("Status updated");
                      await onRefresh();
                    }}
                    className="rounded-sm border border-[#C5A059]/40 bg-[#FAF7F0] px-2.5 py-1.5 text-xs"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="quoted">Quoted</option>
                    <option value="closed">Closed</option>
                  </select>

                  <a
                    href={buildWhatsappUrl(
                      enq.phone || settings.whatsappNumber,
                      `Hello ${enq.customer_name}, thank you for your enquiry (#${enq.id}) with Maaras Props.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-sm bg-[#294338] px-3 py-1.5 text-[11px] text-white"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-[#C5A059]" /> Reply
                  </a>

                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/enquiries/${enq.id}`, { method: "DELETE" });
                      notify("Enquiry deleted");
                      await onRefresh();
                    }}
                    className="p-1.5 text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {enq.items && enq.items.length > 0 && (
                <div className="rounded-sm bg-[#FAF7F0] p-3 text-xs">
                  <p className="font-semibold mb-1.5">Requested Items:</p>
                  <ul className="space-y-1">
                    {enq.items.map((item, idx) => (
                      <li key={idx}>
                        • {item.name} ({item.productCode}) × {item.quantity}
                        {item.selectedColor ? ` — ${item.selectedColor}` : ""}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {enq.notes && <p className="text-xs text-[#4E4842]">Notes: {enq.notes}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------- SITE SETTINGS TAB ---------------- */
export function AdminSettingsTab({
  settings,
  onRefresh,
  notify,
}: {
  settings: SiteSettings;
  onRefresh: () => Promise<void>;
  notify: (m: string) => void;
}) {
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);

  const handleLogoUpload = async (file: File | undefined) => {
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = (await res.json()) as { url?: string };
    if (res.ok && data.url) {
      setForm((prev) => ({
        ...prev,
        logoUrl: data.url!,
        assetVerificationNotes: { ...prev.assetVerificationNotes, logoVerified: true },
      }));
      notify("Logo uploaded — remember to Save Settings");
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        notify("Website settings updated live!");
        await onRefresh();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-3xl font-medium">Website, Contact &amp; SEO Settings</h2>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-sm bg-[#191919] px-6 py-2.5 text-xs font-medium uppercase tracking-wider text-[#FAF7F0] hover:bg-[#294338]"
        >
          <Check className="h-4 w-4 text-[#C5A059]" />
          {saving ? "Saving..." : "Save All Settings"}
        </button>
      </div>

      {/* Contact & WhatsApp */}
      <div className="grid grid-cols-1 gap-4 rounded-sm border border-[#C5A059]/30 bg-white p-6 sm:grid-cols-2">
        <h3 className="sm:col-span-2 font-serif text-xl">Brand &amp; Contact Information</h3>
        <div>
          <label className="mb-1 block text-xs font-medium">Brand Name</label>
          <input
            value={form.brandName}
            onChange={(e) => setForm({ ...form, brandName: e.target.value })}
            className="w-full rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">
            Official Logo URL (leave empty for monogram crest)
          </label>
          <div className="flex gap-2">
            <input
              value={form.logoUrl}
              onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
              className="flex-1 rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
            />
            <label className="inline-flex cursor-pointer items-center gap-1 rounded-sm bg-[#294338] px-3 py-2 text-[11px] text-white">
              <Upload className="h-3.5 w-3.5 text-[#C5A059]" />
              Upload
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleLogoUpload(e.target.files?.[0])}
              />
            </label>
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">
            WhatsApp Number (digits with country code)
          </label>
          <input
            value={form.whatsappNumber}
            onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
            className="w-full rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Phone Display</label>
          <input
            value={form.phoneDisplay}
            onChange={(e) => setForm({ ...form, phoneDisplay: e.target.value })}
            className="w-full rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Email Address</label>
          <input
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Business Hours</label>
          <input
            value={form.businessHours}
            onChange={(e) => setForm({ ...form, businessHours: e.target.value })}
            className="w-full rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-medium">Business Address</label>
          <input
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">
            Google Maps URL (shown only when confirmed)
          </label>
          <input
            value={form.googleMapsUrl}
            onChange={(e) => setForm({ ...form, googleMapsUrl: e.target.value })}
            placeholder="https://maps.google.com/..."
            className="w-full rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Announcement Bar Message</label>
          <input
            value={form.announcementText}
            onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
            className="w-full rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
          />
        </div>
      </div>

      {/* About & SEO */}
      <div className="grid grid-cols-1 gap-4 rounded-sm border border-[#C5A059]/30 bg-white p-6">
        <h3 className="font-serif text-xl">About Content &amp; SEO Metadata</h3>
        <input
          value={form.aboutHeading}
          onChange={(e) => setForm({ ...form, aboutHeading: e.target.value })}
          placeholder="About Heading"
          className="rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
        />
        <textarea
          rows={2}
          value={form.aboutStory}
          onChange={(e) => setForm({ ...form, aboutStory: e.target.value })}
          placeholder="Brand Story"
          className="rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
        />
        <textarea
          rows={2}
          value={form.aboutPhilosophy}
          onChange={(e) => setForm({ ...form, aboutPhilosophy: e.target.value })}
          placeholder="Product Philosophy"
          className="rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
        />
        <input
          value={form.seoTitle}
          onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
          placeholder="Default SEO Title"
          className="rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
        />
        <textarea
          rows={2}
          value={form.seoDescription}
          onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
          placeholder="Default SEO Description"
          className="rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
        />
      </div>

      {/* Verification Status */}
      <div className="rounded-sm border border-[#C5A059]/30 bg-white p-6 space-y-2.5 text-xs">
        <h3 className="font-serif text-xl mb-2">Production Asset Verification Checklist</h3>
        {(
          [
            ["logoVerified", "Official Maaras Props Logo uploaded"],
            ["photosVerified", "Original Maaras Props product photographs uploaded"],
            ["contactVerified", "Business address, Google Maps, phone & email confirmed"],
            ["instagramSynced", "Official @maaras_props Instagram media synced"],
            ["testimonialsVerified", "Genuine customer testimonials added"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="flex items-center gap-2.5">
            <input
              type="checkbox"
              checked={form.assetVerificationNotes[key]}
              onChange={(e) =>
                setForm({
                  ...form,
                  assetVerificationNotes: {
                    ...form.assetVerificationNotes,
                    [key]: e.target.checked,
                  },
                })
              }
            />
            {label}
          </label>
        ))}
      </div>
    </form>
  );
}
