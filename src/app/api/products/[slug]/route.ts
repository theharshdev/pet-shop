import { NextResponse } from "next/server";
import { getProducts } from "@/lib/catalog";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const products = await getProducts();
  const product = products.find((p) => p.slug === slug);

  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  const related = products
    .filter((p) => p.id !== product.id && (p.category === product.category || p.featured))
    .slice(0, 4);

  return NextResponse.json({ product, related });
}
