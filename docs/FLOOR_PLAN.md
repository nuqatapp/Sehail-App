# Sehail floor plan

Last updated 27 December 2026, branch `sehail-rethink-2026-12-27`. Check this before changing anything.

## Screens

```mermaid
flowchart TD
  S[Opening screen] --> H[المجلس: home]
  H --> E[فزعة: numbers]
  H --> W[وين أنا؟ NEW]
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
  H --> X[الإعدادات] --> L[تجربة الشعار TEST ONLY]
```

## What each screen reads and saves

| Screen | Reads from the app | Saves on the phone |
| --- | --- | --- |
| Home | tips, season (`lib/seasons.ts`) | `sehail_streak`, `sehail_new_tips_count` |
| وين أنا؟ | `saudi-places.json`, `lib/geo.ts`, `lib/sun.ts`, `lib/emergency-numbers.ts` | car place in `sehail_saved_points`, only on tap |
| البوصلة | nothing | `sehail_saved_points` |
| إحتياجات الرحلة | checklists | `sehail_checklist`, `sehail_trips_completed`, `sehail_completed_envs` |
| فزعة, أول ٥ دقائق | numbers and steps | nothing |
| Guide, stories, quick ID | guide and stories | `sehail_read_items`, `sehail_favorites` |
| Quiz, badges | questions | `sehail_quiz_scores`, `sehail_badges` |
| Settings | nothing | `sehail_settings` |
| Logo test | nothing | `sehail_test_logo` (goes away with the test) |

## Connections to the outside

| Connection | State |
| --- | --- |
| Internet | None needed. Two buttons open the phone's own maps or messages |
| Location | Only after a tap, only while the screen is open, never sent |
| Database | None. `src/services`, `supabase/` and `server/` are early sketches that no screen uses |

## Database tables

None in use. `supabase/migrations/001_initial_schema.sql` describes three planned tables (`users`,
`ads`, `content_versions`). The proposal of 27 December 2026 is to not build them yet, and to never
build `users`, because Sehail needs no account.

## Things that depend on each other

- Changing an item `id` in `wisdom.json` breaks saved favourites, read marks and checklists for people who already have the app.
- `callNumbers` in `wisdom.json` and `lib/emergency-numbers.ts` must agree.
- `وين أنا؟` and `البوصلة` share the same saved places.
- The icon on the phone is a picture made at build time. The logo test switches only the logo inside the app.
