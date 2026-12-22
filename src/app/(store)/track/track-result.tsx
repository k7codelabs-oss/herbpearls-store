"use client";

import { OrderDetails, OrderProgress } from "@/components/order/order-summary";
import { TrackForm } from "./track-form";

export function TrackResult() {
  return (
    <TrackForm>
      {(state) =>
        state.status === "found" && (
          <section className="mt-10 animate-fade-up space-y-8" aria-live="polite" aria-label="Order status">
            <OrderProgress status={state.order.status} events={state.order.events} />
            <OrderDetails order={{ ...state.order, phone: "" }} />
          </section>
        )
      }
    </TrackForm>
  );
}
