import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), "data");

export async function readCollection<T>(filename: string): Promise<T[]> {
  try {
    const filePath = path.join(DATA_DIR, filename);
    const raw = await readFile(filePath, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export async function writeCollection<T>(
  filename: string,
  records: T[]
): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  const filePath = path.join(DATA_DIR, filename);
  await writeFile(filePath, JSON.stringify(records, null, 2), "utf-8");
}

export async function appendToCollection<T>(
  filename: string,
  record: T
): Promise<T[]> {
  await mkdir(DATA_DIR, { recursive: true });
  const existing = await readCollection<T>(filename);
  const updated = [record, ...existing];
  await writeCollection(filename, updated);
  return updated;
}
