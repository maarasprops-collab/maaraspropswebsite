import { NextRequest, NextResponse } from "next/server";
import { query } from "@/db";
import { getTestimonials } from "@/db/queries";
import { handleApiError, requireAdmin } from "@/lib/api-utils";
import { testimonialSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  try {
    const includeAll = req.nextUrl.searchParams.get("all") === "true";
    if (includeAll) {
      const authErr = await requireAdmin();
      if (authErr) return authErr;
    }
    const testimonials = await getTestimonials(!includeAll);
    return NextResponse.json({ testimonials });
  } catch (error) {
    return handleApiError(error, "Failed to fetch testimonials");
  }
}

export async function POST(req: NextRequest) {
  const authErr = await requireAdmin();
  if (authErr) return authErr;

  try {
    const body = await req.json();
    const parsed = testimonialSchema.parse(body);
    const res = await query(
      `INSERT INTO testimonials (customer_name, event_type, review_text, rating, avatar_url, is_verified, is_active)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [
        parsed.customer_name,
        parsed.event_type ?? null,
        parsed.review_text,
        parsed.rating,
        parsed.avatar_url ?? null,
        parsed.is_verified,
        parsed.is_active,
      ]
    );
    return NextResponse.json({ testimonial: res.rows[0] }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Failed to create testimonial");
  }
}
