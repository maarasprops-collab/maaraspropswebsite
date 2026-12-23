import { NextRequest, NextResponse } from "next/server";
import { query } from "@/db";
import { getBanners } from "@/db/queries";
import { handleApiError, requireAdmin } from "@/lib/api-utils";
import { bannerSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  try {
    const includeInactive = req.nextUrl.searchParams.get("includeInactive") === "true";
    if (includeInactive) {
      const authErr = await requireAdmin();
      if (authErr) return authErr;
    }
    const banners = await getBanners(includeInactive);
    return NextResponse.json({ banners });
  } catch (error) {
    return handleApiError(error, "Failed to fetch banners");
  }
}

export async function POST(req: NextRequest) {
  const authErr = await requireAdmin();
  if (authErr) return authErr;

  try {
    const body = await req.json();
    const parsed = bannerSchema.parse(body);
    const res = await query(
      `INSERT INTO banners (type, title, subtitle, cta_text, cta_link, secondary_cta_text, secondary_cta_link, image_url, display_order, is_active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
      [
        parsed.type,
        parsed.title,
        parsed.subtitle ?? null,
        parsed.cta_text ?? null,
        parsed.cta_link ?? null,
        parsed.secondary_cta_text ?? null,
        parsed.secondary_cta_link ?? null,
        parsed.image_url,
        parsed.display_order,
        parsed.is_active,
      ]
    );
    return NextResponse.json({ banner: res.rows[0] }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Failed to create banner");
  }
}
