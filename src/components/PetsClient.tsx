"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Heart, MapPin, ShieldCheck, X } from "lucide-react";
import { formatINR } from "@/lib/format";
import type { CompanionPet } from "@/lib/types";

const SPECIES_TABS = [
  { id: "all", label: "All Companions" },
  { id: "dogs", label: "Dogs" },
  { id: "cats", label: "Cats" },
  { id: "hamsters", label: "Hamsters" },
];

export function PetsClient({ initialPets }: { initialPets: CompanionPet[] }) {
  const searchParams = useSearchParams();
  const initialSpecies = searchParams.get("species") ?? "all";

  const [species, setSpecies] = useState(initialSpecies);
  const [pets, setPets] = useState<CompanionPet[]>(initialPets);
  const [selectedPet, setSelectedPet] = useState<CompanionPet | null>(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [submitState, setSubmitState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    const param = searchParams.get("species") ?? "all";
    setSpecies(param);
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    async function load() {
      const res = await fetch(`/api/pets?species=${species}`);
      const data = await res.json();
      if (active && Array.isArray(data.pets)) {
        setPets(data.pets);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [species]);

  async function handleInquiry(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedPet) return;
    setSubmitState("loading");
    setFeedback("");

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "adoption",
          name: form.name,
          email: form.email,
          phone: form.phone,
          petName: selectedPet.name,
          subject: `Meet & Greet Request: ${selectedPet.name}`,
          message:
            form.message ||
            `I would love to arrange a calm meet & greet with ${selectedPet.name}.`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitState("error");
        setFeedback(data.error ?? "Unable to send request.");
        return;
      }
      setSubmitState("success");
      setFeedback(`Request received (${data.inquiry.id}). Our studio coordinator will reach out within 24 hours.`);
      setForm({ name: "", email: "", phone: "", message: "" });
    } catch {
      setSubmitState("error");
      setFeedback("Connection error. Please try again.");
    }
  }

  return (
    <div className="bg-white">
      <section className="mx-auto max-w-[1440px] px-6 pt-24 pb-16 sm:px-10 lg:px-16 lg:pt-32 lg:pb-20">
        <p className="text-xs font-medium tracking-wide text-neutral-500 uppercase">
          Ethical Companionship
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium tracking-[-0.03em] text-neutral-950 sm:text-5xl">
          Meet our dogs, cats &amp; hamsters
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-neutral-600">
          Every companion in our Mumbai and Bengaluru studios receives daily socialization, veterinary screening, and spacious housing.
        </p>

        <div className="mt-14 flex flex-wrap gap-2.5">
          {SPECIES_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSpecies(tab.id)}
              className={`rounded-full px-5 py-2.5 text-sm font-medium transition ${
                species === tab.id
                  ? "bg-neutral-950 text-white"
                  : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200 hover:text-neutral-950"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-6 pt-8 pb-36 sm:px-10 lg:px-16 lg:pb-44">
        <div className="grid grid-cols-1 gap-x-10 gap-y-20 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-14 lg:gap-y-24">
          {pets.map((pet) => (
            <article key={pet.id} className="group flex flex-col">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] bg-neutral-100">
                <img
                  src={pet.image}
                  alt={pet.name}
                  className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
                />
                <span className="absolute top-4 left-4 rounded-full bg-white/95 px-3.5 py-1 text-[11px] font-medium text-neutral-900 capitalize backdrop-blur-xs">
                  {pet.species}
                </span>
                {pet.vaccinated && (
                  <span className="absolute top-4 right-4 inline-flex items-center gap-1 rounded-full bg-neutral-950/90 px-3 py-1 text-[11px] font-medium text-white">
                    <ShieldCheck className="h-3 w-3" />
                    Vet Checked
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col px-1 pt-6">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-serif text-2xl font-medium tracking-tight text-neutral-950">
                    {pet.name}
                  </h2>
                  <span className="text-sm font-semibold text-neutral-900">
                    {formatINR(pet.fee)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-neutral-500">
                  {pet.breed} · {pet.age} · {pet.gender}
                </p>

                <p className="mt-3 text-sm leading-relaxed text-neutral-600">
                  {pet.summary}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {pet.temperament.map((trait) => (
                    <span
                      key={trait}
                      className="rounded-full bg-neutral-100 px-3 py-1 text-[11px] font-medium text-neutral-700"
                    >
                      {trait}
                    </span>
                  ))}
                </div>

                <div className="mt-auto pt-6">
                  <p className="flex items-center gap-1.5 text-xs text-neutral-500">
                    <MapPin className="h-3.5 w-3.5" />
                    {pet.location}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPet(pet);
                      setSubmitState("idle");
                      setFeedback("");
                    }}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-neutral-950 px-5 py-3 text-sm font-medium text-white transition hover:bg-neutral-800"
                  >
                    <Heart className="h-4 w-4" />
                    Book Meet &amp; Greet
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {selectedPet && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setSelectedPet(null)}
            className="fixed inset-0 bg-neutral-950/40 backdrop-blur-xs"
          />
          <div className="relative z-10 w-full max-w-lg rounded-[32px] bg-white p-8 shadow-2xl">
            <button
              type="button"
              onClick={() => setSelectedPet(null)}
              aria-label="Close modal"
              className="absolute top-6 right-6 rounded-full p-2 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-950"
            >
              <X className="h-5 w-5" />
            </button>

            <p className="text-xs font-medium tracking-wide text-neutral-500 uppercase">
              Adoption Inquiry
            </p>
            <h2 className="mt-1 font-serif text-3xl font-medium tracking-tight text-neutral-950">
              Meet {selectedPet.name}
            </h2>
            <p className="mt-1.5 text-sm text-neutral-500">
              {selectedPet.breed} · {selectedPet.idealHome}
            </p>

            {submitState === "success" ? (
              <div className="mt-6 rounded-3xl bg-neutral-100 p-6 text-neutral-950">
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="h-5 w-5" />
                  Meet &amp; Greet Requested
                </div>
                <p className="mt-2 text-sm text-neutral-700">{feedback}</p>
                <button
                  type="button"
                  onClick={() => setSelectedPet(null)}
                  className="mt-5 rounded-full bg-neutral-950 px-6 py-2.5 text-xs font-medium text-white"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleInquiry} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-700">
                    Your Name *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-3 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                    placeholder="Aarav Mehta"
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-3 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                      placeholder="aarav@example.in"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700">
                      Phone
                    </label>
                    <input
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-3 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                      placeholder="+91 98200 12345"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-neutral-700">
                    Tell us about your home *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-3 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                    placeholder={`Share a note about your space and why ${selectedPet.name} caught your eye...`}
                  />
                </div>
                {submitState === "error" && (
                  <p className="text-xs font-medium text-neutral-900">{feedback}</p>
                )}
                <button
                  type="submit"
                  disabled={submitState === "loading"}
                  className="w-full rounded-full bg-neutral-950 px-6 py-3.5 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-60"
                >
                  {submitState === "loading" ? "Sending..." : "Submit Request"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
