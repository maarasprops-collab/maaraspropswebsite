import { z } from "zod";

export const productSchema = z.object({
  name: z.string().trim().min(2, "Product name is required"),
  slug: z
    .string()
    .trim()
    .min(2)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only")
    .optional(),
  product_code: z.string().trim().min(2, "Product code is required"),
  category_id: z.number().int().positive().nullable().optional(),
  subcategory_id: z.number().int().positive().nullable().optional(),
  description: z.string().trim().nullable().optional(),
  material: z.string().trim().nullable().optional(),
  dimensions: z.string().trim().nullable().optional(),
  available_colors: z.array(z.string().trim().min(1)).default([]),
  occasions: z.array(z.string().trim().min(1)).default([]),
  images: z.array(z.string().trim().min(1)).min(1, "At least one image is required"),
  is_bestseller: z.boolean().default(false),
  is_new_arrival: z.boolean().default(false),
  is_featured: z.boolean().default(false),
  is_active: z.boolean().default(true),
  sort_order: z.number().int().default(0),
  meta_title: z.string().trim().nullable().optional(),
  meta_description: z.string().trim().nullable().optional(),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required"),
  slug: z.string().trim().min(2).optional(),
  description: z.string().trim().nullable().optional(),
  image_url: z.string().trim().nullable().optional(),
  display_order: z.number().int().default(0),
  is_active: z.boolean().default(true),
  subcategories: z
    .array(
      z.object({
        id: z.number().int().positive().optional(),
        name: z.string().trim().min(1),
        slug: z.string().trim().optional(),
        display_order: z.number().int().default(0),
      })
    )
    .optional(),
});

export const enquirySchema = z.object({
  enquiry_type: z.enum(["bag", "product", "contact", "catalogue"]).default("contact"),
  customer_name: z.string().trim().min(2, "Please enter your name"),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid contact number")
    .max(24, "Contact number is too long"),
  email: z.string().trim().email("Invalid email address").or(z.literal("")).nullable().optional(),
  event_date: z.string().trim().nullable().optional(),
  city: z.string().trim().nullable().optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        name: z.string(),
        productCode: z.string(),
        slug: z.string(),
        image: z.string(),
        categoryName: z.string().optional(),
        quantity: z.number().int().min(1).max(999),
        selectedColor: z.string().optional(),
      })
    )
    .default([]),
});

export const bannerSchema = z.object({
  type: z.enum(["hero", "promo"]),
  title: z.string().trim().min(2),
  subtitle: z.string().trim().nullable().optional(),
  cta_text: z.string().trim().nullable().optional(),
  cta_link: z.string().trim().nullable().optional(),
  secondary_cta_text: z.string().trim().nullable().optional(),
  secondary_cta_link: z.string().trim().nullable().optional(),
  image_url: z.string().trim().min(1),
  display_order: z.number().int().default(0),
  is_active: z.boolean().default(true),
});

export const gallerySchema = z.object({
  title: z.string().trim().min(2),
  category: z.string().trim().min(2),
  image_url: z.string().trim().min(1),
  product_id: z.number().int().positive().nullable().optional(),
  caption: z.string().trim().nullable().optional(),
  display_order: z.number().int().default(0),
  is_active: z.boolean().default(true),
});

export const instagramSchema = z.object({
  caption: z.string().trim().nullable().optional(),
  media_url: z.string().trim().min(1),
  post_url: z.string().trim().url("Must be a valid Instagram URL"),
  media_type: z.enum(["image", "reel"]).default("image"),
  display_order: z.number().int().default(0),
  is_active: z.boolean().default(true),
});

export const testimonialSchema = z.object({
  customer_name: z.string().trim().min(2),
  event_type: z.string().trim().nullable().optional(),
  review_text: z.string().trim().min(10),
  rating: z.number().int().min(1).max(5).default(5),
  avatar_url: z.string().trim().nullable().optional(),
  is_verified: z.boolean().default(false),
  is_active: z.boolean().default(true),
});

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
