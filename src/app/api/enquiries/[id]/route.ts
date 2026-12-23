import { NextRequest, NextResponse } from "next/server";
import { query } from "@/db";
import { handleApiError, requireAdmin } from "@/lib/api-utils";
import { z } from "zod";

const statusSchema = z.object({
  status: z.enum(["new", "contacted", "quoted", "closed"]),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const authErr = await requireAdmin();
  if (authErr) return authErr;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const { status } = statusSchema.parse(body);
    const res = await query(
      "UPDATE enquiries SET status = $1 WHERE id = $2 RETURNING *",
      [status, Number(id)]
    );
    if (!res.rows[0]) {
      return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
    }
    return NextResponse.json({ enquiry: res.rows[0] });
  } catch (error) {
    return handleApiError(error, "Failed to update enquiry");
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
    await query("DELETE FROM enquiries WHERE id = $1", [Number(id)]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error, "Failed to delete enquiry");
  }
}
