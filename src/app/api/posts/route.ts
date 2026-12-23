import { NextResponse } from "next/server";
import { getPosts } from "@/lib/catalog";

export async function GET() {
  const posts = await getPosts({ publishedOnly: true });
  return NextResponse.json({ posts, total: posts.length });
}
