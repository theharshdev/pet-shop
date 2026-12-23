import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getPosts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function JournalPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const posts = await getPosts({ publishedOnly: true });
  const post = posts.find((p) => p.slug === slug);

  if (!post) {
    notFound();
  }

  const paragraphs = post.content
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <article className="bg-white">
      <div className="mx-auto max-w-4xl px-6 pt-20 pb-36 sm:px-10 lg:pt-28 lg:pb-44">
        <Link
          href="/journal"
          className="inline-flex items-center gap-2 text-sm font-medium text-neutral-600 transition hover:text-neutral-950"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Journal
        </Link>

        <div className="mt-10">
          <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
            <span className="rounded-full bg-neutral-100 px-3.5 py-1 font-medium text-neutral-800 capitalize">
              {post.category}
            </span>
            <span>·</span>
            <span>{post.readTime}</span>
            <span>·</span>
            <span>
              {new Date(post.createdAt).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>

          <h1 className="mt-6 font-serif text-4xl font-medium leading-[1.1] tracking-[-0.03em] text-neutral-950 sm:text-5xl">
            {post.title}
          </h1>

          <p className="mt-5 text-lg leading-relaxed text-neutral-500">
            {post.excerpt}
          </p>

          <p className="mt-6 text-sm font-medium text-neutral-800">
            By {post.author}
          </p>
        </div>

        <div className="mt-12 overflow-hidden rounded-[36px] bg-neutral-100">
          <img
            src={post.coverImage}
            alt={post.title}
            className="aspect-[16/9] w-full object-cover"
          />
        </div>

        <div className="mt-14 space-y-6 text-base leading-8 text-neutral-700 sm:text-lg sm:leading-9">
          {paragraphs.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>
      </div>
    </article>
  );
}
