/**
 * Starting catalogue, loaded by `npm run db:seed`.
 *
 * ⚠ PLACEHOLDER CONTENT: prices, pack sizes, stock, SKUs and ingredient lists
 * below are NOT from the client. Replace them with the values from the product
 * guidelines before launch. Copy avoids medical claims beyond the brand's own
 * approved descriptor ("Ayurvedic pain relief & body massage oil").
 *
 * Money is in paise: 29900 = ₹299.00.
 */

export type SeedBrand = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  logo: string;
  logoMinWidth: number;
};

export type SeedProduct = {
  slug: string;
  brandSlug: string;
  name: string;
  tagline: string;
  shortDescription: string;
  description: string;
  highlights: string[];
  ingredients: string[];
  howToUse: string;
  cautions: string;
  category: string;
  images: string[];
  isFeatured: boolean;
  sortOrder: number;
  variants: {
    label: string;
    sku: string;
    price: number;
    mrp: number;
    stock: number;
    sortOrder: number;
  }[];
};

export const brands: SeedBrand[] = [
  {
    slug: "herbpearls-remedies",
    name: "Herbpearls Remedies",
    tagline: "Herbal care, clearly expressed.",
    description:
      "Herbpearls Remedies brings together botanical tradition and human-centred care.",
    logo: "/brand/herbpearls-logo-color.png",
    logoMinWidth: 200,
  },
  {
    slug: "dard-kash",
    name: "Dard Kash",
    tagline: "Ayurvedic pain relief & body massage oil",
    description:
      "Dard Kash is an Ayurvedic oil from Herbpearls Remedies, made for massage and everyday body care.",
    logo: "/brand/dardkash-logo-color.png",
    logoMinWidth: 180,
  },
];

export const products: SeedProduct[] = [
  {
    slug: "dard-kash-oil",
    brandSlug: "dard-kash",
    name: "Dard Kash Oil",
    tagline: "Ayurvedic pain relief & body massage oil",
    shortDescription:
      "An Ayurvedic massage oil for tired muscles and stiff joints, made for slow, steady self-care.",
    description:
      "Dard Kash is an Ayurvedic oil made for body massage. Warm a little between your palms and work it into the shoulders, back, knees or wherever the day has settled, using slow circular strokes.\n\nIt is part of the Herbpearls Remedies range: herbal care with a clear, human focus.",
    highlights: [
      "Ayurvedic formulation",
      "For body massage",
      "For external use",
      "Made by Herbpearls Remedies",
    ],
    // TODO(product-guidelines): add the full ingredient list from the pack.
    ingredients: [],
    howToUse:
      "Take a small amount of oil in your palm.\nApply to the area and massage gently in circular motions until absorbed.\nUse 2–3 times a day, or as directed by your physician.",
    cautions:
      "For external use only. Do a patch test before first use. Avoid contact with eyes, broken skin and mucous membranes. Keep out of reach of children. Store in a cool, dry place away from direct sunlight. If irritation occurs, stop use and consult a doctor.",
    category: "Pain relief oils",
    images: ["/products/dard-kash-oil-1.jpg", "/products/dard-kash-oil-2.jpg"],
    isFeatured: true,
    sortOrder: 0,
    variants: [
      // PLACEHOLDER sizes and prices
      { label: "50 ml", sku: "DK-OIL-050", price: 19900, mrp: 24900, stock: 100, sortOrder: 0 },
      { label: "100 ml", sku: "DK-OIL-100", price: 34900, mrp: 42900, stock: 100, sortOrder: 1 },
    ],
  },
  ...demoProducts(),
];

/*
 * ⚠ DEMO PRODUCTS: invented to fill the store while the real range is being
 * finalised. They are NOT client products. Every one has a SKU starting with
 * "DEMO-" and no photo (they show the illustrated bottle).
 *
 * To remove them: delete this function's entries, then in /admin/products
 * hide or delete the rows whose SKUs start with DEMO- (the seed upserts, so
 * it never deletes rows on its own).
 */
