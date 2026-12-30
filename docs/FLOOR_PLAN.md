# Sehail floor plan

Last updated 30 December 2026, branch `sehail-rethink-2026-12-27`. Check this before changing anything.

## Screens

```mermaid
flowchart TD
  S[Opening screen] --> H[المجلس: home]
  H --> E[فزعة: numbers]
  H --> W[وين أنا؟ NEW]
  W --> A[Sea, hiking, camping cards] --> GD
  A --> R
  H --> K[كيف تسوي؟ NEW]
  H --> R[رحلتك NEW: photos for a trip] --> SP[One animal or plant NEW]
  R --> CR[Photo credits NEW]
  H --> F[أول ٥ دقائق]
  H --> P[احتياجات الرحلة]
  H --> G[معلومات تهمك] --> GD[Item details]
  H --> Q[تعرّف بسرعة] --> GD
  H --> C[البوصلة]
  H --> N[دليل الملاحة]
  H --> T[سوالف سهيل]
  H --> Z[اختبر معلوماتك]
  H --> B[إنجازاتي]
  H --> V[المفضلة] --> GD
  GD --> SP
  H --> X[الإعدادات] --> CR
```

## What each screen reads and saves

| Screen | Reads from the app | Saves on the phone |
| --- | --- | --- |
| Home | tips, season (`lib/seasons.ts`) | `sehail_streak`, `sehail_new_tips_count` |
| وين أنا؟ | `data/cities/*.json`, `saudi-places.json`, `lib/city-guides.ts`, `lib/sun.ts`, `lib/emergency-numbers.ts` | nothing |
| كيف تسوي؟ | `data/how-to.json`, made by `scripts/drawings/` | nothing |
| رحلتك | `data/species.json`, `lib/trips.ts` | `sehail_photo_trips`, and the photos of each saved trip |
| One animal or plant | `data/species.json`, tiny pictures in `assets/species/` | nothing |
| Photo credits | `data/photo-credits.json` | nothing |
| البوصلة | nothing | `sehail_saved_points` |
| احتياجات الرحلة | checklists | `sehail_checklist`, `sehail_trips_completed`, `sehail_completed_envs` |
| فزعة, أول ٥ دقائق | numbers and steps | nothing |
| Guide, stories, quick ID | guide and stories | `sehail_read_items`, `sehail_favorites` |
| Quiz, badges | questions | `sehail_quiz_scores`, `sehail_badges` |
| Settings | nothing | `sehail_settings` |

## Connections to the outside

| Connection | State |
| --- | --- |
| Internet | None needed. Full photos of animals and plants load from the photo host, or are downloaded before a trip. The map buttons send only the name of the place to Google Maps |
| Location | Only after a tap. وين أنا؟ asks once for a rough place and sends nothing. فزعة has an older button that puts the exact place in a text message, which the person sends themselves |
| Database | None. `src/services`, `supabase/` and `server/` are early sketches that no screen uses |

## Photos for a trip

Areej's rule (27 December 2026): the whole app works offline. Only big files, such as photos and video,
are online. Before a trip the person downloads them, and removes them afterwards.

```mermaid
flowchart LR
  T[Pick: sea + Jeddah] --> S[Show the size] --> D[Download] --> O[Use with no internet]
  O --> R[Remove from my phone] --> N[Photos stay online]
```

| Question | Answer |
| --- | --- |
| What is inside the app | All words for 46 animals and plants, and one tiny picture of each (0.28 MB for all 44) |
| What is online | 66 full photos, 5.1 MB together, in `public/photos/` |
| What a trip downloads | The photos of what lives in that kind of place in that region. The size shows first |
| Two trips share a photo | It is stored once, and deleted only when no saved trip needs it |
| A download is cut off | The trip is not marked ready. Trying again fetches only what is missing |
| A damaged file | On the phone the md5 is checked, on the web the size. A bad file is thrown away |
| A new photo version | The file name holds a piece of its checksum, so a changed photo has a new name. Old files are cleaned at the next download or removal |
| No photo on the phone | With internet the photo loads as usual and is not kept. Without it, the tiny picture stays and a line says why |
| Where on the phone | A folder in the app's documents (`lib/photo-store.ts`). The phone may empty its cache during a trip, so the cache is not used |
| On the web version | The browser's own store (`lib/photo-store.web.ts`), read by `public/sw.js` when offline |
| Where the photos come from | `scripts/data/build_species.py` turns the approved set into these files. All are CC BY 4.0 or CC0 and are credited in the app |

**No first step is written for the camel spider and the fire coral**, because no health source we found gives one.
A test stops anyone from filling it with a guess.

Cost, checked 27 December 2026:

| Host | Limit | What it means |
| --- | --- | --- |
| Netlify (Pro plan) | 3,000 credits a month, shared by every site in the account. 1 GB of downloads costs 20 credits | About 150 GB a month if nothing else used it: 30,000 trips of 5 MB. More is $10 for 1,500 credits |
| Cloudflare Pages (free plan) | Downloads of plain files are free and unlimited. 25 MiB a file, 20,000 files | Best place for the packs, because heavy use cannot touch other sites |

Sources: docs.netlify.com, credit-based pricing plans and how credits work; developers.cloudflare.com, Pages limits and Functions pricing.

**Before the stores:** choose the final photo host (it needs an account) and set `EXPO_PUBLIC_PHOTO_HOST` when building. Until then the phone
build points at the test site.

## Database tables

None in use. `supabase/migrations/001_initial_schema.sql` describes three planned tables (`users`,
`ads`, `content_versions`). The proposal of 27 December 2026 is to not build them yet, and to never
build `users`, because Sehail needs no account.

## The test link

https://sehail-rethink.netlify.app is a separate Netlify project, `sehail-rethink`. It is not the older
sehail.netlify.app. To update it: `npx expo export -p web --output-dir <folder>`, then
`python3 scripts/web/pack.py <folder> <zip> <commit>`, then drop the zip on the project's Deploys page.

## Things that depend on each other

- Every screen runs right to left. `lib/right-to-left.ts` says how to write rows, and a test checks the main rule.
- Changing an item `id` in `wisdom.json` breaks saved favourites, read marks and checklists for people who already have the app.
- `callNumbers` in `wisdom.json` and `lib/emergency-numbers.ts` must agree.
- `town` in a city file must be spelled like the town in `data/saudi-places.json`, and `watchOut` uses item ids from `wisdom.json`. The tests check both.
- The icon on the phone is a picture made at build time. To change the logo, follow `assets/brand/README.md`.
