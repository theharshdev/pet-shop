import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getPosts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Journal — Pawhaus India",
  description:
    "Calm care guides, ethical hamster habitat insights, and nutrition notes for dogs, cats, and hamsters.",
};

export default async function JournalPage() {
  const posts = await getPosts({ publishedOnly: true });

  return (
    <div className="bg-white">
      <section className="mx-auto max-w-[1440px] px-6 pt-24 pb-16 sm:px-10 lg:px-16 lg:pt-32 lg:pb-20">
        <p className="text-xs font-medium tracking-wider text-neutral-400 uppercase">
          The Journal
        </p>
        <h1 className="mt-3 font-serif text-4xl font-medium tracking-[-0.03em] text-neutral-950 sm:text-5xl lg:text-6xl">
          Care notes &amp; guides
        </h1>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-neutral-500">
          Practical advice on Indian climate comfort, species-appropriate habitats, and calm daily routines for dogs, cats, and hamsters.
        </p>
      </section>

      <section className="mx-auto max-w-[1440px] px-6 pt-4 pb-36 sm:px-10 lg:px-16 lg:pb-44">
        {posts.length === 0 ? (
          <div className="rounded-[36px] bg-neutral-50 px-6 py-24 text-center">
            <h2 className="font-serif text-2xl font-medium text-neutral-950">
              No stories published yet
            </h2>
            <p className="mt-2 text-sm text-neutral-500">
              Check back soon for fresh care notes from the Pawhaus studio.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-10 gap-y-20 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-14">
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/journal/${post.slug}`}
                className="group flex flex-col"
              >
                <div className="overflow-hidden rounded-[32px] bg-neutral-100">
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    className="aspect-[4/3] w-full object-cover transition duration-700 ease-out group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col px-1 pt-6">
                  <div className="flex items-center gap-2 text-xs text-neutral-400">
                    <span className="capitalize">{post.category}</span>
                    <span>·</span>
                    <span>{post.readTime}</span>
                  </div>
                  <h2 className="mt-2.5 font-serif text-2xl font-medium leading-snug tracking-tight text-neutral-950 transition group-hover:opacity-70">
                    {post.title}
                  </h2>
                  <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-neutral-500">
                    {post.excerpt}
                  </p>
                  <div className="mt-auto flex items-center justify-between pt-6 text-xs font-medium text-neutral-950">
                    <span className="text-neutral-500">By {post.author}</span>
                    <span className="inline-flex items-center gap-1">
                      Read
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
