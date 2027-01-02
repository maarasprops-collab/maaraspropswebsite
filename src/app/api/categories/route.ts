import { NextRequest, NextResponse } from "next/server";
import { query } from "@/db";
import { getCategories } from "@/db/queries";
import { handleApiError, requireAdmin } from "@/lib/api-utils";
import { categorySchema, slugify } from "@/lib/validation";

export async function GET(req: NextRequest) {
  try {
    const includeInactive = req.nextUrl.searchParams.get("includeInactive") === "true";
    if (includeInactive) {
      const authErr = await requireAdmin();
      if (authErr) return authErr;
    }
    const categories = await getCategories(includeInactive);
    return NextResponse.json({ categories });
  } catch (error) {
    return handleApiError(error, "Failed to fetch categories");
  }
}

export async function POST(req: NextRequest) {
  const authErr = await requireAdmin();
  if (authErr) return authErr;

  try {
    const body = await req.json();
    const parsed = categorySchema.parse(body);
    const slug = parsed.slug || slugify(parsed.name);

    const catRes = await query<{ id: number }>(
      `INSERT INTO categories (name, slug, description, image_url, display_order, is_active)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        parsed.name,
        slug,
        parsed.description ?? null,
        parsed.image_url ?? "/images/placeholders/cat-metal-props.webp",
        parsed.display_order,
        parsed.is_active,
      ]
    );
    const categoryId = catRes.rows[0].id;

    if (parsed.subcategories?.length) {
      for (let i = 0; i < parsed.subcategories.length; i++) {
        const sub = parsed.subcategories[i];
        await query(
          `INSERT INTO subcategories (category_id, name, slug, display_order)
           VALUES ($1, $2, $3, $4)`,
          [categoryId, sub.name, sub.slug || slugify(`${slug}-${sub.name}`), sub.display_order ?? i + 1]
        );
      }
    }

    return NextResponse.json({ category: catRes.rows[0] }, { status: 201 });
  } catch (error) {
    return handleApiError(error, "Failed to create category");
  }
}
