"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Edit2, Plus, Trash2, Upload, X } from "lucide-react";
import type { Category, Product } from "@/types";

interface AdminProductsTabProps {
  products: Product[];
  categories: Category[];
  onRefresh: () => Promise<void>;
  notify: (msg: string) => void;
}

const EMPTY_FORM = {
  id: 0,
  name: "",
  slug: "",
  product_code: "",
  category_id: "" as string | number,
  subcategory_id: "" as string | number,
  description: "",
  material: "",
  dimensions: "",
  available_colors: "",
  occasions: "",
  images: [] as string[],
  is_bestseller: false,
  is_new_arrival: true,
  is_featured: false,
  is_active: true,
  sort_order: 0,
  meta_title: "",
  meta_description: "",
};

export function AdminProductsTab({
  products,
  categories,
  onRefresh,
  notify,
}: AdminProductsTabProps) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  const startNew = () => {
    setForm({
      ...EMPTY_FORM,
      category_id: categories[0]?.id || "",
      images: ["/images/placeholders/cat-metal-props.webp"],
    });
    setEditing(true);
  };

  const startEdit = (p: Product) => {
    setForm({
      id: p.id,
      name: p.name,
      slug: p.slug,
      product_code: p.product_code,
      category_id: p.category_id ?? "",
      subcategory_id: p.subcategory_id ?? "",
      description: p.description ?? "",
      material: p.material ?? "",
      dimensions: p.dimensions ?? "",
      available_colors: (p.available_colors ?? []).join(", "),
      occasions: (p.occasions ?? []).join(", "),
      images: p.images ?? [],
      is_bestseller: p.is_bestseller,
      is_new_arrival: p.is_new_arrival,
      is_featured: p.is_featured,
      is_active: p.is_active,
      sort_order: p.sort_order ?? 0,
      meta_title: p.meta_title ?? "",
      meta_description: p.meta_description ?? "",
    });
    setEditing(true);
  };

  const handleUploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = (await res.json()) as { url?: string; error?: string };
        if (!res.ok || !data.url) {
          notify(data.error || "Upload failed");
        } else {
          uploadedUrls.push(data.url);
        }
      }
      if (uploadedUrls.length > 0) {
        setForm((prev) => ({ ...prev, images: [...prev.images, ...uploadedUrls] }));
        notify(`Uploaded ${uploadedUrls.length} image(s)`);
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        slug: form.slug || undefined,
        product_code: form.product_code,
        category_id: form.category_id ? Number(form.category_id) : null,
        subcategory_id: form.subcategory_id ? Number(form.subcategory_id) : null,
        description: form.description || null,
        material: form.material || null,
        dimensions: form.dimensions || null,
        available_colors: form.available_colors
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        occasions: form.occasions
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        images:
          form.images.length > 0
            ? form.images
            : ["/images/placeholders/cat-metal-props.webp"],
        is_bestseller: form.is_bestseller,
        is_new_arrival: form.is_new_arrival,
        is_featured: form.is_featured,
        is_active: form.is_active,
        sort_order: Number(form.sort_order) || 0,
        meta_title: form.meta_title || null,
        meta_description: form.meta_description || null,
      };

      const url = form.id ? `/api/products/${form.id}` : "/api/products";
      const method = form.id ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        notify(data.error || "Failed to save product");
      } else {
        notify(form.id ? "Product updated" : "Product created");
        setEditing(false);
        await onRefresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return;
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      notify("Product deleted");
      await onRefresh();
    }
  };

  const selectedCat = categories.find((c) => c.id === Number(form.category_id));
  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.product_code.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-medium text-[#191919]">Products</h2>
          <p className="text-xs text-[#6B6257]">
            Manage catalogue items, product codes, specifications, and featured flags.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by name or code..."
            className="rounded-sm border border-[#C5A059]/35 bg-white px-3.5 py-2 text-xs outline-none focus:border-[#C5A059]"
          />
          <button
            type="button"
            onClick={startNew}
            className="inline-flex items-center gap-1.5 rounded-sm bg-[#191919] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF7F0] hover:bg-[#294338]"
          >
            <Plus className="h-4 w-4 text-[#C5A059]" /> Add Product
          </button>
        </div>
      </div>

      {/* Add / Edit Form */}
      {editing && (
        <form
          onSubmit={handleSave}
          className="rounded-sm border border-[#C5A059]/40 bg-white p-6 shadow-lg space-y-5"
        >
          <div className="flex items-center justify-between border-b border-[#C5A059]/20 pb-3">
            <h3 className="font-serif text-2xl text-[#191919]">
              {form.id ? "Edit Product" : "New Product"}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="text-xs text-[#6B6257] hover:text-[#191919]"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium">Product Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-sm border border-[#C5A059]/35 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Product Code *</label>
              <input
                required
                value={form.product_code}
                onChange={(e) => setForm({ ...form, product_code: e.target.value })}
                placeholder="MP-MET-120"
                className="w-full rounded-sm border border-[#C5A059]/35 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium">Category</label>
              <select
                value={form.category_id}
                onChange={(e) =>
                  setForm({ ...form, category_id: e.target.value, subcategory_id: "" })
                }
                className="w-full rounded-sm border border-[#C5A059]/35 px-3 py-2 text-sm bg-white"
              >
                <option value="">Select Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Subcategory</label>
              <select
                value={form.subcategory_id}
                onChange={(e) => setForm({ ...form, subcategory_id: e.target.value })}
                className="w-full rounded-sm border border-[#C5A059]/35 px-3 py-2 text-sm bg-white"
              >
                <option value="">Select Subcategory</option>
                {selectedCat?.subcategories?.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Sort Order</label>
              <input
                type="number"
                value={form.sort_order}
                onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })}
                className="w-full rounded-sm border border-[#C5A059]/35 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-sm border border-[#C5A059]/35 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Material</label>
              <input
                value={form.material}
                onChange={(e) => setForm({ ...form, material: e.target.value })}
                placeholder="e.g. Brushed mild steel / Fiberglass"
                className="w-full rounded-sm border border-[#C5A059]/35 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Dimensions</label>
              <input
                value={form.dimensions}
                onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
                placeholder="e.g. 8 ft H × 6 ft W"
                className="w-full rounded-sm border border-[#C5A059]/35 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">
                Available Colours (comma-separated)
              </label>
              <input
                value={form.available_colors}
                onChange={(e) => setForm({ ...form, available_colors: e.target.value })}
                placeholder="Royal Gold, Ivory, Champagne"
                className="w-full rounded-sm border border-[#C5A059]/35 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">
                Occasions (comma-separated)
              </label>
              <input
                value={form.occasions}
                onChange={(e) => setForm({ ...form, occasions: e.target.value })}
                placeholder="Weddings, Receptions, Engagements"
                className="w-full rounded-sm border border-[#C5A059]/35 px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Images Manager */}
          <div className="space-y-3 rounded-sm border border-[#C5A059]/25 bg-[#FAF7F0] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider">
                Product Images
              </span>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-[#294338] px-3.5 py-2 text-[11px] font-medium uppercase tracking-wider text-[#FAF7F0]">
                <Upload className="h-3.5 w-3.5 text-[#C5A059]" />
                {uploading ? "Uploading..." : "Upload Images"}
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleUploadFiles(e.target.files)}
                />
              </label>
            </div>

            <div className="flex gap-2">
              <input
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="Or paste image URL..."
                className="flex-1 rounded-sm border border-[#C5A059]/35 bg-white px-3 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newImageUrl.trim()) return;
                  setForm((p) => ({ ...p, images: [...p.images, newImageUrl.trim()] }));
                  setNewImageUrl("");
                }}
                className="rounded-sm border border-[#191919] px-3 py-1.5 text-xs font-medium"
              >
                Add URL
              </button>
            </div>

            <div className="flex flex-wrap gap-3">
              {form.images.map((img, i) => (
                <div
                  key={img + i}
                  className="relative h-20 w-20 overflow-hidden rounded-sm border border-[#C5A059]/35 bg-white"
                >
                  <Image src={img} alt="" fill className="object-cover" />
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        images: p.images.filter((_, idx) => idx !== i),
                      }))
                    }
                    className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/75 text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap gap-6 text-xs">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.is_bestseller}
                onChange={(e) => setForm({ ...form, is_bestseller: e.target.checked })}
              />
              Verified Bestseller
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.is_new_arrival}
                onChange={(e) => setForm({ ...form, is_new_arrival: e.target.checked })}
              />
              New Arrival
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
              />
              Featured
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              />
              Visible on Storefront
            </label>
          </div>

          {/* SEO */}
          <div className="grid grid-cols-1 gap-4 border-t border-[#C5A059]/20 pt-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">SEO Meta Title</label>
              <input
                value={form.meta_title}
                onChange={(e) => setForm({ ...form, meta_title: e.target.value })}
                className="w-full rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">SEO Meta Description</label>
              <input
                value={form.meta_description}
                onChange={(e) => setForm({ ...form, meta_description: e.target.value })}
                className="w-full rounded-sm border border-[#C5A059]/35 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-sm border border-[#191919]/25 px-5 py-2.5 text-xs uppercase tracking-wider"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-sm bg-[#191919] px-6 py-2.5 text-xs font-medium uppercase tracking-wider text-[#FAF7F0] hover:bg-[#294338]"
            >
              {saving ? "Saving..." : "Save Product"}
            </button>
          </div>
        </form>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-sm border border-[#C5A059]/25 bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#C5A059]/20 bg-[#F3EDE0] uppercase tracking-wider text-[#5C5349]">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Flags</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#C5A059]/15">
            {filteredProducts.map((p) => (
              <tr key={p.id} className="hover:bg-[#FAF7F0]/60">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-sm bg-[#F3EDE0]">
                      <Image
                        src={p.images?.[0] || "/images/placeholders/cat-metal-props.webp"}
                        alt={p.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <p className="font-medium text-[#191919]">{p.name}</p>
                      <p className="text-[11px] text-[#7A6B55]">
                        {p.is_active ? "Published" : "Hidden"}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 font-mono text-[11px]">{p.product_code}</td>
                <td className="px-4 py-3">{p.category_name || "—"}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    {p.is_bestseller && (
                      <span className="rounded-sm bg-[#191919] px-2 py-0.5 text-[10px] text-[#C5A059]">
                        Bestseller
                      </span>
                    )}
                    {p.is_new_arrival && (
                      <span className="rounded-sm bg-[#294338] px-2 py-0.5 text-[10px] text-white">
                        New
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(p)}
                      className="rounded-sm border border-[#C5A059]/35 p-1.5 text-[#191919] hover:bg-[#FAF7F0]"
                      aria-label={`Edit ${p.name}`}
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id, p.name)}
                      className="rounded-sm border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                      aria-label={`Delete ${p.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
