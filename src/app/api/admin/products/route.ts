import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { PRODUCTS_FILE, getProducts, slugify } from "@/lib/catalog";
import { writeCollection } from "@/lib/storage";
import type { PetCategory, Product, ProductType } from "@/lib/types";

const VALID_CATEGORIES: PetCategory[] = ["dogs", "cats", "hamsters"];
const VALID_TYPES: ProductType[] = [
  "nutrition",
  "beds-habitats",
  "toys",
  "accessories",
  "grooming",
];

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  const products = await getProducts();
  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const subtitle = typeof body?.subtitle === "string" ? body.subtitle.trim() : "";
    const price = Number(body?.price);

    if (!name || !Number.isFinite(price) || price <= 0) {
      return NextResponse.json(
        { error: "Product name and valid positive price are required." },
        { status: 400 }
      );
    }

    const products = await getProducts();
    const category: PetCategory = VALID_CATEGORIES.includes(body?.category)
      ? body.category
      : "dogs";
    const type: ProductType = VALID_TYPES.includes(body?.type)
      ? body.type
      : "accessories";

    const baseSlug = slugify(body?.slug || name);
    let slug = baseSlug || `product-${Date.now()}`;
    if (products.some((p) => p.slug === slug)) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const variants = Array.isArray(body?.variants)
      ? body.variants.map((v: unknown) => String(v).trim()).filter(Boolean)
      : typeof body?.variants === "string"
      ? body.variants
          .split(",")
          .map((v: string) => v.trim())
          .filter(Boolean)
      : ["Standard"];

    const highlights = Array.isArray(body?.highlights)
      ? body.highlights.map((h: unknown) => String(h).trim()).filter(Boolean)
      : typeof body?.highlights === "string"
      ? body.highlights
          .split("\n")
          .map((h: string) => h.trim())
          .filter(Boolean)
      : ["Thoughtfully designed for pet wellness"];

    const product: Product = {
      id: `${category.slice(0, 3)}-${Date.now().toString().slice(-5)}`,
      slug,
      name,
      subtitle: subtitle || "Curated Pawhaus essential",
      category,
      type,
      price: Math.round(price),
      compareAtPrice:
        body?.compareAtPrice && Number(body.compareAtPrice) > price
          ? Math.round(Number(body.compareAtPrice))
          : undefined,
      rating: 5.0,
      reviewCount: 0,
      image:
        typeof body?.image === "string" && body.image.trim()
          ? body.image.trim()
          : category === "cats"
          ? "/images/product-cat-bowl.jpg"
          : category === "hamsters"
          ? "/images/product-hamster-habitat.jpg"
          : "/images/product-dog-bed.jpg",
      badge:
        typeof body?.badge === "string" && body.badge.trim()
          ? body.badge.trim()
          : undefined,
      featured: Boolean(body?.featured),
      inStock: body?.inStock !== false,
      variants: variants.length > 0 ? variants : ["Standard"],
      description:
        typeof body?.description === "string" && body.description.trim()
          ? body.description.trim()
          : subtitle || name,
      highlights: highlights.length > 0 ? highlights : ["Curated by Pawhaus India"],
      materialsOrIngredients:
        typeof body?.materialsOrIngredients === "string" &&
        body.materialsOrIngredients.trim()
          ? body.materialsOrIngredients.trim()
          : "Responsibly sourced natural materials.",
      careInstructions:
        typeof body?.careInstructions === "string" && body.careInstructions.trim()
          ? body.careInstructions.trim()
          : "Wipe clean gently and keep dry.",
      dimensions:
        typeof body?.dimensions === "string" && body.dimensions.trim()
          ? body.dimensions.trim()
          : "Standard sizing",
    };

    await writeCollection(PRODUCTS_FILE, [product, ...products]);
    return NextResponse.json({ product }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to create product." },
      { status: 500 }
    );
  }
}
