import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { POSTS_FILE, getPosts, slugify } from "@/lib/catalog";
import { writeCollection } from "@/lib/storage";
import type { JournalPost, PetCategory } from "@/lib/types";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }
  const posts = await getPosts();
  return NextResponse.json({ posts });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const title = typeof body?.title === "string" ? body.title.trim() : "";
    const content = typeof body?.content === "string" ? body.content.trim() : "";

    if (!title || !content) {
      return NextResponse.json(
        { error: "Post title and content are required." },
        { status: 400 }
      );
    }

    const posts = await getPosts();
    const baseSlug = slugify(body?.slug || title);
    let slug = baseSlug || `post-${Date.now()}`;
    if (posts.some((p) => p.slug === slug)) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const category: PetCategory | "general" =
      body?.category === "dogs" ||
      body?.category === "cats" ||
      body?.category === "hamsters"
        ? body.category
        : "general";

    const words = content.split(/\s+/).filter(Boolean).length;
    const estimatedRead = `${Math.max(1, Math.ceil(words / 180))} min read`;
    const now = new Date().toISOString();

    const post: JournalPost = {
      id: `post-${Date.now().toString().slice(-6)}`,
      slug,
      title,
      excerpt:
        typeof body?.excerpt === "string" && body.excerpt.trim()
          ? body.excerpt.trim()
          : `${content.slice(0, 140)}...`,
      content,
      category,
      author:
        typeof body?.author === "string" && body.author.trim()
          ? body.author.trim()
          : admin.name,
      coverImage:
        typeof body?.coverImage === "string" && body.coverImage.trim()
          ? body.coverImage.trim()
          : category === "cats"
          ? "/images/product-cat-tree.jpg"
          : category === "hamsters"
          ? "/images/product-hamster-food.jpg"
          : "/images/hero-editorial.jpg",
      readTime:
        typeof body?.readTime === "string" && body.readTime.trim()
          ? body.readTime.trim()
          : estimatedRead,
      published: body?.published !== false,
      createdAt: now,
      updatedAt: now,
    };

    await writeCollection(POSTS_FILE, [post, ...posts]);
    return NextResponse.json({ post }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to create post." },
      { status: 500 }
    );
  }
}
