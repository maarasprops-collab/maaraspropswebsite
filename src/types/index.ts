export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  display_order: number;
  is_active: boolean;
  subcategories?: Subcategory[];
  product_count?: number;
}

export interface Subcategory {
  id: number;
  category_id: number;
  name: string;
  slug: string;
  display_order: number;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  product_code: string;
  category_id: number | null;
  subcategory_id: number | null;
  category_name?: string;
  category_slug?: string;
  subcategory_name?: string;
  subcategory_slug?: string;
  description: string | null;
  material: string | null;
  dimensions: string | null;
  available_colors: string[];
  occasions: string[];
  images: string[];
  is_bestseller: boolean;
  is_new_arrival: boolean;
  is_featured: boolean;
  is_active: boolean;
  sort_order: number;
  meta_title: string | null;
  meta_description: string | null;
  created_at: string;
  updated_at: string;
}

export interface Banner {
  id: number;
  type: "hero" | "promo";
  title: string;
  subtitle: string | null;
  cta_text: string | null;
  cta_link: string | null;
  secondary_cta_text: string | null;
  secondary_cta_link: string | null;
  image_url: string;
  display_order: number;
  is_active: boolean;
}

export interface GalleryItem {
  id: number;
  title: string;
  category: string;
  image_url: string;
  product_id: number | null;
  product_slug?: string | null;
  product_name?: string | null;
  product_code?: string | null;
  caption: string | null;
  display_order: number;
  is_active: boolean;
}

export interface InstagramPost {
  id: number;
  caption: string | null;
  media_url: string;
  post_url: string;
  media_type: "image" | "reel";
  display_order: number;
  is_active: boolean;
}

export interface Testimonial {
  id: number;
  customer_name: string;
  event_type: string | null;
  review_text: string;
  rating: number;
  avatar_url: string | null;
  is_verified: boolean;
  is_active: boolean;
  created_at: string;
}

export interface EnquiryItem {
  productId: number;
  name: string;
  productCode: string;
  slug: string;
  image: string;
  categoryName?: string;
  quantity: number;
  selectedColor?: string;
}

export interface Enquiry {
  id: number;
  enquiry_type: "bag" | "product" | "contact" | "catalogue";
  customer_name: string;
  phone: string;
  email: string | null;
  event_date: string | null;
  city: string | null;
  notes: string | null;
  items: EnquiryItem[];
  status: "new" | "contacted" | "quoted" | "closed";
  created_at: string;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  logoUrl: string;
  announcementText: string;
  announcementEnabled: boolean;
  whatsappNumber: string; // digits with country code, e.g. 919080357926
  phoneDisplay: string;
  email: string;
  address: string;
  googleMapsUrl: string;
  businessHours: string;
  instagramHandle: string;
  instagramUrl: string;
  aboutHeading: string;
  aboutStory: string;
  aboutPhilosophy: string;
  aboutCommitment: string;
  aboutImageUrl: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  highlights: Array<{ icon: string; title: string; subtitle: string }>;
  whyChoose: Array<{ icon: string; title: string; description: string }>;
  occasions: Array<{ title: string; slug: string; description: string; imageUrl: string }>;
  assetVerificationNotes: {
    logoVerified: boolean;
    photosVerified: boolean;
    contactVerified: boolean;
    instagramSynced: boolean;
    testimonialsVerified: boolean;
  };
}
