import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";

const MERCHANT_UPI_ID = "pawhaus.india@icici";
const MERCHANT_NAME = "Pawhaus India";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const rawAmount = Number(searchParams.get("amount") ?? "0");
    const note = (searchParams.get("note") ?? "Pawhaus Order").slice(0, 48);

    const amount = Number.isFinite(rawAmount) && rawAmount > 0 ? rawAmount : 0;
    const params = new URLSearchParams({
      pa: MERCHANT_UPI_ID,
      pn: MERCHANT_NAME,
      cu: "INR",
      tn: note,
    });
    if (amount > 0) {
      params.set("am", amount.toFixed(2));
    }

    const upiUri = `upi://pay?${params.toString()}`;
    const qrDataUrl = await QRCode.toDataURL(upiUri, {
      width: 320,
      margin: 2,
      color: {
        dark: "#0a0a0a",
        light: "#ffffff",
      },
    });

    return NextResponse.json({
      merchantUpiId: MERCHANT_UPI_ID,
      merchantName: MERCHANT_NAME,
      amount,
      upiUri,
      qrDataUrl,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to generate UPI QR code." },
      { status: 500 }
    );
  }
}
