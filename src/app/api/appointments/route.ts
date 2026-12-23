import { NextRequest, NextResponse } from "next/server";
import { SERVICE_PACKAGES } from "@/lib/data";
import { appendToCollection } from "@/lib/storage";
import type { AppointmentRecord, PetCategory } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      serviceId,
      petName,
      species,
      ownerName,
      email,
      phone,
      preferredDate,
      preferredTime,
      notes,
    } = body ?? {};

    if (!serviceId || !petName?.trim() || !ownerName?.trim() || !email?.trim() || !preferredDate) {
      return NextResponse.json(
        { error: "Please fill in all required booking fields." },
        { status: 400 }
      );
    }

    const service = SERVICE_PACKAGES.find((s) => s.id === serviceId);
    if (!service) {
      return NextResponse.json(
        { error: "Selected service could not be found." },
        { status: 404 }
      );
    }

    const validSpecies: PetCategory =
      species === "cats" || species === "hamsters" ? species : "dogs";

    const appointment: AppointmentRecord = {
      id: `APT-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      serviceId: service.id,
      serviceTitle: service.title,
      petName: petName.trim(),
      species: validSpecies,
      ownerName: ownerName.trim(),
      email: email.trim(),
      phone: (phone ?? "").trim(),
      preferredDate,
      preferredTime: preferredTime || "11:00 AM",
      notes: (notes ?? "").trim(),
      status: "Scheduled",
    };

    await appendToCollection("appointments.json", appointment);

    return NextResponse.json({ appointment }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Could not schedule appointment. Please try again." },
      { status: 500 }
    );
  }
}
