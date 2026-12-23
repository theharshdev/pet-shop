import { NextRequest, NextResponse } from "next/server";
import { getProducts } from "@/lib/catalog";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category")?.toLowerCase() ?? "all";
  const type = searchParams.get("type")?.toLowerCase() ?? "all";
  const q = searchParams.get("q")?.trim().toLowerCase() ?? "";
  const sort = searchParams.get("sort") ?? "featured";
  const featured = searchParams.get("featured");

  let results = [...(await getProducts())];

  if (category !== "all") {
    results = results.filter((p) => p.category === category);
  }

  if (type !== "all") {
    results = results.filter((p) => p.type === type);
  }

  if (featured === "true") {
    results = results.filter((p) => p.featured);
  }

  if (q) {
    results = results.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }

  switch (sort) {
    case "price-asc":
      results.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      results.sort((a, b) => b.price - a.price);
      break;
    case "rating":
      results.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
      break;
    default:
      results.sort((a, b) => Number(b.featured) - Number(a.featured));
      break;
  }

  return NextResponse.json({ products: results, total: results.length });
}
