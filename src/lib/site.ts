/**
 * Business details shown across the site (footer, contact page, policies,
 * structured data).
 *
 * ⚠ PLACEHOLDERS: fill these in with the client's real details before launch.
 * Anything left as "" is hidden from the site rather than shown blank.
 */
export const site = {
  name: "Herbpearls Remedies",
  shortName: "Herbpearls",
  tagline: "Herbal care, clearly expressed.",
  description:
    "Shop Ayurvedic body care from Herbpearls Remedies, including Dard Kash Ayurvedic pain relief & body massage oil. Cash on delivery and secure online payment across India.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",

  // Contact (placeholders)
  email: "",
  phone: "",
  whatsapp: "", // digits only with country code, e.g. "919800000000"
  address: "",
  gstin: "",
  supportHours: "Monday to Saturday, 10am–6pm IST",

  social: {
    instagram: "",
    facebook: "",
    youtube: "",
  },
} as const;

/** Commerce rules (placeholders: confirm with the client). */
export const commerce = {
  currency: "INR",
  /** Orders at or above this subtotal ship free (paise). */
  freeShippingThreshold: 49900,
  /** Flat shipping fee below the threshold (paise). */
  shippingFee: 4900,
  /** Largest quantity of one item per order. */
  maxQuantityPerItem: 10,
  codEnabled: true,
} as const;

export function shippingFor(subtotal: number) {
  if (subtotal <= 0) return 0;
  return subtotal >= commerce.freeShippingThreshold ? 0 : commerce.shippingFee;
}

export const INDIAN_STATES = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
] as const;
