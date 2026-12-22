import { Suspense } from "react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { Card, PageHeader, Skeleton } from "@/components/admin/page-header";
import { ActionForm } from "@/components/admin/action-form";
import { Field, Input, Select } from "@/components/ui/form";
import { createProduct } from "@/app/admin/actions";

export const metadata = { title: "New product" };

export default function NewProductPage() {
  return (
    <>
      <PageHeader title="New product" description="Start with a name; you'll add details and sizes next. New products stay hidden until you make them live." />
      <Suspense fallback={<Skeleton className="h-48" />}>
        <NewProduct />
      </Suspense>
    </>
  );
}

async function NewProduct() {
  await requireAdmin();
  const brands = await db.brand.findMany({ orderBy: { name: "asc" } });
  return (
    <Card className="max-w-xl">
      <ActionForm action={createProduct} submitLabel="Create product" className="space-y-5">
        <Field id="name" label="Product name">
          <Input id="name" name="name" required />
        </Field>
        <Field id="brandId" label="Brand">
          <Select id="brandId" name="brandId">
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </Select>
        </Field>
      </ActionForm>
    </Card>
  );
}
