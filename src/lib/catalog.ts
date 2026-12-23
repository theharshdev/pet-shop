import { PRODUCTS } from "./data";
import { readCollection, writeCollection } from "./storage";
import type { JournalPost, Product } from "./types";

export const PRODUCTS_FILE = "products.json";
export const POSTS_FILE = "posts.json";

export const DEFAULT_POSTS: JournalPost[] = [
  {
    id: "post-01",
    slug: "setting-up-an-ethical-hamster-habitat-in-india",
    title: "Setting up an ethical hamster habitat for Indian summers",
    excerpt:
      "Floor space, breathable cross-ventilation, ceramic cooling hides, and deep unscented burrowing bedding for Syrian and dwarf hamsters.",
    content:
      "Mainstream pet shops still promote narrow plastic cages that trap heat and restrict natural tunneling. An ethical hamster sanctuary starts with at least 5,000 cm² of uninterrupted floor space — such as a 100 × 50 cm low-iron glass tank with a mesh-ventilated timber lid.\n\nIn warmer Indian months, keep enclosures away from direct afternoon sunlight, place a heavy stoneware dish or unglazed terracotta hide to act as a natural cooling slab, and offer 25 cm of unscented paper bedding so your hamster can regulate temperature naturally inside burrows.\n\nPair the habitat with a silent cork-lined wheel (22 cm for dwarf hamsters, 30 cm for Syrians) and scatter-feed an organic blend of bajra, foxtail millet, oats, chamomile, and dried marigold petals each evening.",
    category: "hamsters",
    author: "Arjun Deshmukh",
    coverImage: "/images/product-hamster-habitat.jpg",
    readTime: "5 min read",
    published: true,
    createdAt: "2026-12-10T09:00:00.000Z",
    updatedAt: "2026-12-10T09:00:00.000Z",
  },
  {
    id: "post-02",
    slug: "choosing-breathable-orthopedic-beds-for-dogs",
    title: "Why breathable bouclé and cooling foam matter for older dogs",
    excerpt:
      "Supporting joint health across humid monsoons and warm afternoons without compromising the calm of your living room.",
    content:
      "Dogs spend 12 to 16 hours a day resting. Thin fiberfill cushions flatten within weeks, placing uneven pressure on elbows, hips, and shoulders — especially for golden retrievers, Labradors, and senior Indie companions.\n\nDual-layer orthopedic memory foam distributes weight evenly while keeping posture aligned. Wrapped in a removable cotton-linen bouclé cover with a waterproof inner liner, the bed stays fresh through dusty trails and damp monsoons.\n\nAir out the foam core every season and wash the outer slipcover cold to keep allergens low year-round.",
    category: "dogs",
    author: "Dr. Kavita Rao",
    coverImage: "/images/product-dog-bed.jpg",
    readTime: "4 min read",
    published: true,
    createdAt: "2026-12-14T10:30:00.000Z",
    updatedAt: "2026-12-14T10:30:00.000Z",
  },
  {
    id: "post-03",
    slug: "elevated-ceramic-bowls-and-whisker-fatigue",
    title: "Elevated stoneware bowls and preventing whisker fatigue in cats",
    excerpt:
      "How bowl geometry, lead-free ceramic glazes, and quiet placement create calmer mealtime habits for indoor cats.",
    content:
      "A cat's whiskers contain dense sensory nerve endings that detect subtle shifts in air and touch. Deep, narrow bowls brush against those whiskers with every bite, leading some cats to paw food onto the floor or abandon meals early.\n\nSwitching to wide, shallow stoneware bowls elevated to 11 cm encourages a relaxed neck angle and clean digestion. Lead-free glazed ceramic also resists biofilm buildup far better than scratched plastic bowls.\n\nPlace food bowls away from litter areas and pair with a separate wide water bowl to encourage daily hydration.",
    category: "cats",
    author: "Neha Kapoor",
    coverImage: "/images/product-cat-bowl.jpg",
    readTime: "3 min read",
    published: true,
    createdAt: "2026-12-18T11:15:00.000Z",
    updatedAt: "2026-12-18T11:15:00.000Z",
  },
];

export async function getProducts(): Promise<Product[]> {
  const existing = await readCollection<Product>(PRODUCTS_FILE);
  if (existing.length === 0) {
    await writeCollection(PRODUCTS_FILE, PRODUCTS);
    return PRODUCTS;
  }
  return existing;
}

export async function getPosts(options?: { publishedOnly?: boolean }): Promise<JournalPost[]> {
  const existing = await readCollection<JournalPost>(POSTS_FILE);
  const list =
    existing.length === 0
      ? await (async () => {
          await writeCollection(POSTS_FILE, DEFAULT_POSTS);
          return DEFAULT_POSTS;
        })()
      : existing;

  if (options?.publishedOnly) {
    return list.filter((p) => p.published);
  }
  return list;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}
