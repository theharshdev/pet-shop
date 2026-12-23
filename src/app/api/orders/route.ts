import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getProducts } from "@/lib/catalog";
import { FLAT_SHIPPING_FEE, FREE_SHIPPING_THRESHOLD } from "@/lib/format";
import { appendToCollection, readCollection } from "@/lib/storage";
import type { CartItem, OrderRecord } from "@/lib/types";

export async function GET() {
  const orders = await readCollection<OrderRecord>("orders.json");
  return NextResponse.json({ count: orders.length });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const customer = body?.customer;
    const rawItems = Array.isArray(body?.items) ? body.items : [];
    const promoCode =
      typeof body?.promoCode === "string"
        ? body.promoCode.trim().toUpperCase()
        : "";
    const upiRef =
      typeof body?.upiRef === "string" ? body.upiRef.trim().slice(0, 40) : "";
    const currentUser = await getCurrentUser();

    if (
      !customer?.fullName?.trim() ||
      !customer?.email?.trim() ||
      !customer?.address?.trim() ||
      !customer?.city?.trim()
    ) {
      return NextResponse.json(
        { error: "Please complete all required shipping details." },
        { status: 400 }
      );
    }

    if (rawItems.length === 0) {
      return NextResponse.json(
        { error: "Your shopping bag is empty." },
        { status: 400 }
      );
    }

    // Re-price every line item server-side against the live catalog
    const catalog = await getProducts();
    const verifiedItems: CartItem[] = [];
    for (const item of rawItems) {
      const product = catalog.find((p) => p.id === item.productId);
      if (!product) continue;
      const quantity = Math.max(1, Math.min(20, Math.floor(Number(item.quantity) || 1)));
      verifiedItems.push({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        category: product.category,
        image: product.image,
        variant:
          typeof item.variant === "string" && item.variant.trim()
            ? item.variant
            : product.variants[0],
        price: product.price,
        quantity,
      });
    }

    if (verifiedItems.length === 0) {
      return NextResponse.json(
        { error: "No valid products found in your order." },
        { status: 400 }
      );
    }

    const subtotal = verifiedItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const discount = promoCode === "PAW15" ? Number((subtotal * 0.15).toFixed(2)) : 0;
    const discountedSubtotal = subtotal - discount;
    const shipping = discountedSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
    const total = Number((discountedSubtotal + shipping).toFixed(2));

    const order: OrderRecord = {
      id: `PH-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`,
      createdAt: new Date().toISOString(),
      userId: currentUser?.id,
      customer: {
        fullName: customer.fullName.trim(),
        email: customer.email.trim(),
        phone: (customer.phone ?? "").trim(),
        address: customer.address.trim(),
        city: customer.city.trim(),
        postalCode: (customer.postalCode ?? "").trim(),
        country: (customer.country ?? "India").trim(),
      },
      paymentMode: "UPI",
      upiRef: upiRef || undefined,
      items: verifiedItems,
      subtotal,
      discount,
      shipping,
      total,
      promoCode: discount > 0 ? promoCode : undefined,
      status: "Confirmed",
    };

    await appendToCollection("orders.json", order);

    return NextResponse.json({ order }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to process your order right now." },
      { status: 500 }
    );
  }
}
