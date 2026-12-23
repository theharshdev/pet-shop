import { NextRequest, NextResponse } from "next/server";
import { appendToCollection } from "@/lib/storage";
import type { InquiryRecord } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { kind, name, email, phone, petName, subject, message } = body ?? {};

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return NextResponse.json(
        { error: "Name, email, and message are required." },
        { status: 400 }
      );
    }

    const inquiry: InquiryRecord = {
      id: `INQ-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      kind: kind === "adoption" ? "adoption" : "contact",
      name: name.trim(),
      email: email.trim(),
      phone: (phone ?? "").trim(),
      petName: petName ? String(petName).trim() : undefined,
      subject: (subject ?? "General Inquiry").trim(),
      message: message.trim(),
      status: "Received",
    };

    await appendToCollection("inquiries.json", inquiry);

    return NextResponse.json({ inquiry }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to send your message right now." },
      { status: 500 }
    );
  }
}
