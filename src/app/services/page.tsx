"use client";

import React, { useState } from "react";
import { Calendar, Check, CheckCircle2, Clock } from "lucide-react";
import { SERVICE_PACKAGES } from "@/lib/data";
import { formatINR } from "@/lib/format";

export default function ServicesPage() {
  const [form, setForm] = useState({
    serviceId: SERVICE_PACKAGES[0].id,
    petName: "",
    species: "dogs",
    ownerName: "",
    email: "",
    phone: "",
    preferredDate: "",
    preferredTime: "11:00 AM",
    notes: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [confirmation, setConfirmation] = useState<{
    id: string;
    serviceTitle: string;
    preferredDate: string;
    preferredTime: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setErrorMsg(data.error ?? "Unable to confirm appointment.");
        return;
      }
      setStatus("success");
      setConfirmation(data.appointment);
      setForm({
        ...form,
        petName: "",
        ownerName: "",
        email: "",
        phone: "",
        preferredDate: "",
        notes: "",
      });
    } catch {
      setStatus("error");
      setErrorMsg("Network error. Please try again.");
    }
  }

  return (
    <div className="bg-white">
      <section className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-16 px-6 pt-24 pb-24 sm:px-10 lg:grid-cols-12 lg:gap-24 lg:px-16 lg:pt-36 lg:pb-32">
        <div className="lg:col-span-6">
          <p className="text-xs font-medium tracking-wide text-neutral-500 uppercase">
            Spa &amp; Specialist Care
          </p>
          <h1 className="mt-3 font-serif text-4xl font-medium tracking-[-0.03em] text-neutral-950 sm:text-5xl">
            Unhurried grooming, nutrition &amp; habitat design.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-neutral-600">
            Our sound-dampened suites welcome one companion at a time — zero loud cage banks, zero harsh detergents, only calm botanical care in Mumbai and Bengaluru.
          </p>
        </div>
        <div className="overflow-hidden rounded-[32px] bg-neutral-100 lg:col-span-6">
          <img
            src="/images/services-grooming.jpg"
            alt="Calm monochrome pet grooming session"
            className="aspect-[4/3] w-full object-cover"
          />
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-6 pb-32 sm:px-10 lg:px-16 lg:pb-40">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:gap-14">
          {SERVICE_PACKAGES.map((svc) => (
            <article
              key={svc.id}
              className={`flex flex-col rounded-[32px] border p-10 transition ${
                svc.popular
                  ? "border-neutral-950 bg-neutral-950 text-white"
                  : "border-neutral-200 bg-neutral-50 text-neutral-950"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span
                    className={`inline-block rounded-full px-3.5 py-1 text-[11px] font-medium ${
                      svc.popular
                        ? "bg-white/15 text-neutral-100"
                        : "bg-white text-neutral-700 ring-1 ring-neutral-200"
                    }`}
                  >
                    {svc.species}
                  </span>
                  <h2 className="mt-5 font-serif text-2xl font-medium tracking-tight">
                    {svc.title}
                  </h2>
                </div>
                <div className="text-right">
                  <span className="font-serif text-3xl font-medium">
                    {formatINR(svc.price)}
                  </span>
                  <p
                    className={`mt-1 flex items-center justify-end gap-1 text-xs ${
                      svc.popular ? "text-neutral-400" : "text-neutral-500"
                    }`}
                  >
                    <Clock className="h-3.5 w-3.5" />
                    {svc.duration}
                  </p>
                </div>
              </div>

              <p
                className={`mt-4 text-sm leading-relaxed ${
                  svc.popular ? "text-neutral-300" : "text-neutral-600"
                }`}
              >
                {svc.summary}
              </p>

              <ul className="mt-7 space-y-3">
                {svc.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-3 text-sm">
                    <Check
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        svc.popular ? "text-white" : "text-neutral-950"
                      }`}
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => {
                  setForm({ ...form, serviceId: svc.id });
                  document
                    .getElementById("book-appointment")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                className={`mt-10 w-full rounded-full px-6 py-3.5 text-sm font-medium transition ${
                  svc.popular
                    ? "bg-white text-neutral-950 hover:bg-neutral-200"
                    : "bg-neutral-950 text-white hover:bg-neutral-800"
                }`}
              >
                Select Service
              </button>
            </article>
          ))}
        </div>
      </section>

      <section
        id="book-appointment"
        className="border-t border-neutral-200 bg-neutral-50/50 py-32 lg:py-40"
      >
        <div className="mx-auto max-w-3xl px-6 sm:px-10">
          <div className="rounded-[40px] border border-neutral-200 bg-white p-10 sm:p-16">
            <div className="flex items-center gap-2 text-xs font-medium tracking-wide text-neutral-500 uppercase">
              <Calendar className="h-4 w-4" />
              Reserve a Session
            </div>
            <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-neutral-950">
              Book your visit
            </h2>

            {status === "success" && confirmation ? (
              <div className="mt-8 rounded-3xl bg-neutral-100 p-7 text-neutral-950">
                <div className="flex items-center gap-2 text-lg font-semibold">
                  <CheckCircle2 className="h-5 w-5" />
                  Appointment Confirmed
                </div>
                <p className="mt-2 text-sm text-neutral-700">
                  Reference <strong>{confirmation.id}</strong> —{" "}
                  {confirmation.serviceTitle} scheduled for{" "}
                  <strong>{confirmation.preferredDate}</strong> at{" "}
                  <strong>{confirmation.preferredTime}</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="mt-6 rounded-full bg-neutral-950 px-6 py-2.5 text-xs font-medium text-white"
                >
                  Book Another Session
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700">
                      Service Package *
                    </label>
                    <select
                      value={form.serviceId}
                      onChange={(e) => setForm({ ...form, serviceId: e.target.value })}
                      className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-3 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                    >
                      {SERVICE_PACKAGES.map((svc) => (
                        <option key={svc.id} value={svc.id}>
                          {svc.title} ({formatINR(svc.price)})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-700">
                      Companion Type *
                    </label>
                    <select
                      value={form.species}
                      onChange={(e) => setForm({ ...form, species: e.target.value })}
                      className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-3 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                    >
                      <option value="dogs">Dog</option>
                      <option value="cats">Cat</option>
                      <option value="hamsters">Hamster</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700">
                      Pet&apos;s Name *
                    </label>
                    <input
                      required
                      value={form.petName}
                      onChange={(e) => setForm({ ...form, petName: e.target.value })}
                      className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-3 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                      placeholder="Barfi"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700">
                      Your Name *
                    </label>
                    <input
                      required
                      value={form.ownerName}
                      onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                      className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-3 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                      placeholder="Priya Verma"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-3 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                      placeholder="priya@example.in"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700">
                      Phone Number
                    </label>
                    <input
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-3 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                      placeholder="+91 98450 67890"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700">
                      Preferred Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={form.preferredDate}
                      onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
                      className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-3 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700">
                      Preferred Time
                    </label>
                    <select
                      value={form.preferredTime}
                      onChange={(e) => setForm({ ...form, preferredTime: e.target.value })}
                      className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-3 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                    >
                      <option>10:30 AM</option>
                      <option>12:00 PM</option>
                      <option>2:30 PM</option>
                      <option>4:00 PM</option>
                      <option>5:30 PM</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700">
                    Care Notes or Sensitivities
                  </label>
                  <textarea
                    rows={3}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-3 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                    placeholder="Allergies, shyness around dryers, enclosure measurements..."
                  />
                </div>

                {status === "error" && (
                  <p className="text-xs font-medium text-neutral-900">{errorMsg}</p>
                )}

                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="w-full rounded-full bg-neutral-950 px-8 py-3.5 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-60"
                >
                  {status === "loading" ? "Confirming..." : "Confirm Reservation"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
