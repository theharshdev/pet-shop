import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { PRODUCTS_FILE, getProducts } from "@/lib/catalog";
import { writeCollection } from "@/lib/storage";
import type { Product } from "@/lib/types";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const products = await getProducts();
    const existing = products.find((p) => p.id === id);

    if (!existing) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const updated: Product = {
      ...existing,
      name: typeof body?.name === "string" && body.name.trim() ? body.name.trim() : existing.name,
      subtitle:
        typeof body?.subtitle === "string" ? body.subtitle.trim() : existing.subtitle,
      category:
        body?.category === "dogs" ||
        body?.category === "cats" ||
        body?.category === "hamsters"
          ? body.category
          : existing.category,
      type:
        body?.type === "nutrition" ||
        body?.type === "beds-habitats" ||
        body?.type === "toys" ||
        body?.type === "accessories" ||
        body?.type === "grooming"
          ? body.type
          : existing.type,
      price:
        body?.price !== undefined && Number(body.price) > 0
          ? Math.round(Number(body.price))
          : existing.price,
      compareAtPrice:
        body?.compareAtPrice === "" || body?.compareAtPrice === null
          ? undefined
          : body?.compareAtPrice !== undefined && Number(body.compareAtPrice) > 0
          ? Math.round(Number(body.compareAtPrice))
          : existing.compareAtPrice,
      badge:
        body?.badge !== undefined
          ? String(body.badge).trim() || undefined
          : existing.badge,
      image:
        typeof body?.image === "string" && body.image.trim()
          ? body.image.trim()
          : existing.image,
      description:
        typeof body?.description === "string" && body.description.trim()
          ? body.description.trim()
          : existing.description,
      inStock:
        typeof body?.inStock === "boolean" ? body.inStock : existing.inStock,
      featured:
        typeof body?.featured === "boolean" ? body.featured : existing.featured,
      variants:
        typeof body?.variants === "string"
          ? body.variants
              .split(",")
              .map((v: string) => v.trim())
              .filter(Boolean)
          : Array.isArray(body?.variants)
          ? body.variants
          : existing.variants,
    };

    const next = products.map((p) => (p.id === id ? updated : p));
    await writeCollection(PRODUCTS_FILE, next);
    return NextResponse.json({ product: updated });
  } catch {
    return NextResponse.json(
      { error: "Unable to update product." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const { id } = await context.params;
  const products = await getProducts();
  const next = products.filter((p) => p.id !== id);
  if (next.length === products.length) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  await writeCollection(PRODUCTS_FILE, next);
  return NextResponse.json({ deleted: true });
}
