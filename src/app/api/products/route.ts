import { NextRequest, NextResponse } from "next/server";
import { query } from "@/db";
import { getProducts } from "@/db/queries";
import { handleApiError, requireAdmin } from "@/lib/api-utils";
import { productSchema, slugify } from "@/lib/validation";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const includeInactive = sp.get("includeInactive") === "true";
    if (includeInactive) {
      const authErr = await requireAdmin();
      if (authErr) return authErr;
    }

    const result = await getProducts({
      category: sp.get("category") || undefined,
      subcategory: sp.get("subcategory") || undefined,
      occasion: sp.get("occasion") || undefined,
      search: sp.get("search") || undefined,
      bestseller: sp.get("bestseller") === "true",
      newArrival: sp.get("newArrival") === "true",
      sort: (sp.get("sort") as "featured" | "newest" | "name-asc" | "name-desc") || "featured",
      page: Number(sp.get("page") || 1),
      limit: Number(sp.get("limit") || 48),
      includeInactive,
    });

    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error, "Failed to fetch products");
  }
}

export async function POST(req: NextRequest) {
  const authErr = await requireAdmin();
  if (authErr) return authErr;

  try {
    const body = await req.json();
    const parsed = productSchema.parse(body);
    const slug = parsed.slug || `${slugify(parsed.name)}-${Date.now().toString(36).slice(-4)}`;

    const res = await query(
      `INSERT INTO products (
        name, slug, product_code, category_id, subcategory_id, description,
        material, dimensions, available_colors, occasions, images,
        is_bestseller, is_new_arrival, is_featured, is_active, sort_order,
        meta_title, meta_description
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10::jsonb,$11::jsonb,$12,$13,$14,$15,$16,$17,$18)
      RETURNING *`,
      [
        parsed.name,
        slug,
        parsed.product_code,
        parsed.category_id ?? null,
        parsed.subcategory_id ?? null,
        parsed.description ?? null,
        parsed.material ?? null,
        parsed.dimensions ?? null,
        JSON.stringify(parsed.available_colors),
        JSON.stringify(parsed.occasions),
        JSON.stringify(parsed.images),
        parsed.is_bestseller,
        parsed.is_new_arrival,
        parsed.is_featured,
        parsed.is_active,
        parsed.sort_order,
        parsed.meta_title ?? `${parsed.name} | MAARAS PROPS`,
        parsed.meta_description ?? parsed.description ?? null,
      ]
    );

    return NextResponse.json({ product: res.rows[0] }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Failed to create product");
  }
}
