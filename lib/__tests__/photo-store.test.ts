/** The two places photos are kept: files on a phone, and the browser's store on the web. */
import { beforeEach, describe, expect, jest, test } from "@jest/globals";
import type { SpeciesPhoto } from "../species";

const photo: SpeciesPhoto = { file: "wolf_1.abc.webp", bytes: 4, md5: "good", ratio: 1 };

// A small pretend phone: address -> checksum of what is stored there.
const mockDisk = new Map<string, string>();
let mockDownload = "good";
jest.mock("expo-file-system", () => {
  class File {
    uri: string;
    constructor(dir: { uri: string }, name: string) { this.uri = `${dir.uri}/${name}`; }
    get name() { return this.uri.split("/").pop(); }
    get exists() { return mockDisk.has(this.uri); }
    get md5() { return mockDisk.get(this.uri) ?? null; }
    delete() { mockDisk.delete(this.uri); }
    move(to: File) { mockDisk.set(to.uri, mockDisk.get(this.uri)!); mockDisk.delete(this.uri); this.uri = to.uri; }
    static async downloadFileAsync(_url: string, to: File) { mockDisk.set(to.uri, mockDownload); return to; }
  }
  class Directory {
    uri: string;
    constructor(parent: string, name: string) { this.uri = `${parent}/${name}`; }
    get exists() { return [...mockDisk.keys()].some((k) => k.startsWith(this.uri)); }
    create() {}
    list() { return [...mockDisk.keys()].filter((k) => k.startsWith(`${this.uri}/`)).map((k) => new File(this, k.split("/").pop()!)); }
  }
  return { File, Directory, Paths: { document: "doc", cache: "cache" } };
});

type Store = typeof import("../photo-store");

describe("on a phone", () => {
  const store = () => jest.requireActual<Store>("../photo-store");
  beforeEach(() => { mockDisk.clear(); mockDownload = "good"; });

  test("a good photo is saved, listed and removed", async () => {
    await store().savePhoto(photo);
    expect(await store().savedPhotos()).toEqual([photo.file]);
    expect(store().savedPhotoAddress(photo.file)).toBe(`doc/trip-photos/${photo.file}`);
    await store().removePhotos([photo.file]);
    expect(mockDisk.size).toBe(0);
  });

  test("a damaged download is thrown away and never counts as saved", async () => {
    mockDownload = "damaged";
    await expect(store().savePhoto(photo)).rejects.toThrow();
    expect(mockDisk.size).toBe(0);
  });
});

describe("in a browser", () => {
  const store = () => jest.requireActual<Store>("../photo-store.web");
  const kept = new Map<string, unknown>();
  beforeEach(() => {
    kept.clear();
    const path = (a: string) => a.replace(/^https?:\/\/[^/]+/, "");
    Object.assign(globalThis, {
      caches: { open: async () => ({
        keys: async () => [...kept.keys()].map((k) => ({ url: `https://test${k}` })),
        put: async (a: string, r: unknown) => void kept.set(path(a), r),
        delete: async (a: string) => kept.delete(path(a)),
      }) },
      Response: class { constructor(public body: unknown) {} },
    });
  });
  const answer = (ok: boolean, size: number) =>
    Object.assign(globalThis, { fetch: async () => ({ ok, blob: async () => ({ size }) }) });

  test("a good photo is saved, listed and removed", async () => {
    answer(true, 4);
    await store().savePhoto(photo);
    expect(await store().savedPhotos()).toEqual([photo.file]);
    await store().removePhotos([photo.file]);
    expect(await store().savedPhotos()).toEqual([]);
  });

  test("a wrong size or an error page is not saved", async () => {
    answer(true, 3);
    await expect(store().savePhoto(photo)).rejects.toThrow();
    answer(false, 4);
    await expect(store().savePhoto(photo)).rejects.toThrow();
    expect(kept.size).toBe(0);
  });
});
