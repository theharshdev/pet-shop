import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { POSTS_FILE, getPosts } from "@/lib/catalog";
import { writeCollection } from "@/lib/storage";
import type { JournalPost } from "@/lib/types";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const posts = await getPosts();
    const existing = posts.find((p) => p.id === id);

    if (!existing) {
      return NextResponse.json({ error: "Post not found." }, { status: 404 });
    }

    const updated: JournalPost = {
      ...existing,
      title:
        typeof body?.title === "string" && body.title.trim()
          ? body.title.trim()
          : existing.title,
      excerpt:
        typeof body?.excerpt === "string" && body.excerpt.trim()
          ? body.excerpt.trim()
          : existing.excerpt,
      content:
        typeof body?.content === "string" && body.content.trim()
          ? body.content.trim()
          : existing.content,
      category:
        body?.category === "dogs" ||
        body?.category === "cats" ||
        body?.category === "hamsters" ||
        body?.category === "general"
          ? body.category
          : existing.category,
      author:
        typeof body?.author === "string" && body.author.trim()
          ? body.author.trim()
          : existing.author,
      coverImage:
        typeof body?.coverImage === "string" && body.coverImage.trim()
          ? body.coverImage.trim()
          : existing.coverImage,
      published:
        typeof body?.published === "boolean"
          ? body.published
          : existing.published,
      updatedAt: new Date().toISOString(),
    };

    const next = posts.map((p) => (p.id === id ? updated : p));
    await writeCollection(POSTS_FILE, next);
    return NextResponse.json({ post: updated });
  } catch {
    return NextResponse.json(
      { error: "Unable to update post." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const { id } = await context.params;
  const posts = await getPosts();
  const next = posts.filter((p) => p.id !== id);
  if (next.length === posts.length) {
    return NextResponse.json({ error: "Post not found." }, { status: 404 });
  }
  await writeCollection(POSTS_FILE, next);
  return NextResponse.json({ deleted: true });
}
