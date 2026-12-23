import { NextRequest, NextResponse } from "next/server";
import { query } from "@/db";
import { handleApiError, requireAdmin } from "@/lib/api-utils";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authErr = await requireAdmin();
  if (authErr) return authErr;
  try {
    const { id } = await context.params;
    const body = (await req.json()) as { is_verified?: boolean; is_active?: boolean };
    const res = await query(
      `UPDATE testimonials SET
        is_verified = COALESCE($1, is_verified),
        is_active = COALESCE($2, is_active)
       WHERE id = $3 RETURNING *`,
      [body.is_verified ?? null, body.is_active ?? null, Number(id)]
    );
    return NextResponse.json({ testimonial: res.rows[0] });
  } catch (error) {
    return handleApiError(error, "Failed to update testimonial");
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
    await query("DELETE FROM testimonials WHERE id = $1", [Number(id)]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error, "Failed to delete testimonial");
  }
}
