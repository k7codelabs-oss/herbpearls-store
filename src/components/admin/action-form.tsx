"use client";

import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { CircleCheck, Loader2, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ActionState } from "@/app/admin/actions";
import { cn } from "@/lib/utils";

type Action = (prev: ActionState, formData: FormData) => Promise<ActionState>;

/** A form bound to an admin server action, with inline success/error feedback. */
export function ActionForm({
  action,
  children,
  submitLabel = "Save",
  className,
  footerClassName,
}: {
  action: Action;
  children: React.ReactNode;
  submitLabel?: string;
  className?: string;
  footerClassName?: string;
}) {
  const [state, formAction] = useActionState(action, {});
  const msgRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (state.error) msgRef.current?.focus();
  }, [state]);
  return (
    <form action={formAction} className={className}>
      {children}
      <div className={cn("flex flex-wrap items-center gap-4", footerClassName)}>
        <Submit label={submitLabel} />
        {state.error && (
          <p ref={msgRef} tabIndex={-1} role="alert" className="flex items-center gap-2 text-sm text-danger">
            <TriangleAlert className="size-4" aria-hidden /> {state.error}
          </p>
        )}
        {state.ok && state.message && (
          <p role="status" className="flex items-center gap-2 text-sm text-success">
            <CircleCheck className="size-4" aria-hidden /> {state.message}
          </p>
        )}
      </div>
    </form>
  );
}

function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="sm" disabled={pending}>
      {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {label}
    </Button>
  );
}
