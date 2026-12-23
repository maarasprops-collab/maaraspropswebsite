import { NextRequest, NextResponse } from "next/server";
import { query } from "@/db";
import { handleApiError, requireAdmin } from "@/lib/api-utils";
import { productSchema, slugify } from "@/lib/validation";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const isNum = /^\d+$/.test(id);
    const res = await query(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug,
              s.name AS subcategory_name, s.slug AS subcategory_slug
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       LEFT JOIN subcategories s ON s.id = p.subcategory_id
       WHERE ${isNum ? "p.id = $1" : "p.slug = $1"}
       LIMIT 1`,
      [isNum ? Number(id) : id]
    );
    if (!res.rows[0]) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    return NextResponse.json({ product: res.rows[0] });
  } catch (error) {
    return handleApiError(error, "Failed to load product");
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authErr = await requireAdmin();
  if (authErr) return authErr;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = productSchema.partial().parse(body);

    const existingRes = await query("SELECT * FROM products WHERE id = $1 LIMIT 1", [
      Number(id),
    ]);
    if (!existingRes.rows[0]) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    const existing = existingRes.rows[0] as Record<string, unknown>;

    const nextName = parsed.name ?? (existing.name as string);
    const nextSlug = parsed.slug ?? (existing.slug as string) ?? slugify(nextName);

    const res = await query(
      `UPDATE products SET
        name = $1,
        slug = $2,
        product_code = $3,
        category_id = $4,
        subcategory_id = $5,
        description = $6,
        material = $7,
        dimensions = $8,
        available_colors = $9::jsonb,
        occasions = $10::jsonb,
        images = $11::jsonb,
        is_bestseller = $12,
        is_new_arrival = $13,
        is_featured = $14,
        is_active = $15,
        sort_order = $16,
        meta_title = $17,
        meta_description = $18,
        updated_at = NOW()
      WHERE id = $19
      RETURNING *`,
      [
        nextName,
        nextSlug,
        parsed.product_code ?? existing.product_code,
        parsed.category_id !== undefined ? parsed.category_id : existing.category_id,
        parsed.subcategory_id !== undefined ? parsed.subcategory_id : existing.subcategory_id,
        parsed.description !== undefined ? parsed.description : existing.description,
        parsed.material !== undefined ? parsed.material : existing.material,
        parsed.dimensions !== undefined ? parsed.dimensions : existing.dimensions,
        JSON.stringify(parsed.available_colors ?? existing.available_colors ?? []),
        JSON.stringify(parsed.occasions ?? existing.occasions ?? []),
        JSON.stringify(parsed.images ?? existing.images ?? []),
        parsed.is_bestseller ?? existing.is_bestseller,
        parsed.is_new_arrival ?? existing.is_new_arrival,
        parsed.is_featured ?? existing.is_featured,
        parsed.is_active ?? existing.is_active,
        parsed.sort_order ?? existing.sort_order,
        parsed.meta_title !== undefined ? parsed.meta_title : existing.meta_title,
        parsed.meta_description !== undefined
          ? parsed.meta_description
          : existing.meta_description,
        Number(id),
      ]
    );

    return NextResponse.json({ product: res.rows[0] });
  } catch (error) {
    return handleApiError(error, "Failed to update product");
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authErr = await requireAdmin();
  if (authErr) return authErr;

  try {
    const { id } = await context.params;
    await query("DELETE FROM products WHERE id = $1", [Number(id)]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error, "Failed to delete product");
  }
}
