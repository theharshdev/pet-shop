import { NextRequest, NextResponse } from "next/server";
import { COMPANION_PETS } from "@/lib/data";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const species = searchParams.get("species")?.toLowerCase() ?? "all";

  const pets =
    species === "all"
      ? COMPANION_PETS
      : COMPANION_PETS.filter((pet) => pet.species === species);

  return NextResponse.json({ pets, total: pets.length });
}
