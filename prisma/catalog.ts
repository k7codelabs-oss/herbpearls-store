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
    images: [],
    isFeatured: true,
    sortOrder: 0,
    variants: [
      // PLACEHOLDER sizes and prices
      { label: "50 ml", sku: "DK-OIL-050", price: 19900, mrp: 24900, stock: 100, sortOrder: 0 },
      { label: "100 ml", sku: "DK-OIL-100", price: 34900, mrp: 42900, stock: 100, sortOrder: 1 },
    ],
  },
];
