import Link from "next/link";
import { ArrowRight, Award, Heart, Leaf, MapPin, ShieldCheck } from "lucide-react";

export const metadata = {
  title: "Our Philosophy — Pawhaus",
  description:
    "Discover the story, animal welfare standards, and specialist team behind Pawhaus India.",
};

const TEAM = [
  {
    name: "Dr. Kavita Rao",
    role: "Lead Veterinary Nutritionist",
    bio: "Specializes in cold-pressed and climate-aware canine and feline diets with over 12 years formulating clean, allergen-safe recipes in India.",
  },
  {
    name: "Arjun Deshmukh",
    role: "Small-Animal Habitat Architect",
    bio: "Designs ethical glass-and-birch hamster sanctuaries engineered for warm Indian summers with superior airflow and deep burrowing space.",
  },
  {
    name: "Neha Kapoor",
    role: "Founder & Master Groomer",
    bio: "Founded Pawhaus in Mumbai to replace noisy pet stores with calm, spa-inspired studios rooted in Indian craft and gentle handling.",
  },
];

export default function AboutPage() {
  return (
    <div className="bg-white">
      <section className="mx-auto max-w-[1440px] px-6 pt-28 pb-24 sm:px-10 lg:px-16 lg:pt-40 lg:pb-32">
        <p className="text-xs font-medium tracking-wide text-neutral-500 uppercase">
          Our Philosophy
        </p>
        <h1 className="mt-4 max-w-4xl font-serif text-4xl font-medium leading-[1.08] tracking-[-0.035em] text-neutral-950 sm:text-5xl lg:text-6xl">
          Quiet design, radical animal welfare, built in India for everyday joy.
        </h1>
        <p className="mt-7 max-w-2xl text-base leading-relaxed text-neutral-600 sm:text-lg">
          Pawhaus began with a simple idea: pet care deserves the same material honesty, clarity, and calm we bring to the rest of our homes — whether you share yours with a golden retriever, a British shorthair, or a Syrian hamster.
        </p>
      </section>

      <section className="mx-auto max-w-[1440px] px-6 pb-32 sm:px-10 lg:px-16 lg:pb-40">
        <div className="grid grid-cols-1 items-center gap-16 rounded-[44px] bg-neutral-50 p-8 sm:p-14 lg:grid-cols-12 lg:gap-20 lg:p-20">
          <div className="overflow-hidden rounded-[28px] bg-neutral-200 lg:col-span-6">
            <img
              src="/images/product-hamster-habitat.jpg"
              alt="Architectural glass and pale birch hamster sanctuary"
              className="aspect-square w-full object-cover"
            />
          </div>
          <div className="lg:col-span-6">
            <h2 className="font-serif text-3xl font-medium tracking-[-0.025em] text-neutral-950 sm:text-4xl">
              Big standards for the smallest companions
            </h2>
            <p className="mt-5 text-base leading-relaxed text-neutral-600">
              Mainstream pet stores still sell undersized plastic hamster cages and dye-heavy pellets. Every habitat in our collection offers generous uninterrupted floor space, deep burrowing capacity, and near-silent cork running wheels.
            </p>
            <p className="mt-4 text-base leading-relaxed text-neutral-600">
              For dogs and cats, we partner directly with vegetable-tanned leather artisans in Kanpur, studio potters in Jaipur, and organic millet farmers across India.
            </p>

            <div className="mt-10 grid grid-cols-3 gap-6 border-t border-neutral-200 pt-8">
              <div>
                <p className="font-serif text-3xl font-medium text-neutral-950">
                  100%
                </p>
                <p className="mt-1 text-xs text-neutral-500">Vet-reviewed catalog</p>
              </div>
              <div>
                <p className="font-serif text-3xl font-medium text-neutral-950">
                  5,000+
                </p>
                <p className="mt-1 text-xs text-neutral-500">cm² min habitat</p>
              </div>
              <div>
                <p className="font-serif text-3xl font-medium text-neutral-950">
                  340+
                </p>
                <p className="mt-1 text-xs text-neutral-500">Pets rehomed</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-neutral-200 bg-neutral-50/50 py-32 lg:py-40">
        <div className="mx-auto max-w-[1440px] px-6 sm:px-10 lg:px-16">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-12">
            {[
              {
                icon: Leaf,
                title: "Clean Ingredients",
                body: "Zero fillers, corn, soy, artificial fragrances, or synthetic food dyes across every recipe and bath ritual.",
              },
              {
                icon: ShieldCheck,
                title: "Ethical Sourcing",
                body: "FSC-certified birch, Indian handloom linen, lead-free stoneware, and traceable proteins.",
              },
              {
                icon: Heart,
                title: "Welfare First",
                body: "Every adoptable dog, cat, and hamster is vaccinated, socialized, and thoughtfully matched.",
              },
              {
                icon: Award,
                title: "Built to Last",
                body: "Heirloom-grade hardware, washable covers, and refillable glass jars that outlast plastics.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-[28px] border border-neutral-200 bg-white p-8"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-neutral-950 text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-6 font-serif text-lg font-medium text-neutral-950">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                    {item.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-6 py-32 sm:px-10 lg:px-16 lg:py-44">
        <div className="text-center">
          <p className="text-xs font-medium tracking-wide text-neutral-500 uppercase">
            Specialists
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium tracking-[-0.025em] text-neutral-950 sm:text-4xl">
            Guided by experts who care deeply
          </h2>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
          {TEAM.map((member) => (
            <div
              key={member.name}
              className="rounded-[28px] border border-neutral-200 bg-neutral-50 p-9"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-neutral-950 text-base font-medium text-white">
                {member.name.charAt(0)}
              </div>
              <h3 className="mt-6 font-serif text-xl font-medium text-neutral-950">
                {member.name}
              </h3>
              <p className="mt-1 text-xs font-medium text-neutral-500 uppercase">
                {member.role}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-neutral-600">
                {member.bio}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-20 flex flex-col items-center justify-between gap-6 rounded-[36px] bg-neutral-950 p-10 text-white sm:flex-row sm:p-14">
          <div>
            <p className="flex items-center gap-2 text-xs font-medium tracking-wide text-neutral-400 uppercase">
              <MapPin className="h-4 w-4" />
              Mumbai &amp; Bengaluru Studios
            </p>
            <h3 className="mt-3 font-serif text-3xl font-medium tracking-tight">
              Meet our team &amp; companions in person.
            </h3>
          </div>
          <Link
            href="/contact"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-8 py-3.5 text-sm font-medium text-neutral-950 transition hover:bg-neutral-200"
          >
            Studio Locations
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
