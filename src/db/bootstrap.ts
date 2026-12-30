import { SCHEMA_SQL } from "./schema";
import { DEFAULT_SITE_SETTINGS } from "./default-settings";

interface DbExec {
  query: <T = Record<string, unknown>>(
    text: string,
    params?: unknown[]
  ) => Promise<{ rows: T[]; rowCount: number }>;
  exec: (sql: string) => Promise<void>;
}

export async function initializeSchemaAndSeed(db: DbExec): Promise<void> {
  await db.exec(SCHEMA_SQL);

  const existingCat = await db.query<{ count: string }>(
    "SELECT COUNT(*)::text AS count FROM categories"
  );
  if (Number(existingCat.rows[0]?.count ?? 0) > 0) {
    // Sync official logo, brand heading, and official Instagram URL if still on initial placeholder defaults
    const existingSettings = await db.query<{ value: Record<string, unknown> }>(
      "SELECT value FROM site_settings WHERE key = 'site' LIMIT 1"
    );
    const val = existingSettings.rows[0]?.value;
    if (val) {
      const needsBrandSync =
        !val.logoUrl ||
        val.logoUrl === "" ||
        val.brandName === "MAARAS PROPS" ||
        val.instagramUrl === "https://www.instagram.com/maaras_props/";
      const needsEmailSync =
        !val.email || val.email === "enquiries@maarasprops.example";

      if (needsBrandSync || needsEmailSync) {
        const updated = {
          ...val,
          ...(needsBrandSync
            ? {
                brandName: DEFAULT_SITE_SETTINGS.brandName,
                tagline: DEFAULT_SITE_SETTINGS.tagline,
                logoUrl:
                  !val.logoUrl || val.logoUrl === ""
                    ? DEFAULT_SITE_SETTINGS.logoUrl
                    : val.logoUrl,
                instagramUrl: DEFAULT_SITE_SETTINGS.instagramUrl,
                seoTitle: DEFAULT_SITE_SETTINGS.seoTitle,
                assetVerificationNotes: {
                  ...((val.assetVerificationNotes as Record<string, unknown>) || {}),
                  logoVerified: true,
                },
              }
            : {}),
          ...(needsEmailSync ? { email: DEFAULT_SITE_SETTINGS.email } : {}),
        };
        await db.query(
          "UPDATE site_settings SET value = $1::jsonb, updated_at = NOW() WHERE key = 'site'",
          [JSON.stringify(updated)]
        );
      }
    }
    return;
  }

  // 1. Seed Categories & Subcategories
  const categoriesData = [
    {
      name: "Metal Props",
      slug: "metal-props",
      description: "Brushed gold geometric arches, minar sets, metal stands, and modular stage frames.",
      image_url: "/images/placeholders/cat-metal-props.jpg",
      display_order: 1,
      subs: [
        { name: "Metal Arches & Frames", slug: "metal-arches-frames" },
        { name: "Minar Sets & Towers", slug: "minar-sets-towers" },
        { name: "Pedestals & Light Stands", slug: "pedestals-light-stands" },
      ],
    },
    {
      name: "Fiber Props",
      slug: "fiber-props",
      description: "Sculpted architectural pillars, carved console tables, and heritage photo frames.",
      image_url: "/images/placeholders/cat-fiber-pillars.jpg",
      display_order: 2,
      subs: [
        { name: "Decorative Pillars", slug: "decorative-pillars" },
        { name: "Fiber Backdrops & Panels", slug: "fiber-backdrops-panels" },
        { name: "Console Tables & Frames", slug: "console-tables-frames" },
      ],
    },
    {
      name: "Artificial Flowers",
      slug: "artificial-flowers",
      description: "Botanical silk rose runners, cascading orchid sprays, and luxury floral garlands.",
      image_url: "/images/placeholders/cat-flowers.jpg",
      display_order: 3,
      subs: [
        { name: "Floral Runners & Mats", slug: "floral-runners-mats" },
        { name: "Hanging Floral Garlands", slug: "hanging-floral-garlands" },
        { name: "Bunches & Greenery", slug: "bunches-greenery" },
      ],
    },
    {
      name: "Chandeliers & Lighting",
      slug: "chandeliers-lighting",
      description: "Multi-tier crystal chandeliers, amber LED hangings, and pathway lighting columns.",
      image_url: "/images/placeholders/cat-chandeliers.jpg",
      display_order: 4,
      subs: [
        { name: "Crystal Chandeliers", slug: "crystal-chandeliers" },
        { name: "LED Decorative Lights", slug: "led-decorative-lights" },
        { name: "Pathway & Stand Lighting", slug: "pathway-stand-lighting" },
      ],
    },
    {
      name: "Vases & Centerpieces",
      slug: "vases-centerpieces",
      description: "Trumpet gold vases, faceted crystal candelabras, and luxury table centerpieces.",
      image_url: "/images/placeholders/cat-vases-centerpieces.jpg",
      display_order: 5,
      subs: [
        { name: "Metal & Crystal Vases", slug: "metal-crystal-vases" },
        { name: "Candelabras & Candle Holders", slug: "candelabras-candle-holders" },
      ],
    },
    {
      name: "Wedding Backdrops",
      slug: "wedding-backdrops",
      description: "Carved ivory mandap panels, silk drape frames, and statement stage backdrops.",
      image_url: "/images/placeholders/prod-backdrop.jpg",
      display_order: 6,
      subs: [
        { name: "Stage & Mandap Backdrops", slug: "stage-mandap-backdrops" },
        { name: "Arch & Entrance Panels", slug: "arch-entrance-panels" },
      ],
    },
    {
      name: "Traditional Wedding Décor",
      slug: "traditional-wedding-decor",
      description: "Hammered brass urlis, lotus pedestals, and heritage ceremonial accents.",
      image_url: "/images/placeholders/cat-traditional-urli.jpg",
      display_order: 7,
      subs: [
        { name: "Brass & Fiber Urlis", slug: "brass-fiber-urlis" },
        { name: "Mandap & Ritual Accents", slug: "mandap-ritual-accents" },
      ],
    },
    {
      name: "LED Decorative Lights",
      slug: "led-decorative-lights-collection",
      description: "Warm crystal pathway lamps, hanging opal pendants, and ambient event luminaires.",
      image_url: "/images/placeholders/prod-led-lights.jpg",
      display_order: 8,
      subs: [
        { name: "Crystal Pathway Lamps", slug: "crystal-pathway-lamps" },
        { name: "Pendant Hangings", slug: "pendant-hangings" },
      ],
    },
  ];

  const categoryMap = new Map<string, number>();
  const subcategoryMap = new Map<string, number>();

  for (const cat of categoriesData) {
    const res = await db.query<{ id: number }>(
      `INSERT INTO categories (name, slug, description, image_url, display_order, is_active)
       VALUES ($1, $2, $3, $4, $5, true) RETURNING id`,
      [cat.name, cat.slug, cat.description, cat.image_url, cat.display_order]
    );
    const catId = res.rows[0].id;
    categoryMap.set(cat.slug, catId);

    for (let i = 0; i < cat.subs.length; i++) {
      const sub = cat.subs[i];
      const subRes = await db.query<{ id: number }>(
        `INSERT INTO subcategories (category_id, name, slug, display_order)
         VALUES ($1, $2, $3, $4) RETURNING id`,
        [catId, sub.name, sub.slug, i + 1]
      );
      subcategoryMap.set(sub.slug, subRes.rows[0].id);
    }
  }

  // 2. Seed Curated Wedding Prop Products (Placeholder catalog ready for Admin edits)
  const productsData = [
    {
      name: "Aurelia Brushed Gold Geometric Arch",
      slug: "aurelia-brushed-gold-geometric-arch",
      product_code: "MP-MET-101",
      catSlug: "metal-props",
      subSlug: "metal-arches-frames",
      description:
        "Architectural brushed royal gold wedding arch crafted with modular geometric truss detailing. Ideal as a stage focal frame, welcome entrance arch, or floral-draped mandap centerpiece.",
      material: "Powder-coated & electroplated mild steel",
      dimensions: "9 ft Height × 8 ft Width (modular 4-piece assembly)",
      available_colors: ["Brushed Royal Gold", "Champagne Gold", "Matte Ivory"],
      occasions: ["Weddings", "Engagements", "Receptions"],
      images: [
        "/images/placeholders/cat-metal-props.jpg",
        "/images/placeholders/hero-1.jpg",
      ],
      is_bestseller: true,
      is_new_arrival: false,
      is_featured: true,
      sort_order: 1,
    },
    {
      name: "Corinthian Fluted Ivory Pillar Duo",
      slug: "corinthian-fluted-ivory-pillar-duo",
      product_code: "MP-FIB-204",
      catSlug: "fiber-props",
      subSlug: "decorative-pillars",
      description:
        "Pair of staggered classical fluted decorative columns finished in satin ivory with subtle antique gold capital trim. Designed to anchor wedding aisles, mandap corners, and floral urn displays.",
      material: "Reinforced lightweight fiberglass",
      dimensions: "4 ft & 5.5 ft Heights × 16 in Base Diameter",
      available_colors: ["Warm Ivory & Gold", "Pure Ivory", "Champagne Stone"],
      occasions: ["Weddings", "Receptions", "Traditional Ceremonies"],
      images: [
        "/images/placeholders/cat-fiber-pillars.jpg",
        "/images/placeholders/hero-3.jpg",
      ],
      is_bestseller: true,
      is_new_arrival: false,
      is_featured: true,
      sort_order: 2,
    },
    {
      name: "Versailles Multi-Tier Crystal Chandelier",
      slug: "versailles-multi-tier-crystal-chandelier",
      product_code: "MP-LGT-301",
      catSlug: "chandeliers-lighting",
      subSlug: "crystal-chandeliers",
      description:
        "Grand multi-tier K9 crystal and antique brass wedding chandelier engineered to cast warm, sparkling radiance across banquet ceilings, mandap canopies, and reception lounges.",
      material: "Faceted K9 crystal prisms & antique brass frame",
      dimensions: "48 in Height × 32 in Diameter",
      available_colors: ["Antique Brass & Clear Crystal", "Champagne Gold"],
      occasions: ["Weddings", "Receptions", "Luxury Events"],
      images: [
        "/images/placeholders/cat-chandeliers.jpg",
        "/images/placeholders/hero-1.jpg",
      ],
      is_bestseller: true,
      is_new_arrival: true,
      is_featured: true,
      sort_order: 3,
    },
    {
      name: "Botanical Silk Rose & Orchid Runner",
      slug: "botanical-silk-rose-orchid-runner",
      product_code: "MP-FLR-402",
      catSlug: "artificial-flowers",
      subSlug: "floral-runners-mats",
      description:
        "Dense, stage-ready artificial floral runner composed of high-petal-count ivory garden roses, cascading phalaenopsis orchids, and muted sage eucalyptus foliage.",
      material: "Premium matte silk fabric & flexible polymer stems",
      dimensions: "4 ft Length × 14 in Width (interlocking panels)",
      available_colors: ["Ivory & Sage", "Blush Champagne", "Classic White"],
      occasions: ["Weddings", "Engagements", "Receptions"],
      images: [
        "/images/placeholders/cat-flowers.jpg",
        "/images/placeholders/hero-2.jpg",
      ],
      is_bestseller: true,
      is_new_arrival: false,
      is_featured: true,
      sort_order: 4,
    },
    {
      name: "Regalia Trumpet Gold Vase & Crystal Taper Set",
      slug: "regalia-trumpet-gold-vase-crystal-set",
      product_code: "MP-VAS-508",
      catSlug: "vases-centerpieces",
      subSlug: "metal-crystal-vases",
      description:
        "Elevated royal gold trumpet centerpiece stand paired with a faceted crystal candle holder, crafted to keep guest sightlines open while adding dramatic height to reception tables.",
      material: "Electroplated metal alloy & optical crystal",
      dimensions: "32 in Vase Height | 14 in Candle Holder Height",
      available_colors: ["Royal Gold", "Rose Champagne"],
      occasions: ["Receptions", "Engagements", "Luxury Events"],
      images: [
        "/images/placeholders/cat-vases-centerpieces.jpg",
        "/images/placeholders/promo-editorial.jpg",
      ],
      is_bestseller: false,
      is_new_arrival: true,
      is_featured: true,
      sort_order: 5,
    },
    {
      name: "Lotus Pedestal Hammered Brass Urli",
      slug: "lotus-pedestal-hammered-brass-urli",
      product_code: "MP-TRD-601",
      catSlug: "traditional-wedding-decor",
      subSlug: "brass-fiber-urlis",
      description:
        "Artisanal hammered brass-finish ceremonial urli bowl resting atop a sculpted lotus-petal pedestal—timeless for floating flower welcome entrances, haldi ceremonies, and heritage mandaps.",
      material: "Hand-hammered brass finish over reinforced alloy",
      dimensions: "28 in Bowl Diameter × 34 in Total Pedestal Height",
      available_colors: ["Antique Hammered Brass", "Burnished Gold"],
      occasions: ["Weddings", "Traditional Ceremonies"],
      images: [
        "/images/placeholders/cat-traditional-urli.jpg",
        "/images/placeholders/hero-3.jpg",
      ],
      is_bestseller: true,
      is_new_arrival: false,
      is_featured: true,
      sort_order: 6,
    },
    {
      name: "Lumiere Crystal LED Pathway & Pendant Pair",
      slug: "lumiere-crystal-led-pathway-pair",
      product_code: "MP-LED-703",
      catSlug: "led-decorative-lights-collection",
      subSlug: "crystal-pathway-lamps",
      description:
        "Warm-glow LED crystal pathway column paired with coordinating hanging crystal pendants, offering effortless cordless or low-voltage illumination for grand bridal entries.",
      material: "Brushed gold metal, acrylic crystal diffuser & warm LEDs",
      dimensions: "42 in Pathway Lamp Height | 16 in Pendant Drop",
      available_colors: ["Warm Amber Gold", "Soft Ivory Glow"],
      occasions: ["Weddings", "Receptions", "Luxury Events"],
      images: [
        "/images/placeholders/prod-led-lights.jpg",
        "/images/placeholders/hero-2.jpg",
      ],
      is_bestseller: false,
      is_new_arrival: true,
      is_featured: true,
      sort_order: 7,
    },
    {
      name: "Palais Carved Arched Stage Backdrop",
      slug: "palais-carved-arched-stage-backdrop",
      product_code: "MP-BKP-805",
      catSlug: "wedding-backdrops",
      subSlug: "stage-mandap-backdrops",
      description:
        "Three-panel architectural stage backdrop featuring recessed classical arches and hand-gilded botanical relief trim. Designed for effortless rigging behind sweetheart couches or mandap seating.",
      material: "High-density carved fiberglass with matte lacquer",
      dimensions: "10 ft Height × 12 ft Combined Span",
      available_colors: ["Ivory & Antique Gold", "Champagne Beige"],
      occasions: ["Weddings", "Engagements", "Receptions"],
      images: [
        "/images/placeholders/prod-backdrop.jpg",
        "/images/placeholders/about-showroom.jpg",
      ],
      is_bestseller: false,
      is_new_arrival: true,
      is_featured: true,
      sort_order: 8,
    },
    {
      name: "Imperial Aisle Metal Floral Pedestal Stand",
      slug: "imperial-aisle-metal-floral-pedestal",
      product_code: "MP-MET-112",
      catSlug: "metal-props",
      subSlug: "pedestals-light-stands",
      description:
        "Slender brushed gold rectangular metal pedestal engineered to display elevated floral arrangements and hurricane glass candles along ceremony walkways.",
      material: "Welded tubular steel with gold PVD finish",
      dimensions: "48 in Height × 14 in × 14 in Footprint",
      available_colors: ["Brushed Gold", "Matte Black"],
      occasions: ["Weddings", "Receptions", "Engagements"],
      images: [
        "/images/placeholders/hero-2.jpg",
        "/images/placeholders/cat-metal-props.jpg",
      ],
      is_bestseller: false,
      is_new_arrival: true,
      is_featured: false,
      sort_order: 9,
    },
    {
      name: "Solstice Candelabra & Geometric Table Duo",
      slug: "solstice-candelabra-geometric-duo",
      product_code: "MP-VAS-514",
      catSlug: "vases-centerpieces",
      subSlug: "candelabras-candle-holders",
      description:
        "Curated tabletop styling duo combining an architectural gold geometric vase and a five-arm sculptural candelabra for intimate head tables and VIP dining.",
      material: "Cast brass-finish alloy & tempered glass sleeves",
      dimensions: "22 in Candelabra Height | 16 in Vase Height",
      available_colors: ["Royal Gold", "Antique Bronze"],
      occasions: ["Receptions", "Luxury Events", "Engagements"],
      images: [
        "/images/placeholders/promo-editorial.jpg",
        "/images/placeholders/cat-vases-centerpieces.jpg",
      ],
      is_bestseller: false,
      is_new_arrival: true,
      is_featured: false,
      sort_order: 10,
    },
    {
      name: "Grand Mandap Silk Drape & Chandelier Canopy",
      slug: "grand-mandap-silk-drape-canopy",
      product_code: "MP-BKP-812",
      catSlug: "wedding-backdrops",
      subSlug: "stage-mandap-backdrops",
      description:
        "Complete structural mandap canopy styling kit featuring brushed gold perimeter beams, pleated ivory chiffon drapes, and central chandelier suspension hardware.",
      material: "Reinforced metal truss & flame-retardant ivory chiffon",
      dimensions: "12 ft × 12 ft Footprint × 11 ft Clearance",
      available_colors: ["Ivory & Royal Gold", "Champagne & Emerald"],
      occasions: ["Weddings", "Traditional Ceremonies"],
      images: [
        "/images/placeholders/hero-1.jpg",
        "/images/placeholders/cat-chandeliers.jpg",
      ],
      is_bestseller: true,
      is_new_arrival: false,
      is_featured: false,
      sort_order: 11,
    },
    {
      name: "Courtyard Carved Pillar & Urli Ensemble",
      slug: "courtyard-carved-pillar-urli-ensemble",
      product_code: "MP-TRD-618",
      catSlug: "traditional-wedding-decor",
      subSlug: "mandap-ritual-accents",
      description:
        "Coordinated outdoor celebration ensemble pairing carved ivory pillars with hammered brass urlis for twilight pheras, welcome courtyards, and heritage venues.",
      material: "Fiberglass pillars & hammered brass-finish bowls",
      dimensions: "Set of 4 Pillars (5 ft) + 2 Urlis (26 in)",
      available_colors: ["Ivory & Antique Brass"],
      occasions: ["Weddings", "Traditional Ceremonies"],
      images: [
        "/images/placeholders/hero-3.jpg",
        "/images/placeholders/cat-traditional-urli.jpg",
      ],
      is_bestseller: false,
      is_new_arrival: false,
      is_featured: false,
      sort_order: 12,
    },
  ];

  const productIds: number[] = [];
  for (const p of productsData) {
    const res = await db.query<{ id: number }>(
      `INSERT INTO products (
        name, slug, product_code, category_id, subcategory_id,
        description, material, dimensions, available_colors, occasions,
        images, is_bestseller, is_new_arrival, is_featured, is_active, sort_order,
        meta_title, meta_description
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10::jsonb,$11::jsonb,$12,$13,$14,true,$15,$16,$17)
      RETURNING id`,
      [
        p.name,
        p.slug,
        p.product_code,
        categoryMap.get(p.catSlug) ?? null,
        subcategoryMap.get(p.subSlug) ?? null,
        p.description,
        p.material,
        p.dimensions,
        JSON.stringify(p.available_colors),
        JSON.stringify(p.occasions),
        JSON.stringify(p.images),
        p.is_bestseller,
        p.is_new_arrival,
        p.is_featured,
        p.sort_order,
        `${p.name} | MAARAS PROPS`,
        p.description,
      ]
    );
    productIds.push(res.rows[0].id);
  }

  // 3. Seed Hero & Promotional Banners
  const bannersData = [
    {
      type: "hero",
      title: "Where Every Celebration Becomes Extraordinary",
      subtitle:
        "Discover exquisite wedding props and elegant décor collections designed to transform unforgettable celebrations.",
      cta_text: "Explore Collections",
      cta_link: "/products",
      secondary_cta_text: "Enquire on WhatsApp",
      secondary_cta_link: "whatsapp",
      image_url: "/images/placeholders/hero-1.jpg",
      display_order: 1,
    },
    {
      type: "hero",
      title: "Architectural Silhouettes & Timeless Craft",
      subtitle:
        "Brushed gold arches, sculpted pillars, and crystal luminaires curated for discerning wedding planners.",
      cta_text: "Browse Best Sellers",
      cta_link: "/best-sellers",
      secondary_cta_text: "Enquire on WhatsApp",
      secondary_cta_link: "whatsapp",
      image_url: "/images/placeholders/hero-2.jpg",
      display_order: 2,
    },
    {
      type: "hero",
      title: "Heritage Grace for Courtyard & Mandap Settings",
      subtitle:
        "From hammered brass urlis to carved backdrops, curate soulful atmospheres across every ceremony.",
      cta_text: "View Inspiration Gallery",
      cta_link: "/gallery",
      secondary_cta_text: "Enquire on WhatsApp",
      secondary_cta_link: "whatsapp",
      image_url: "/images/placeholders/hero-3.jpg",
      display_order: 3,
    },
    {
      type: "promo",
      title: "Transform Spaces Into Timeless Celebrations",
      subtitle:
        "Discover thoughtfully selected décor pieces that bring elegance, beauty, and character to every occasion.",
      cta_text: "Discover Our Collection",
      cta_link: "/products",
      secondary_cta_text: null,
      secondary_cta_link: null,
      image_url: "/images/placeholders/promo-editorial.jpg",
      display_order: 1,
    },
  ];

  for (const b of bannersData) {
    await db.query(
      `INSERT INTO banners (type, title, subtitle, cta_text, cta_link, secondary_cta_text, secondary_cta_link, image_url, display_order, is_active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,true)`,
      [
        b.type,
        b.title,
        b.subtitle,
        b.cta_text,
        b.cta_link,
        b.secondary_cta_text,
        b.secondary_cta_link,
        b.image_url,
        b.display_order,
      ]
    );
  }

  // 4. Seed Inspiration Gallery Items
  const galleryData = [
    {
      title: "Ivory Drape & Crystal Mandap Stage",
      category: "Weddings",
      image_url: "/images/placeholders/hero-1.jpg",
      product_id: productIds[10] ?? null,
      caption: "Grand mandap styling with brushed gold arches and crystal chandeliers.",
    },
    {
      title: "Golden Aisle Pedestal Processional",
      category: "Receptions",
      image_url: "/images/placeholders/hero-2.jpg",
      product_id: productIds[8] ?? null,
      caption: "Elevated gold pedestals with cascading white orchids and hurricane glass.",
    },
    {
      title: "Twilight Courtyard Brass & Pillar Setup",
      category: "Traditional Ceremonies",
      image_url: "/images/placeholders/hero-3.jpg",
      product_id: productIds[11] ?? null,
      caption: "Carved ivory pillars paired with hammered brass urlis under twilight glow.",
    },
    {
      title: "Champagne Linen Candelabra Centerpiece",
      category: "Receptions",
      image_url: "/images/placeholders/promo-editorial.jpg",
      product_id: productIds[9] ?? null,
      caption: "Sculptural gold candelabra and geometric centerpiece styling.",
    },
    {
      title: "Architectural Brushed Gold Arch",
      category: "Engagements",
      image_url: "/images/placeholders/cat-metal-props.jpg",
      product_id: productIds[0] ?? null,
      caption: "Minimalist gold frame ready for custom floral installation.",
    },
    {
      title: "Multi-Tier Crystal Ballroom Chandelier",
      category: "Lighting",
      image_url: "/images/placeholders/cat-chandeliers.jpg",
      product_id: productIds[2] ?? null,
      caption: "Warm faceted crystal prism chandelier for luxury banquet stages.",
    },
    {
      title: "Carved Architectural Stage Backdrop",
      category: "Backdrops",
      image_url: "/images/placeholders/prod-backdrop.jpg",
      product_id: productIds[7] ?? null,
      caption: "Three-panel sculpted ivory and gold relief stage backdrop.",
    },
    {
      title: "Maaras Curated Showroom Vignette",
      category: "Showroom",
      image_url: "/images/placeholders/about-showroom.jpg",
      product_id: productIds[1] ?? null,
      caption: "Previewing structural props, classical columns, and botanical stems.",
    },
  ];

  for (let i = 0; i < galleryData.length; i++) {
    const g = galleryData[i];
    await db.query(
      `INSERT INTO gallery_items (title, category, image_url, product_id, caption, display_order, is_active)
       VALUES ($1,$2,$3,$4,$5,$6,true)`,
      [g.title, g.category, g.image_url, g.product_id, g.caption, i + 1]
    );
  }

  // 5. Seed Instagram Showcase Items (Development placeholders linked to @maaras_props)
  const instaData = [
    {
      caption: "Mandap canopy glow with crystal tiers & brushed gold frames #MaarasProps",
      media_url: "/images/placeholders/hero-1.jpg",
      post_url: "https://www.instagram.com/maaras_props/",
      media_type: "image",
    },
    {
      caption: "Bridal aisle elegance with tall gold pedestals & white orchids",
      media_url: "/images/placeholders/hero-2.jpg",
      post_url: "https://www.instagram.com/maaras_props/",
      media_type: "reel",
    },
    {
      caption: "Sculpted Corinthian pillars & brass urlis for heritage ceremonies",
      media_url: "/images/placeholders/hero-3.jpg",
      post_url: "https://www.instagram.com/maaras_props/",
      media_type: "image",
    },
    {
      caption: "Champagne table styling featuring geometric vases & candle tapers",
      media_url: "/images/placeholders/promo-editorial.jpg",
      post_url: "https://www.instagram.com/maaras_props/",
      media_type: "image",
    },
    {
      caption: "K9 crystal chandelier shimmer — ready for grand banquet halls",
      media_url: "/images/placeholders/cat-chandeliers.jpg",
      post_url: "https://www.instagram.com/maaras_props/",
      media_type: "reel",
    },
    {
      caption: "Hand-hammered brass urli on lotus pedestal",
      media_url: "/images/placeholders/cat-traditional-urli.jpg",
      post_url: "https://www.instagram.com/maaras_props/",
      media_type: "image",
    },
    {
      caption: "Warm LED pathway lamps & crystal hanging pendants",
      media_url: "/images/placeholders/prod-led-lights.jpg",
      post_url: "https://www.instagram.com/maaras_props/",
      media_type: "image",
    },
    {
      caption: "Inside the studio — curated props for wedding stylists",
      media_url: "/images/placeholders/about-showroom.jpg",
      post_url: "https://www.instagram.com/maaras_props/",
      media_type: "image",
    },
  ];

  for (let i = 0; i < instaData.length; i++) {
    const post = instaData[i];
    await db.query(
      `INSERT INTO instagram_posts (caption, media_url, post_url, media_type, display_order, is_active)
       VALUES ($1,$2,$3,$4,$5,true)`,
      [post.caption, post.media_url, post.post_url, post.media_type, i + 1]
    );
  }

  // 6. Seed Site Settings (No fake testimonials seeded; Section 13 stays hidden until verified reviews are added)
  await db.query(
    `INSERT INTO site_settings (key, value) VALUES ($1, $2::jsonb)
     ON CONFLICT (key) DO NOTHING`,
    ["site", JSON.stringify(DEFAULT_SITE_SETTINGS)]
  );
}
