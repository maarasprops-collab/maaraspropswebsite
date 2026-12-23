import { NextRequest, NextResponse } from "next/server";
import { query } from "@/db";
import { handleApiError, requireAdmin } from "@/lib/api-utils";
import { bannerSchema } from "@/lib/validation";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authErr = await requireAdmin();
  if (authErr) return authErr;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = bannerSchema.partial().parse(body);
    const existingRes = await query("SELECT * FROM banners WHERE id = $1 LIMIT 1", [Number(id)]);
    if (!existingRes.rows[0]) {
      return NextResponse.json({ error: "Banner not found" }, { status: 404 });
    }
    const ex = existingRes.rows[0] as Record<string, unknown>;
    const res = await query(
      `UPDATE banners SET
        type = $1, title = $2, subtitle = $3, cta_text = $4, cta_link = $5,
        secondary_cta_text = $6, secondary_cta_link = $7, image_url = $8,
        display_order = $9, is_active = $10
       WHERE id = $11 RETURNING *`,
      [
        parsed.type ?? ex.type,
        parsed.title ?? ex.title,
        parsed.subtitle !== undefined ? parsed.subtitle : ex.subtitle,
        parsed.cta_text !== undefined ? parsed.cta_text : ex.cta_text,
        parsed.cta_link !== undefined ? parsed.cta_link : ex.cta_link,
        parsed.secondary_cta_text !== undefined ? parsed.secondary_cta_text : ex.secondary_cta_text,
        parsed.secondary_cta_link !== undefined ? parsed.secondary_cta_link : ex.secondary_cta_link,
        parsed.image_url ?? ex.image_url,
        parsed.display_order ?? ex.display_order,
        parsed.is_active ?? ex.is_active,
        Number(id),
      ]
    );
    return NextResponse.json({ banner: res.rows[0] });
  } catch (error) {
    return handleApiError(error, "Failed to update banner");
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
    await query("DELETE FROM banners WHERE id = $1", [Number(id)]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error, "Failed to delete banner");
  }
}