function demoProducts(): SeedProduct[] {
  const cautions =
    "For external use only. Do a patch test before first use. Avoid contact with eyes and broken skin. Keep out of reach of children. Store in a cool, dry place.";
  return [
    {
      slug: "dard-kash-oil-family-pack",
      brandSlug: "dard-kash",
      name: "Dard Kash Family Pack",
      tagline: "Two 100 ml bottles: one for home, one for the bag",
      shortDescription: "Two full-size bottles of Dard Kash Oil, for families who reach for it every day.",
      description:
        "Two 100 ml bottles of Dard Kash Ayurvedic pain relief & body massage oil, packed together at a better price.\n\nKeep one by the bed and one in the gym bag or office drawer.",
      highlights: ["2 × 100 ml", "Better value", "Ayurvedic formulation", "For external use"],
      ingredients: [],
      howToUse:
        "Take a small amount of oil in your palm.\nApply to the area and massage gently in circular motions until absorbed.\nUse 2–3 times a day, or as directed by your physician.",
      cautions,
      category: "Pain relief oils",
      images: [],
      isFeatured: false,
      sortOrder: 1,
      variants: [{ label: "2 × 100 ml", sku: "DEMO-DK-FAM-200", price: 64900, mrp: 85800, stock: 40, sortOrder: 0 }],
    },
    {
      slug: "herbal-hair-oil",
      brandSlug: "herbpearls-remedies",
      name: "Herbal Hair Oil",
      tagline: "Bhringraj, amla & coconut for a weekly champi",
      shortDescription: "A light herbal oil for a relaxing scalp massage before you wash your hair.",
      description:
        "A traditional blend for the weekly champi. Warm a little, part the hair and massage into the scalp with your fingertips.\n\nLeave it on for an hour or overnight, then wash with a mild shampoo.",
      highlights: ["For scalp massage", "Light, non-sticky", "Herbal blend", "Weekly ritual"],
      ingredients: ["Bhringraj", "Amla", "Coconut oil", "Sesame oil"],
      howToUse:
        "Warm a small amount of oil.\nPart the hair and massage into the scalp with your fingertips for 5–10 minutes.\nLeave on for at least an hour, then wash with a mild shampoo.",
      cautions,
      category: "Hair care",
      images: [],
      isFeatured: false,
      sortOrder: 2,
      variants: [
        { label: "100 ml", sku: "DEMO-HP-HAIR-100", price: 24900, mrp: 29900, stock: 80, sortOrder: 0 },
        { label: "200 ml", sku: "DEMO-HP-HAIR-200", price: 44900, mrp: 54900, stock: 60, sortOrder: 1 },
      ],
    },
    {
      slug: "kumkumadi-face-oil",
      brandSlug: "herbpearls-remedies",
      name: "Kumkumadi Face Oil",
      tagline: "A saffron night oil for the evening routine",
      shortDescription: "A few drops of a saffron-based facial oil, massaged in as the last step at night.",
      description:
        "Kumkumadi is a classical Ayurvedic facial oil built around saffron. Use two or three drops on clean skin at night, pressing it in with gentle upward strokes.",
      highlights: ["Saffron-based", "Night routine", "A few drops is enough", "For face massage"],
      ingredients: ["Saffron", "Sandalwood", "Manjistha", "Sesame oil"],
      howToUse:
        "Cleanse your face and pat dry.\nWarm 2–3 drops between your fingertips.\nPress into the skin with gentle upward strokes and leave on overnight.",
      cautions,
      category: "Skin care",
      images: [],
      isFeatured: false,
      sortOrder: 3,
      variants: [{ label: "15 ml", sku: "DEMO-HP-KUMK-015", price: 54900, mrp: 69900, stock: 50, sortOrder: 0 }],
    },
    {
      slug: "abhyanga-body-oil",
      brandSlug: "herbpearls-remedies",
      name: "Abhyanga Body Oil",
      tagline: "Warm sesame oil for a full-body massage",
      shortDescription: "A sesame-based oil for abhyanga, the Ayurvedic daily self-massage before a bath.",
      description:
        "Abhyanga is the Ayurvedic practice of massaging the whole body with warm oil before bathing. Work from the limbs towards the heart with long strokes, then rest for a few minutes before a warm shower.",
      highlights: ["Sesame base", "Full-body massage", "Before-bath ritual", "Warm before use"],
      ingredients: ["Sesame oil", "Ashwagandha", "Bala", "Turmeric"],
      howToUse:
        "Warm the bottle in a bowl of hot water for a few minutes.\nMassage the whole body with long strokes on the limbs and circles on the joints.\nRest for 10–15 minutes, then take a warm bath.",
      cautions,
      category: "Massage oils",
      images: [],
      isFeatured: false,
      sortOrder: 4,
      variants: [
        { label: "200 ml", sku: "DEMO-HP-ABHY-200", price: 39900, mrp: 47900, stock: 70, sortOrder: 0 },
        { label: "500 ml", sku: "DEMO-HP-ABHY-500", price: 84900, mrp: 99900, stock: 30, sortOrder: 1 },
      ],
    },
    {
      slug: "foot-care-oil",
      brandSlug: "herbpearls-remedies",
      name: "Foot Care Oil",
      tagline: "A bedtime foot massage oil with neem & camphor",
      shortDescription: "Massage into the soles before bed: a small ritual for feet that carry you all day.",
      description:
        "A herbal oil made for a slow foot massage at the end of the day. Work it into the soles and heels, then put on cotton socks overnight.",
      highlights: ["Bedtime ritual", "Neem & camphor", "For soles and heels", "For external use"],
      ingredients: ["Neem", "Camphor", "Coconut oil", "Sesame oil"],
      howToUse:
        "Wash and dry your feet.\nMassage a little oil into the soles and heels for a few minutes.\nWear cotton socks overnight.",
      cautions,
      category: "Massage oils",
      images: [],
      isFeatured: false,
      sortOrder: 5,
      variants: [{ label: "100 ml", sku: "DEMO-HP-FOOT-100", price: 22900, mrp: 27900, stock: 90, sortOrder: 0 }],
    },
  ];
}
