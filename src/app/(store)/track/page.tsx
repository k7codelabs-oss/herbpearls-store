import type { Metadata } from "next";
import { TrackResult } from "./track-result";

export const metadata: Metadata = {
  title: "Track your order",
  description: "Check the status of your Herbpearls Remedies order.",
};

export default function TrackPage() {
  return (
    <div className="container-page max-w-5xl py-12 md:py-16">
      <header className="mb-10 space-y-4">
        <p className="eyebrow">Orders</p>
        <h1 className="text-4xl sm:text-5xl">Track your order</h1>
        <p className="text-lg text-ink-soft">Enter your order number and the mobile number you checked out with.</p>
      </header>
      <TrackResult />
    </div>
  );
}
