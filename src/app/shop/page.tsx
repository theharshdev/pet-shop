import { Suspense } from "react";
import { getProducts } from "@/lib/catalog";
import { ShopClient } from "@/components/ShopClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Shop — Pawhaus Provisions",
  description:
    "Browse organic nutrition, orthopedic beds, sculptural cat trees, and ethical glass hamster habitats.",
};

export default async function ShopPage() {
  const products = await getProducts();
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-6 py-24 text-center text-sm text-neutral-500">
          Loading collection...
        </div>
      }
    >
      <ShopClient initialProducts={products} />
    </Suspense>
  );
}
