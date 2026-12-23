import { Suspense } from "react";
import { PRODUCTS } from "@/lib/data";
import { ShopClient } from "@/components/ShopClient";

export const metadata = {
  title: "Shop — Pawhaus Provisions",
  description:
    "Browse organic nutrition, orthopedic beds, sculptural cat trees, and ethical glass hamster habitats.",
};

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-6 py-24 text-center text-sm text-neutral-500">
          Loading collection...
        </div>
      }
    >
      <ShopClient initialProducts={PRODUCTS} />
    </Suspense>
  );
}
