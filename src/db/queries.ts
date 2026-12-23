import { query } from "./index";
import { DEFAULT_SITE_SETTINGS } from "./default-settings";
import type {
  Banner,
  Category,
  Enquiry,
  GalleryItem,
  InstagramPost,
  Product,
  SiteSettings,
  Subcategory,
  Testimonial,
} from "@/types";

export async function getSiteSettings(): Promise<SiteSettings> {
  const res = await query<{ value: SiteSettings }>(
    "SELECT value FROM site_settings WHERE key = 'site' LIMIT 1"
  );
  if (!res.rows[0]?.value) {
    return DEFAULT_SITE_SETTINGS;
  }
  return {
    ...DEFAULT_SITE_SETTINGS,
    ...res.rows[0].value,
    assetVerificationNotes: {
      ...DEFAULT_SITE_SETTINGS.assetVerificationNotes,
      ...(res.rows[0].value.assetVerificationNotes ?? {}),
    },
  };
}

export async function updateSiteSettings(partial: Partial<SiteSettings>): Promise<SiteSettings> {
  const current = await getSiteSettings();
  const next: SiteSettings = {
    ...current,
    ...partial,
    assetVerificationNotes: {
      ...current.assetVerificationNotes,
      ...(partial.assetVerificationNotes ?? {}),
    },
  };
  await query(
    `INSERT INTO site_settings (key, value, updated_at)
     VALUES ('site', $1::jsonb, NOW())
     ON CONFLICT (key) DO UPDATE SET value = $1::jsonb, updated_at = NOW()`,
    [JSON.stringify(next)]
  );
  return next;
}

export async function getCategories(includeInactive = false): Promise<Category[]> {
  const whereClause = includeInactive ? "" : "WHERE c.is_active = true";
  const catRes = await query<Category & { product_count: string }>(
    `SELECT c.*,
            (SELECT COUNT(*)::text FROM products p WHERE p.category_id = c.id AND p.is_active = true) AS product_count
     FROM categories c
     ${whereClause}
     ORDER BY c.display_order ASC, c.id ASC`
  );
  const subRes = await query<Subcategory>(
    "SELECT * FROM subcategories ORDER BY display_order ASC, id ASC"
  );

  const subsByCat = new Map<number, Subcategory[]>();
  for (const sub of subRes.rows) {
    const list = subsByCat.get(sub.category_id) ?? [];
    list.push(sub);
    subsByCat.set(sub.category_id, list);
  }

  return catRes.rows.map((c) => ({
    ...c,
    product_count: Number(c.product_count ?? 0),
    subcategories: subsByCat.get(c.id) ?? [],
  }));
}

export interface ProductFilterOptions {
  category?: string;
  subcategory?: string;
  occasion?: string;
  search?: string;
  bestseller?: boolean;
  newArrival?: boolean;
  sort?: "featured" | "newest" | "name-asc" | "name-desc";
  page?: number;
  limit?: number;
  includeInactive?: boolean;
}

