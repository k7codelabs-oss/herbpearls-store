import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { Card, PageHeader, Skeleton } from "@/components/admin/page-header";
import { buttonClasses } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";

export const metadata = { title: "Products" };

export default function ProductsPage() {
  return (
    <>
      <PageHeader
        title="Products"
        description="Edit details, prices and stock. Changes show on the store right away."
        actions={
          <Link href="/admin/products/new" className={buttonClasses("primary", "sm")}>
            <Plus className="size-4" aria-hidden /> New product
          </Link>
        }
      />
      <Suspense fallback={<Skeleton />}>
        <Products />
      </Suspense>
    </>
  );
}

async function Products() {
  await requireAdmin();
  const products = await db.product.findMany({
    include: { brand: true, variants: { orderBy: { sortOrder: "asc" } } },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  if (products.length === 0) return <Card>No products yet.</Card>;
  return (
    <Card className="overflow-x-auto p-0">
      <table className="w-full min-w-[44rem] text-left text-sm">
        <thead className="bg-[#f6f9fa] text-ink-faint">
          <tr>
            <th className="px-5 py-3 font-normal">Product</th>
            <th className="px-5 py-3 font-normal">Brand</th>
            <th className="px-5 py-3 font-normal">Sizes</th>
            <th className="px-5 py-3 font-normal">Stock</th>
            <th className="px-5 py-3 font-normal">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {products.map((p) => (
            <tr key={p.id} className="hover:bg-[#f9fbfc]">
              <td className="px-5 py-4">
                <Link href={`/admin/products/${p.id}`} className="font-medium hover:text-brand-strong">
                  {p.name}
                </Link>
                <div className="text-xs text-ink-faint">/{p.slug}</div>
              </td>
              <td className="px-5 py-4">{p.brand.name}</td>
              <td className="px-5 py-4">
                {p.variants.length === 0 ? (
                  <span className="text-danger">No sizes</span>
                ) : (
                  p.variants.map((v) => (
                    <div key={v.id} className="tabular">
                      {v.label} · {formatPrice(v.price)}
                    </div>
                  ))
                )}
              </td>
              <td className="px-5 py-4">
                {p.variants.map((v) => (
                  <div key={v.id} className={`tabular ${v.stock <= 10 ? "font-medium text-danger" : ""}`}>
                    {v.stock}
                  </div>
                ))}
              </td>
              <td className="px-5 py-4">
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${p.isActive ? "bg-success-soft text-success" : "bg-[#f1f4f6] text-ink-soft"}`}>
                  {p.isActive ? "Live" : "Hidden"}
                </span>
                {p.isFeatured && <span className="ml-2 rounded-full bg-brand-wash px-2.5 py-1 text-xs font-medium">Featured</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
