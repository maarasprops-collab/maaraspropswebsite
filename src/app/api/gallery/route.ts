import { NextRequest, NextResponse } from "next/server";
import { query } from "@/db";
import { getGalleryItems } from "@/db/queries";
import { handleApiError, requireAdmin } from "@/lib/api-utils";
import { gallerySchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  try {
    const includeInactive = req.nextUrl.searchParams.get("includeInactive") === "true";
    if (includeInactive) {
      const authErr = await requireAdmin();
      if (authErr) return authErr;
    }
    const items = await getGalleryItems(includeInactive);
    return NextResponse.json({ items });
  } catch (error) {
    return handleApiError(error, "Failed to fetch gallery items");
  }
}

export async function POST(req: NextRequest) {
  const authErr = await requireAdmin();
  if (authErr) return authErr;

  try {
    const body = await req.json();
    const parsed = gallerySchema.parse(body);
    const res = await query(
      `INSERT INTO gallery_items (title, category, image_url, product_id, caption, display_order, is_active)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [
        parsed.title,
        parsed.category,
        parsed.image_url,
        parsed.product_id ?? null,
        parsed.caption ?? null,
        parsed.display_order,
        parsed.is_active,
      ]
    );
    return NextResponse.json({ item: res.rows[0] }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Failed to create gallery item");
  }
}
