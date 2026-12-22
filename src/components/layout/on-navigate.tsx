"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/** Calls `onChange` whenever the route changes (not on first render). */
export function OnNavigate({ onChange }: { onChange: () => void }) {
  return (
    <Suspense fallback={null}>
      <Watcher onChange={onChange} />
    </Suspense>
  );
}

function Watcher({ onChange }: { onChange: () => void }) {
  const pathname = usePathname();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    onChange();
  }, [pathname, onChange]);
  return null;
}
