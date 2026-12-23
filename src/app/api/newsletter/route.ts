import { NextRequest, NextResponse } from "next/server";
import { appendToCollection, readCollection } from "@/lib/storage";

interface Subscriber {
  email: string;
  subscribedAt: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!email || !email.includes("@") || !email.includes(".")) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const existing = await readCollection<Subscriber>("newsletter.json");
    if (existing.some((entry) => entry.email === email)) {
      return NextResponse.json({
        message: "You're already on our list — enjoy 15% off with code PAW15.",
        alreadySubscribed: true,
      });
    }

    await appendToCollection<Subscriber>("newsletter.json", {
      email,
      subscribedAt: new Date().toISOString(),
    });

    return NextResponse.json(
      {
        message: "Welcome to Pawhaus! Use code PAW15 for 15% off your first order.",
        alreadySubscribed: false,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to subscribe right now." },
      { status: 500 }
    );
  }
}
