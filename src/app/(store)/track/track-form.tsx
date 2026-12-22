"use client";

import { useActionState } from "react";
import { Loader2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, fieldAria } from "@/components/ui/form";
import { trackOrder, type TrackState } from "./actions";

export function TrackForm({ children }: { children?: (state: TrackState) => React.ReactNode }) {
  const [state, action, pending] = useActionState(trackOrder, { status: "idle" } as TrackState);
  const err = state.status === "error" ? state.message : undefined;
  return (
    <>
      <form action={action} className="grid gap-5 rounded-[var(--radius-card)] border border-line p-6 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <Field id="tr-orderNumber" label="Order number">
          <Input
            {...fieldAria("tr-orderNumber", err)}
            name="orderNumber"
            placeholder="HP7K3M9Q2X"
            autoCapitalize="characters"
            autoComplete="off"
            defaultValue={state.status === "error" ? state.orderNumber : undefined}
            required
          />
        </Field>
        <Field id="tr-phone" label="Mobile number">
          <Input
            {...fieldAria("tr-phone", err)}
            name="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            defaultValue={state.status === "error" ? state.phone : undefined}
            required
          />
        </Field>
        <Button type="submit" size="md" disabled={pending} className="h-12">
          {pending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Search className="size-5" aria-hidden />}
          Track
        </Button>
        {err && (
          <p role="alert" className="text-sm text-danger sm:col-span-3">
            {err}
          </p>
        )}
      </form>
      {children?.(state)}
    </>
  );
}
