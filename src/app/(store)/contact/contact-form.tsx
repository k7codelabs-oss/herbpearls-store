"use client";

import { useActionState } from "react";
import { CircleCheck, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea, fieldAria } from "@/components/ui/form";
import { sendMessage, type ContactState } from "./actions";

export function ContactForm() {
  const [state, action, pending] = useActionState(sendMessage, { status: "idle" } as ContactState);
  if (state.status === "sent") {
    return (
      <div role="status" className="flex flex-col items-start gap-3 rounded-[var(--radius-card)] bg-success-soft p-8">
        <CircleCheck className="size-8 text-success" aria-hidden />
        <p className="text-2xl">Thank you. We&apos;ve got your message.</p>
        <p className="text-ink-soft">We usually reply within one working day.</p>
      </div>
    );
  }
  const e = state.status === "error" ? state.errors : {};
  const v = state.status === "error" ? state.values : {};
  return (
    <form action={action} className="space-y-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="ct-name" label="Name" error={e.name}>
          <Input {...fieldAria("ct-name", e.name)} name="name" autoComplete="name" defaultValue={v.name} required />
        </Field>
        <Field id="ct-email" label="Email" error={e.email}>
          <Input {...fieldAria("ct-email", e.email)} name="email" type="email" autoComplete="email" defaultValue={v.email} required />
        </Field>
      </div>
      <Field id="ct-phone" label="Phone" optional error={e.phone}>
        <Input {...fieldAria("ct-phone", e.phone)} name="phone" type="tel" autoComplete="tel" defaultValue={v.phone} />
      </Field>
      <Field id="ct-message" label="Message" hint="Include your order number if it's about an order." error={e.message}>
        <Textarea {...fieldAria("ct-message", e.message, "hint")} name="message" rows={5} defaultValue={v.message} required />
      </Field>
      <div aria-hidden className="hidden">
        <label>
          Company <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <Button type="submit" size="lg" disabled={pending}>
        {pending && <Loader2 className="size-5 animate-spin" aria-hidden />}
        {pending ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
