import { NextRequest, NextResponse } from "next/server";
import { query } from "@/db";
import { handleApiError, requireAdmin } from "@/lib/api-utils";
import { categorySchema, slugify } from "@/lib/validation";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authErr = await requireAdmin();
  if (authErr) return authErr;

  try {
    const { id } = await context.params;
    const catId = Number(id);
    const body = await req.json();
    const parsed = categorySchema.partial().parse(body);

    const existingRes = await query("SELECT * FROM categories WHERE id = $1 LIMIT 1", [catId]);
    if (!existingRes.rows[0]) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }
    const existing = existingRes.rows[0] as Record<string, unknown>;

    const nextName = parsed.name ?? (existing.name as string);
    const nextSlug = parsed.slug ?? (existing.slug as string);

    const res = await query(
      `UPDATE categories SET
        name = $1,
        slug = $2,
        description = $3,
        image_url = $4,
        display_order = $5,
        is_active = $6
       WHERE id = $7
       RETURNING *`,
      [
        nextName,
        nextSlug,
        parsed.description !== undefined ? parsed.description : existing.description,
        parsed.image_url !== undefined ? parsed.image_url : existing.image_url,
        parsed.display_order ?? existing.display_order,
        parsed.is_active ?? existing.is_active,
        catId,
      ]
    );

    if (parsed.subcategories) {
      await query("DELETE FROM subcategories WHERE category_id = $1", [catId]);
      for (let i = 0; i < parsed.subcategories.length; i++) {
        const sub = parsed.subcategories[i];
        await query(
          `INSERT INTO subcategories (category_id, name, slug, display_order)
           VALUES ($1, $2, $3, $4)`,
          [catId, sub.name, sub.slug || slugify(`${nextSlug}-${sub.name}`), sub.display_order ?? i + 1]
        );
      }
    }

    return NextResponse.json({ category: res.rows[0] });
  } catch (error) {
    return handleApiError(error, "Failed to update category");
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
    await query("DELETE FROM categories WHERE id = $1", [Number(id)]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error, "Failed to delete category");
  }
}
