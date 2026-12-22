import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ExternalLink } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { Card, Skeleton } from "@/components/admin/page-header";
import { ActionForm } from "@/components/admin/action-form";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { saveProduct, saveVariant } from "@/app/admin/actions";
import { parseJsonArray } from "@/lib/utils";

export const metadata = { title: "Edit product" };

export default function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  return (
    <Suspense fallback={<Skeleton className="h-[40rem]" />}>
      {params.then(({ id }) => (
        <EditProduct id={id} />
      ))}
    </Suspense>
  );
}

const rupees = (paise: number) => (paise / 100).toFixed(2).replace(/\.00$/, "");

async function EditProduct({ id }: { id: string }) {
  await requireAdmin();
  const [product, brands] = await Promise.all([
    db.product.findUnique({ where: { id }, include: { variants: { orderBy: { sortOrder: "asc" } } } }),
    db.brand.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!product) notFound();
  const join = (v: string) => parseJsonArray(v).join("\n");

  return (
    <div className="space-y-6">
      <Link href="/admin/products" className="inline-flex h-9 items-center gap-1 text-sm text-ink-soft hover:text-ink">
        <ChevronLeft className="size-4" aria-hidden /> Products
      </Link>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">{product.name}</h1>
        {product.isActive && (
          <Link href={`/products/${product.slug}`} target="_blank" className="inline-flex items-center gap-1.5 text-sm text-brand-strong hover:underline">
            View on store <ExternalLink className="size-4" aria-hidden />
          </Link>
        )}
      </header>

      <div className="grid gap-6 xl:grid-cols-[3fr_2fr]">
        <Card>
          <h2 className="mb-5 text-xl">Details</h2>
          <ActionForm action={saveProduct} submitLabel="Save product" className="space-y-5">
            <input type="hidden" name="id" value={product.id} />
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="name" label="Name">
                <Input id="name" name="name" defaultValue={product.name} required />
              </Field>
              <Field id="slug" label="URL slug" hint={`/products/${product.slug}`}>
                <Input id="slug" name="slug" defaultValue={product.slug} required />
              </Field>
              <Field id="brandId" label="Brand">
                <Select id="brandId" name="brandId" defaultValue={product.brandId}>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field id="category" label="Category">
                <Input id="category" name="category" defaultValue={product.category} required />
              </Field>
            </div>
            <Field id="tagline" label="Tagline" optional>
              <Input id="tagline" name="tagline" defaultValue={product.tagline ?? ""} />
            </Field>
            <Field id="shortDescription" label="Short description" optional hint="Shown on product cards and in search results.">
              <Textarea id="shortDescription" name="shortDescription" rows={2} defaultValue={product.shortDescription ?? ""} />
            </Field>
            <Field id="description" label="Description" optional hint="Blank lines start a new paragraph.">
              <Textarea id="description" name="description" rows={6} defaultValue={product.description ?? ""} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="highlights" label="Highlights" optional hint="One per line.">
                <Textarea id="highlights" name="highlights" rows={4} defaultValue={join(product.highlights)} />
              </Field>
              <Field id="ingredients" label="Ingredients" optional hint="One per line.">
                <Textarea id="ingredients" name="ingredients" rows={4} defaultValue={join(product.ingredients)} />
              </Field>
            </div>
            <Field id="howToUse" label="How to use" optional hint="One step per line.">
              <Textarea id="howToUse" name="howToUse" rows={3} defaultValue={product.howToUse ?? ""} />
            </Field>
            <Field id="cautions" label="Cautions" optional>
              <Textarea id="cautions" name="cautions" rows={3} defaultValue={product.cautions ?? ""} />
            </Field>
            <Field id="images" label="Images" optional hint="One path per line, for files in /public, e.g. /products/dard-kash-100ml.jpg. Leave empty to show the illustration.">
              <Textarea id="images" name="images" rows={2} defaultValue={join(product.images)} />
            </Field>
            <div className="flex flex-wrap items-center gap-6">
              <Field id="sortOrder" label="Sort order" className="w-32">
                <Input id="sortOrder" name="sortOrder" type="number" min={0} defaultValue={product.sortOrder} />
              </Field>
              <label className="flex min-h-11 items-center gap-2 pt-6">
                <input type="checkbox" name="isActive" defaultChecked={product.isActive} className="size-5 accent-[var(--color-ink)]" /> Live on store
              </label>
              <label className="flex min-h-11 items-center gap-2 pt-6">
                <input type="checkbox" name="isFeatured" defaultChecked={product.isFeatured} className="size-5 accent-[var(--color-ink)]" /> Featured on home page
              </label>
            </div>
          </ActionForm>
        </Card>

        <div className="space-y-6">
          <Card>
            <h2 className="text-xl">Sizes, prices &amp; stock</h2>
            <p className="mt-1 text-sm text-ink-soft">Prices in rupees, inclusive of tax. A product needs at least one live size to appear on the store.</p>
            <div className="mt-5 space-y-4">
              {product.variants.map((v) => (
                <VariantForm key={v.id} productId={product.id} v={v} />
              ))}
              <details className="rounded-xl border border-dashed border-line-strong p-4" open={product.variants.length === 0}>
                <summary className="min-h-8 font-medium">Add a size</summary>
                <div className="mt-4">
                  <VariantForm productId={product.id} />
                </div>
              </details>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function VariantForm({
  productId,
  v,
}: {
  productId: string;
  v?: { id: string; label: string; sku: string; price: number; mrp: number; stock: number; isActive: boolean; sortOrder: number };
}) {
  const p = v?.id ?? "new";
  return (
    <ActionForm action={saveVariant} submitLabel={v ? "Save size" : "Add size"} className={v ? "space-y-3 rounded-xl border border-line p-4" : "space-y-3"}>
      {v && <input type="hidden" name="id" value={v.id} />}
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="sortOrder" value={v?.sortOrder ?? 0} />
      <div className="grid grid-cols-2 gap-3">
        <Field id={`${p}-label`} label="Size">
          <Input id={`${p}-label`} name="label" defaultValue={v?.label} placeholder="100 ml" required />
        </Field>
        <Field id={`${p}-sku`} label="SKU">
          <Input id={`${p}-sku`} name="sku" defaultValue={v?.sku} required />
        </Field>
        <Field id={`${p}-price`} label="Price (₹)">
          <Input id={`${p}-price`} name="price" type="number" step="0.01" min="1" defaultValue={v ? rupees(v.price) : ""} required />
        </Field>
        <Field id={`${p}-mrp`} label="MRP (₹)">
          <Input id={`${p}-mrp`} name="mrp" type="number" step="0.01" min="1" defaultValue={v ? rupees(v.mrp) : ""} required />
        </Field>
        <Field id={`${p}-stock`} label="Stock">
          <Input id={`${p}-stock`} name="stock" type="number" min="0" defaultValue={v?.stock ?? 0} required />
        </Field>
        <label className="flex min-h-11 items-center gap-2 pt-6 text-sm">
          <input type="checkbox" name="isActive" defaultChecked={v?.isActive ?? true} className="size-5 accent-[var(--color-ink)]" /> Live
        </label>
      </div>
    </ActionForm>
  );
}
