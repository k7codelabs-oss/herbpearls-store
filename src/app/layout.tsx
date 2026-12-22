import type { Metadata, Viewport } from "next";
import { Ubuntu } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

// Ubuntu, the brand's supporting typeface: Light headlines, Medium subheads, Regular text.
// Only the three weights the guidelines use: each extra weight is another font file on first load.
const ubuntu = Ubuntu({
  variable: "--font-ubuntu",
  // latin-ext carries the ₹ sign: without it the browser finds that file late, once prices render.
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | Ayurvedic body care`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_IN",
    images: [{ url: "/brand/herbpearls-logo-color.png", width: 1900, height: 1355, alt: site.name }],
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${ubuntu.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col overflow-x-clip bg-white text-ink">{children}</body>
    </html>
  );
}
