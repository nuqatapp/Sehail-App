/**
 * Photos kept on the phone for a trip, as plain files.
 * photo-store.web.ts does the same job in a browser, with the same functions.
 */
import { Directory, File, Paths } from "expo-file-system";
import { onlinePhoto } from "./photo-host";
import type { SpeciesPhoto } from "./species";

/** The documents folder, because the phone may empty its cache in the middle of a trip. */
const folder = () => new Directory(Paths.document, "trip-photos");
const temporary = () => new Directory(Paths.cache, "trip-photos-new");

/** Names of the photos on this phone. */
export async function savedPhotos(): Promise<string[]> {
  const dir = folder();
  return dir.exists ? dir.list().map((f) => f.name) : [];
}

/** Downloads one photo. It only counts as saved once its checksum is right. */
export async function savePhoto(photo: SpeciesPhoto): Promise<void> {
  const [dir, temp] = [folder(), temporary()];
  dir.create({ intermediates: true, idempotent: true });
  temp.create({ intermediates: true, idempotent: true });
  const part = new File(temp, photo.file);
  await File.downloadFileAsync(onlinePhoto(photo.file), part, { idempotent: true });
  if (part.md5 !== photo.md5) {
    part.delete();
    throw new Error(`The download of ${photo.file} is not complete`);
  }
  const final = new File(dir, photo.file);
  if (final.exists) final.delete();
  part.move(final);
}

export async function removePhotos(files: string[]): Promise<void> {
  for (const name of files) {
    const file = new File(folder(), name);
    if (file.exists) file.delete();
  }
}

/** What an <Image> should open for a saved photo. */
export const savedPhotoAddress = (file: string): string => new File(folder(), file).uri;
