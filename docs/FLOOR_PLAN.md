# Sehail floor plan

Last updated 27 December 2026, branch `sehail-rethink-2026-12-27`. Check this before changing anything.

## Screens

```mermaid
flowchart TD
  S[Opening screen] --> H[المجلس: home]
  H --> E[فزعة: numbers]
  H --> W[وين أنا؟ NEW]
  W --> A[Sea, hiking, camping cards] --> GD
  H --> K[كيف تسوي؟ NEW]
  H --> F[أول ٥ دقائق]
  H --> P[إحتياجات الرحلة]
  H --> G[معلومات تهمك] --> GD[Item details]
  H --> Q[تعرّف بسرعة] --> GD
  H --> C[البوصلة]
  H --> N[دليل الملاحة]
  H --> T[سوالف سهيل]
  H --> Z[اختبر معلوماتك]
  H --> B[إنجازاتي]
  H --> V[المفضلة] --> GD
  H --> X[الإعدادات]
```

## What each screen reads and saves

| Screen | Reads from the app | Saves on the phone |
| --- | --- | --- |
| Home | tips, season (`lib/seasons.ts`) | `sehail_streak`, `sehail_new_tips_count` |
| وين أنا؟ | `data/cities/*.json`, `saudi-places.json`, `lib/city-guides.ts`, `lib/sun.ts`, `lib/emergency-numbers.ts` | nothing |
| كيف تسوي؟ | `data/how-to.json`, made by `scripts/drawings/` | nothing |
| البوصلة | nothing | `sehail_saved_points` |
| إحتياجات الرحلة | checklists | `sehail_checklist`, `sehail_trips_completed`, `sehail_completed_envs` |
| فزعة, أول ٥ دقائق | numbers and steps | nothing |
| Guide, stories, quick ID | guide and stories | `sehail_read_items`, `sehail_favorites` |
| Quiz, badges | questions | `sehail_quiz_scores`, `sehail_badges` |
| Settings | nothing | `sehail_settings` |

## Connections to the outside

| Connection | State |
| --- | --- |
| Internet | None needed. The map buttons send only the name of the place to Google Maps |
| Location | Only after a tap. وين أنا؟ asks once for a rough place and sends nothing. فزعة has an older button that puts the exact place in a text message, which the person sends themselves |
| Database | None. `src/services`, `supabase/` and `server/` are early sketches that no screen uses |

## Photos for a trip: the plan (not built yet)

Areej's rule (27 December 2026): the whole app works offline. Only big files, such as photos and video,
are online. Before a trip the person downloads them, and removes them afterwards.

```mermaid
flowchart LR
  T[Pick a trip: Riyadh + hiking] --> S[Show the size] --> D[Download] --> O[Use with no internet]
  O --> R[Remove from my phone] --> N[Photos stay online]
```

| Question | Answer |
| --- | --- |
| What is in a pack | Photos only. Words and drawings are always inside the app |
| Which packs | One per place type (desert, sea, mountain) and one per city |
| What a trip downloads | Its place type and its city. A pack two trips need is stored once |
| Removing a trip | Deletes a pack only when no other saved trip needs it |
| No photo on the phone | The item still shows its words. With internet, the photo loads as usual |
| Where packs live | Plain files on a web host. No database, no accounts |
| A new version | `index.json` lists each pack with version, size and checksum. The app offers the update, never forces it |
| A download is cut off | Files go to a temporary folder first and are checked. The trip turns ready only when all are there. Trying again fetches only what is missing |
| On the phone | `expo-file-system` for files, AsyncStorage for the list of saved trips |

Cost, checked 27 December 2026:

| Host | Limit | What it means |
| --- | --- | --- |
| Netlify (Pro plan) | 3,000 credits a month, shared by every site in the account. 1 GB of downloads costs 20 credits | About 150 GB a month if nothing else used it: 30,000 trips of 5 MB. More is $10 for 1,500 credits |
| Cloudflare Pages (free plan) | Downloads of plain files are free and unlimited. 25 MiB a file, 20,000 files | Best place for the packs, because heavy use cannot touch other sites |

Sources: docs.netlify.com, credit-based pricing plans and how credits work; developers.cloudflare.com, Pages limits and Functions pricing.

Waiting for: photos with a licence that allows them, approved by Areej.

## Database tables

None in use. `supabase/migrations/001_initial_schema.sql` describes three planned tables (`users`,
`ads`, `content_versions`). The proposal of 27 December 2026 is to not build them yet, and to never
build `users`, because Sehail needs no account.

## Things that depend on each other

- Changing an item `id` in `wisdom.json` breaks saved favourites, read marks and checklists for people who already have the app.
- `callNumbers` in `wisdom.json` and `lib/emergency-numbers.ts` must agree.
- `town` in a city file must be spelled like the town in `data/saudi-places.json`, and `watchOut` uses item ids from `wisdom.json`. The tests check both.
- The icon on the phone is a picture made at build time. To change the logo, follow `assets/brand/README.md`.
