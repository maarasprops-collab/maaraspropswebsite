import { NextRequest, NextResponse } from "next/server";
import { query } from "@/db";
import { getInstagramPosts } from "@/db/queries";
import { handleApiError, requireAdmin } from "@/lib/api-utils";
import { instagramSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  try {
    const includeInactive = req.nextUrl.searchParams.get("includeInactive") === "true";
    if (includeInactive) {
      const authErr = await requireAdmin();
      if (authErr) return authErr;
    }
    const posts = await getInstagramPosts(includeInactive);
    return NextResponse.json({ posts });
  } catch (error) {
    return handleApiError(error, "Failed to fetch Instagram posts");
  }
}

export async function POST(req: NextRequest) {
  const authErr = await requireAdmin();
  if (authErr) return authErr;

  try {
    const body = await req.json();
    const parsed = instagramSchema.parse(body);
    const res = await query(
      `INSERT INTO instagram_posts (caption, media_url, post_url, media_type, display_order, is_active)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [
        parsed.caption ?? null,
        parsed.media_url,
        parsed.post_url,
        parsed.media_type,
        parsed.display_order,
        parsed.is_active,
      ]
    );
    return NextResponse.json({ post: res.rows[0] }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Failed to add Instagram post");
  }
}
