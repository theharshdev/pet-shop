import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  HeartHandshake,
  Leaf,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import {
  CATEGORIES,
  COMPANION_PETS,
  SERVICE_PACKAGES,
  TESTIMONIALS,
} from "@/lib/data";
import { getProducts } from "@/lib/catalog";
import { formatINR } from "@/lib/format";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = await getProducts();
  const featuredProducts = products.filter((p) => p.featured).slice(0, 6);
  const featuredPets = [
    COMPANION_PETS.find((p) => p.species === "dogs")!,
    COMPANION_PETS.find((p) => p.species === "cats")!,
    COMPANION_PETS.find((p) => p.species === "hamsters")!,
  ];

  return (
    <div className="bg-white">
      {/* Centered Google-UI Spacious Hero */}
      <section className="mx-auto max-w-[1440px] px-6 pt-28 pb-24 sm:px-10 lg:px-16 lg:pt-40 lg:pb-36">
        <div className="mx-auto max-w-4xl text-center">
          <span className="inline-flex items-center rounded-full bg-neutral-100 px-5 py-2 text-xs font-medium tracking-wide text-neutral-600">
            Dogs · Cats · Hamsters · Crafted in India
          </span>

          <h1 className="mt-10 font-serif text-5xl font-medium leading-[1.06] tracking-[-0.04em] text-neutral-950 sm:text-6xl lg:text-[78px]">
            Calm essentials for modern life with pets.
          </h1>

          <p className="mx-auto mt-8 max-w-xl text-base leading-8 text-neutral-500 sm:text-lg">
            Orthopedic rest, small-batch Indian nutrition, sculptural perches, and spacious glass habitats — thoughtfully designed for your home.
          </p>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2.5 rounded-full bg-neutral-950 px-9 py-4 text-sm font-medium text-white transition hover:bg-neutral-800"
            >
              Shop Collection
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/pets"
              className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-9 py-4 text-sm font-medium text-neutral-900 transition hover:bg-neutral-100"
            >
              Meet Our Companions
            </Link>
          </div>
        </div>

        <div className="mt-24 overflow-hidden rounded-[36px] bg-neutral-100 lg:mt-28 lg:rounded-[48px]">
          <img
            src="/images/hero-editorial.jpg"
            alt="Serene golden retriever portrait representing Pawhaus"
            className="aspect-[16/9] w-full object-cover object-center lg:aspect-[21/9]"
          />
        </div>
      </section>

      {/* Minimal Value Pillars */}
      <section className="border-y border-neutral-200/80 bg-neutral-50/50">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-12 px-6 py-20 sm:grid-cols-2 sm:px-10 lg:grid-cols-4 lg:gap-16 lg:px-16 lg:py-24">
          {[
            {
              icon: Leaf,
              title: "Clean & Organic",
              desc: "Vet-formulated recipes with zero artificial fillers.",
            },
            {
              icon: ShieldCheck,
              title: "Welfare First",
              desc: "Spacious habitats engineered for Indian climates.",
            },
            {
              icon: Truck,
              title: "Pan-India Shipping",
              desc: "Complimentary insured delivery above ₹2,999.",
            },
            {
              icon: HeartHandshake,
              title: "Dedicated Care",
              desc: "Nutrition & habitat guidance with every order.",
            },
          ].map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="flex flex-col gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-neutral-950 ring-1 ring-neutral-200">
                  <Icon className="h-[18px] w-[18px]" />
                </div>
                <h2 className="text-sm font-semibold text-neutral-950">
                  {pillar.title}
                </h2>
                <p className="text-sm leading-relaxed text-neutral-500">
                  {pillar.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Shop by Companion */}
      <section className="mx-auto max-w-[1440px] px-6 py-32 sm:px-10 lg:px-16 lg:py-44">
        <div className="flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium tracking-wider text-neutral-400 uppercase">
              Departments
            </p>
            <h2 className="mt-3 font-serif text-4xl font-medium tracking-[-0.03em] text-neutral-950 sm:text-5xl">
              Shop by companion
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-full border border-neutral-300 px-6 py-3 text-sm font-medium text-neutral-900 transition hover:bg-neutral-100"
          >
            View all
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-20 grid grid-cols-1 gap-12 md:grid-cols-3 lg:gap-14">
          {CATEGORIES.map((category) => (
            <Link key={category.id} href={category.href} className="group block">
              <div className="overflow-hidden rounded-[32px] bg-neutral-100">
                <img
                  src={category.image}
                  alt={category.name}
                  className="aspect-[4/5] w-full object-cover transition duration-700 ease-out group-hover:scale-105"
                />
              </div>
              <div className="flex items-start justify-between gap-4 px-1 pt-6">
                <div>
                  <h3 className="font-serif text-2xl font-medium tracking-tight text-neutral-950">
                    {category.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-neutral-500">
                    {category.tagline}
                  </p>
                </div>
                <span className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-neutral-200 text-neutral-900 transition group-hover:border-neutral-950 group-hover:bg-neutral-950 group-hover:text-white">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Essentials */}
      <section className="border-t border-neutral-200/80 bg-neutral-50/40 py-32 lg:py-44">
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-16">
          <div className="flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium tracking-wider text-neutral-400 uppercase">
                Signature Edit
              </p>
              <h2 className="mt-3 font-serif text-4xl font-medium tracking-[-0.03em] text-neutral-950 sm:text-5xl">
                Most-loved essentials
              </h2>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {[
                { label: "Dogs", href: "/shop?category=dogs" },
                { label: "Cats", href: "/shop?category=cats" },
                { label: "Hamsters", href: "/shop?category=hamsters" },
              ].map((pill) => (
                <Link
                  key={pill.label}
                  href={pill.href}
                  className="rounded-full border border-neutral-300 bg-white px-6 py-2.5 text-xs font-medium text-neutral-800 transition hover:bg-neutral-950 hover:text-white"
                >
                  {pill.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-20 grid grid-cols-1 gap-x-10 gap-y-20 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-14 lg:gap-y-24">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="mt-24 text-center">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2.5 rounded-full bg-neutral-950 px-9 py-4 text-sm font-medium text-white transition hover:bg-neutral-800"
            >
              Browse All {products.length} Provisions
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Spacious Editorial Story Split */}
      <section className="mx-auto max-w-[1440px] px-6 py-32 sm:px-10 lg:px-16 lg:py-44">
        <div className="grid grid-cols-1 items-center gap-16 rounded-[44px] bg-neutral-50 p-8 sm:p-14 lg:grid-cols-12 lg:gap-20 lg:p-20">
          <div className="overflow-hidden rounded-[28px] bg-neutral-200 lg:col-span-6">
            <img
              src="/images/product-hamster-food.jpg"
              alt="Organic botanical foraging jar with marigold and chamomile"
              className="aspect-square w-full object-cover"
            />
          </div>

          <div className="lg:col-span-6">
            <p className="text-xs font-medium tracking-wide text-neutral-500 uppercase">
              The Pawhaus Standard
            </p>
            <h2 className="mt-3 font-serif text-3xl font-medium leading-tight tracking-[-0.025em] text-neutral-950 sm:text-4xl">
              Crafted for animal wellbeing. Designed for quiet homes.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-neutral-600">
              Born in India for thoughtful pet parents, every piece — from breathable deep-glass hamster sanctuaries to Jaipur stoneware bowls and Kanpur bridle leather leads — is developed with veterinarians and habitat specialists.
            </p>

            <ul className="mt-8 space-y-3.5">
              {[
                "100 cm+ ethical burrowing habitats for Syrian & dwarf hamsters",
                "Grain-free recipes free from artificial dyes & heavy fillers",
                "Washable cotton-linen bouclé, FSC birch & lead-free stoneware",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm text-neutral-700"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-neutral-950 text-white">
                    <Check className="h-3 w-3" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <Link
              href="/about"
              className="mt-10 inline-flex items-center gap-2 rounded-full border border-neutral-900 bg-white px-7 py-3 text-sm font-medium text-neutral-950 transition hover:bg-neutral-950 hover:text-white"
            >
              Read Our Story
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Adoptable Companions Preview */}
      <section className="mx-auto max-w-[1440px] px-6 pb-32 sm:px-10 lg:px-16 lg:pb-44">
        <div className="flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium tracking-wider text-neutral-400 uppercase">
              Ethical Companionship
            </p>
            <h2 className="mt-3 font-serif text-4xl font-medium tracking-[-0.03em] text-neutral-950 sm:text-5xl">
              Waiting for a loving home
            </h2>
          </div>
          <Link
            href="/pets"
            className="inline-flex items-center gap-2 rounded-full border border-neutral-300 px-6 py-3 text-sm font-medium text-neutral-900 transition hover:bg-neutral-100"
          >
            Meet all 9 companions
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-20 grid grid-cols-1 gap-12 md:grid-cols-3 lg:gap-14">
          {featuredPets.map((pet) => (
            <article key={pet.id} className="group flex flex-col">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] bg-neutral-100">
                <img
                  src={pet.image}
                  alt={`${pet.name} the ${pet.breed}`}
                  className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
                />
                <span className="absolute top-4 left-4 rounded-full bg-white/95 px-3.5 py-1 text-[11px] font-medium text-neutral-900 capitalize backdrop-blur-xs">
                  {pet.species}
                </span>
              </div>
              <div className="flex flex-1 flex-col px-1 pt-5">
                <div className="flex items-baseline justify-between">
                  <h3 className="font-serif text-2xl font-medium tracking-tight text-neutral-950">
                    {pet.name}
                  </h3>
                  <span className="text-xs text-neutral-500">
                    {pet.age} · {pet.gender}
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-neutral-500">
                  {pet.breed}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-neutral-600">
                  {pet.summary}
                </p>
                <Link
                  href={`/pets?species=${pet.species}`}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-neutral-950 transition hover:opacity-70"
                >
                  Request meet &amp; greet
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Monochrome Services Showcase */}
      <section className="mx-auto max-w-[1440px] px-6 pb-32 sm:px-10 lg:px-16 lg:pb-44">
        <div className="grid grid-cols-1 overflow-hidden rounded-[44px] bg-neutral-950 text-white lg:grid-cols-12">
          <div className="relative min-h-96 lg:col-span-5">
            <img
              src="/images/services-grooming.jpg"
              alt="Calm monochrome boutique pet grooming session"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-center p-12 sm:p-16 lg:col-span-7 lg:p-24">
            <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
              In-Studio Care · Mumbai &amp; Bengaluru
            </p>
            <h2 className="mt-3 font-serif text-3xl font-medium tracking-[-0.025em] sm:text-4xl lg:text-5xl">
              Unhurried grooming suites &amp; habitat design
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-neutral-300">
              Private, cage-free botanical spa sessions for dogs and cats, alongside bespoke glass habitat setups with our small-animal specialists.
            </p>

            <div className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {SERVICE_PACKAGES.slice(0, 2).map((svc) => (
                <div
                  key={svc.id}
                  className="rounded-3xl border border-neutral-800 bg-neutral-900 p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-white">
                      {svc.title}
                    </span>
                    <span className="text-sm font-semibold text-neutral-200">
                      {formatINR(svc.price)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-neutral-400">
                    {svc.species} · {svc.duration}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-10">
              <Link
                href="/services"
                className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5 text-sm font-medium text-neutral-950 transition hover:bg-neutral-200"
              >
                Book an Appointment
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-t border-neutral-200/80 bg-neutral-50/40 py-32 lg:py-44">
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-16">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-medium tracking-wider text-neutral-400 uppercase">
              Reviews
            </p>
            <h2 className="mt-3 font-serif text-4xl font-medium tracking-[-0.03em] text-neutral-950 sm:text-5xl">
              Loved by thoughtful pet parents across India
            </h2>
          </div>

          <div className="mt-20 grid grid-cols-1 gap-10 md:grid-cols-3 lg:gap-12">
            {TESTIMONIALS.map((item) => (
              <blockquote
                key={item.author}
                className="flex flex-col justify-between rounded-[36px] border border-neutral-200/70 bg-white p-10 lg:p-12"
              >
                <div>
                  <div className="flex gap-1 text-neutral-950">
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-neutral-950" />
                    ))}
                  </div>
                  <p className="mt-6 text-base leading-relaxed text-neutral-800">
                    “{item.quote}”
                  </p>
                </div>
                <footer className="mt-8 border-t border-neutral-100 pt-5">
                  <p className="text-sm font-semibold text-neutral-950">
                    {item.author}
                  </p>
                  <p className="mt-0.5 text-xs text-neutral-500">{item.pet}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
