"use client";

import React, { useState } from "react";
import { CheckCircle2, ChevronDown, Clock, Mail, MapPin, Phone } from "lucide-react";
import { FAQS } from "@/lib/data";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "Product & Sizing Help",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [responseMsg, setResponseMsg] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setResponseMsg("");
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "contact", ...form }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setResponseMsg(data.error ?? "Unable to send your message.");
        return;
      }
      setStatus("success");
      setResponseMsg(
        `Thank you! Message logged (${data.inquiry.id}). Our studio team replies within one business day.`
      );
      setForm({
        name: "",
        email: "",
        phone: "",
        subject: "Product & Sizing Help",
        message: "",
      });
    } catch {
      setStatus("error");
      setResponseMsg("Connection error. Please try again.");
    }
  }

  return (
    <div className="bg-white">
      <section className="mx-auto max-w-[1440px] px-6 pt-24 pb-16 sm:px-10 lg:px-16 lg:pt-36 lg:pb-20">
        <p className="text-xs font-medium tracking-wide text-neutral-500 uppercase">
          Visit &amp; Connect
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium tracking-[-0.03em] text-neutral-950 sm:text-5xl">
          We&apos;d love to hear from you
        </h1>
        <p className="mt-4 max-w-xl text-base text-neutral-600">
          Questions about hamster enclosure dimensions, nutrition pairings, or upcoming companion visits? Send us a note or stop by either studio.
        </p>
      </section>

      <section className="mx-auto max-w-[1440px] px-6 pt-8 pb-36 sm:px-10 lg:px-16 lg:pb-44">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-20">
          <div className="space-y-6 lg:col-span-5">
            {[
              {
                name: "Bandra West Flagship",
                address: "16th Road, Pali Hill, Bandra West, Mumbai 400050",
                hours: "Tue–Sun · 10:30 AM – 8:00 PM",
                phone: "+91 22 4012 8890",
                email: "mumbai@pawhaus.in",
              },
              {
                name: "Indiranagar Studio & Spa",
                address: "12th Main Road, HAL 2nd Stage, Bengaluru 560038",
                hours: "Wed–Sun · 10:30 AM – 7:30 PM",
                phone: "+91 80 4123 7740",
                email: "bengaluru@pawhaus.in",
              },
            ].map((studio) => (
              <div
                key={studio.name}
                className="rounded-[28px] bg-neutral-50 p-8"
              >
                <h2 className="font-serif text-2xl font-medium tracking-tight text-neutral-950">
                  {studio.name}
                </h2>
                <ul className="mt-5 space-y-3 text-sm text-neutral-600">
                  <li className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-neutral-950" />
                    <span>{studio.address}</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Clock className="h-4 w-4 shrink-0 text-neutral-950" />
                    <span>{studio.hours}</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Phone className="h-4 w-4 shrink-0 text-neutral-950" />
                    <span>{studio.phone}</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Mail className="h-4 w-4 shrink-0 text-neutral-950" />
                    <span>{studio.email}</span>
                  </li>
                </ul>
              </div>
            ))}
          </div>

          <div className="rounded-[32px] border border-neutral-200 bg-white p-8 sm:p-10 lg:col-span-7">
            <h2 className="font-serif text-3xl font-medium tracking-tight text-neutral-950">
              Send a message
            </h2>

            {status === "success" ? (
              <div className="mt-6 rounded-3xl bg-neutral-100 p-6 text-neutral-950">
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="h-5 w-5" />
                  Message Received
                </div>
                <p className="mt-2 text-sm text-neutral-700">{responseMsg}</p>
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="mt-5 rounded-full bg-neutral-950 px-6 py-2.5 text-xs font-medium text-white"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700">
                      Your Name *
                    </label>
                    <input
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-3 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                      placeholder="Siddharth Joshi"
                    />
                  </div>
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
                      placeholder="siddharth@example.in"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700">
                      Phone
                    </label>
                    <input
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-3 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                      placeholder="+91 98110 44321"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700">
                      Topic
                    </label>
                    <select
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-3 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                    >
                      <option>Product &amp; Sizing Help</option>
                      <option>Hamster Habitat Guidance</option>
                      <option>Adoption &amp; Meet &amp; Greet</option>
                      <option>Grooming Spa Appointment</option>
                      <option>Order Support</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700">
                    Message *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="mt-1.5 w-full rounded-2xl border border-neutral-300 bg-neutral-50 px-4 py-3 text-sm outline-none focus:border-neutral-950 focus:bg-white"
                    placeholder="How can our specialists help?"
                  />
                </div>

                {status === "error" && (
                  <p className="text-xs font-medium text-neutral-900">{responseMsg}</p>
                )}

                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="w-full rounded-full bg-neutral-950 px-8 py-3.5 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-60"
                >
                  {status === "loading" ? "Sending..." : "Send Message"}
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mx-auto mt-36 max-w-3xl">
          <h2 className="text-center font-serif text-3xl font-medium tracking-tight text-neutral-950">
            Frequently asked questions
          </h2>
          <div className="mt-10 space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.question}
                  className="overflow-hidden rounded-3xl border border-neutral-200 bg-white"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-7 py-5 text-left"
                  >
                    <span className="text-sm font-semibold text-neutral-950">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-neutral-500 transition ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-neutral-100 px-7 py-5 text-sm leading-relaxed text-neutral-600">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
