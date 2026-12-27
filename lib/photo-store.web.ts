/** Photos kept in the browser for a trip. Same functions as photo-store.ts. */
import { onlinePhoto } from "./photo-host";
import type { SpeciesPhoto } from "./species";

/** public/sw.js reads this same store when there is no internet. */
const STORE = "sehail-trip-photos";
const available = () => typeof caches !== "undefined";

export async function savedPhotos(): Promise<string[]> {
  if (!available()) return [];
  const requests = await (await caches.open(STORE)).keys();
  return requests.map((r) => r.url.split("/").pop()!);
}

export async function savePhoto(photo: SpeciesPhoto): Promise<void> {
  if (!available()) throw new Error("This browser cannot keep photos");
  const response = await fetch(onlinePhoto(photo.file));
  const body = response.ok ? await response.blob() : null;
  // Browsers have no md5, so the size stands in for it. The name already carries the version.
  if (body?.size !== photo.bytes) throw new Error(`The download of ${photo.file} is not complete`);
  const store = await caches.open(STORE);
  await store.put(onlinePhoto(photo.file), new Response(body, { headers: { "Content-Type": "image/webp" } }));
}

export async function removePhotos(files: string[]): Promise<void> {
  if (!available()) return;
  const store = await caches.open(STORE);
  await Promise.all(files.map((file) => store.delete(onlinePhoto(file))));
}

/** The same address as online: public/sw.js answers it from the saved copy. */
export const savedPhotoAddress = (file: string): string => onlinePhoto(file);