export async function getProducts(options: ProductFilterOptions = {}): Promise<{
  products: Product[];
  total: number;
}> {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (!options.includeInactive) {
    conditions.push("p.is_active = true");
  }
  if (options.category) {
    params.push(options.category);
    conditions.push(`c.slug = $${params.length}`);
  }
  if (options.subcategory) {
    params.push(options.subcategory);
    conditions.push(`s.slug = $${params.length}`);
  }
  if (options.occasion) {
    params.push(JSON.stringify([options.occasion]));
    conditions.push(`p.occasions @> $${params.length}::jsonb`);
  }
  if (options.bestseller) {
    conditions.push("p.is_bestseller = true");
  }
  if (options.newArrival) {
    conditions.push("p.is_new_arrival = true");
  }
  if (options.search && options.search.trim()) {
    params.push(`%${options.search.trim()}%`);
    const idx = params.length;
    conditions.push(
      `(p.name ILIKE $${idx} OR p.product_code ILIKE $${idx} OR COALESCE(p.description, '') ILIKE $${idx} OR COALESCE(c.name, '') ILIKE $${idx})`
    );
  }

  const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  let orderSql = "ORDER BY p.is_featured DESC, p.sort_order ASC, p.created_at DESC";
  if (options.sort === "newest") {
    orderSql = "ORDER BY p.is_new_arrival DESC, p.created_at DESC, p.id DESC";
  } else if (options.sort === "name-asc") {
    orderSql = "ORDER BY p.name ASC";
  } else if (options.sort === "name-desc") {
    orderSql = "ORDER BY p.name DESC";
  }

  const countRes = await query<{ count: string }>(
    `SELECT COUNT(*)::text AS count
     FROM products p
     LEFT JOIN categories c ON c.id = p.category_id
     LEFT JOIN subcategories s ON s.id = p.subcategory_id
     ${whereSql}`,
    params
  );
  const total = Number(countRes.rows[0]?.count ?? 0);

  const limit = options.limit ?? 50;
  const page = Math.max(1, options.page ?? 1);
  const offset = (page - 1) * limit;

  const listParams = [...params, limit, offset];
  const res = await query<Product>(
    `SELECT p.*,
            c.name AS category_name,
            c.slug AS category_slug,
            s.name AS subcategory_name,
            s.slug AS subcategory_slug
     FROM products p
     LEFT JOIN categories c ON c.id = p.category_id
     LEFT JOIN subcategories s ON s.id = p.subcategory_id
     ${whereSql}
     ${orderSql}
     LIMIT $${listParams.length - 1} OFFSET $${listParams.length}`,
    listParams
  );

  return { products: res.rows, total };
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const res = await query<Product>(
    `SELECT p.*,
            c.name AS category_name,
            c.slug AS category_slug,
            s.name AS subcategory_name,
            s.slug AS subcategory_slug
     FROM products p
     LEFT JOIN categories c ON c.id = p.category_id
     LEFT JOIN subcategories s ON s.id = p.subcategory_id
     WHERE p.slug = $1 AND p.is_active = true
     LIMIT 1`,
    [slug]
  );
  return res.rows[0] ?? null;
}

export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  const res = await query<Product>(
    `SELECT p.*,
            c.name AS category_name,
            c.slug AS category_slug,
            s.name AS subcategory_name,
            s.slug AS subcategory_slug
     FROM products p
     LEFT JOIN categories c ON c.id = p.category_id
     LEFT JOIN subcategories s ON s.id = p.subcategory_id
     WHERE p.is_active = true AND p.id != $1
     ORDER BY (CASE WHEN p.category_id = $2 THEN 0 ELSE 1 END), p.is_bestseller DESC, p.sort_order ASC
     LIMIT $3`,
    [product.id, product.category_id, limit]
  );
  return res.rows;
}

export async function getBanners(includeInactive = false): Promise<Banner[]> {
  const whereClause = includeInactive ? "" : "WHERE is_active = true";
  const res = await query<Banner>(
    `SELECT * FROM banners ${whereClause} ORDER BY type ASC, display_order ASC, id ASC`
  );
  return res.rows;
}

export async function getGalleryItems(includeInactive = false): Promise<GalleryItem[]> {
  const whereClause = includeInactive ? "" : "WHERE g.is_active = true";
  const res = await query<GalleryItem>(
    `SELECT g.*, p.slug AS product_slug, p.name AS product_name, p.product_code AS product_code
     FROM gallery_items g
     LEFT JOIN products p ON p.id = g.product_id
     ${whereClause}
     ORDER BY g.display_order ASC, g.id DESC`
  );
  return res.rows;
}

export async function getInstagramPosts(includeInactive = false): Promise<InstagramPost[]> {
  const whereClause = includeInactive ? "" : "WHERE is_active = true";
  const res = await query<InstagramPost>(
    `SELECT * FROM instagram_posts ${whereClause} ORDER BY display_order ASC, id DESC`
  );
  return res.rows;
}

export async function getTestimonials(onlyVerifiedAndActive = true): Promise<Testimonial[]> {
  const whereClause = onlyVerifiedAndActive
    ? "WHERE is_verified = true AND is_active = true"
    : "";
  const res = await query<Testimonial>(
    `SELECT * FROM testimonials ${whereClause} ORDER BY id DESC`
  );
  return res.rows;
}

export async function getEnquiries(): Promise<Enquiry[]> {
  const res = await query<Enquiry>(
    "SELECT * FROM enquiries ORDER BY created_at DESC, id DESC"
  );
  return res.rows;
}
