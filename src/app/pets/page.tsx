import { Suspense } from "react";
import { COMPANION_PETS } from "@/lib/data";
import { PetsClient } from "@/components/PetsClient";

export const metadata = {
  title: "Adopt a Companion — Pawhaus",
  description:
    "Meet health-checked, hand-socialized dogs, cats, and hamsters ready for loving homes.",
};

export default function PetsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-6 py-24 text-center text-sm text-neutral-500">
          Loading companions...
        </div>
      }
    >
      <PetsClient initialPets={COMPANION_PETS} />
    </Suspense>
  );
}
