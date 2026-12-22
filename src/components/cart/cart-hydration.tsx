"use client";

import { useEffect } from "react";
import { useCart } from "@/store/cart";
import { useSyncExternalStore } from "react";

/** Loads the persisted cart after mount, so server and first client render match. */
export function CartHydration() {
  useEffect(() => {
    void useCart.persist.rehydrate();
  }, []);
  return null;
}

/** True once the persisted cart has been read from localStorage. */
export function useCartHydrated() {
  return useSyncExternalStore(
    (cb) => useCart.persist.onFinishHydration(cb),
    () => useCart.persist.hasHydrated(),
    () => false,
  );
}
