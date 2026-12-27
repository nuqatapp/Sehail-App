# سهيل (Sehail)

A light Arabic guide for people going to the desert, the mountains or the sea in Saudi Arabia:
what to pack, what is dangerous, what to do in the first five minutes, and who to call.

**The app works with no internet.** All words, drawings and the place list ship inside it. Only big
files (photos) are online, with a download before a trip and one tap to remove them after.
Nothing about the person is sent anywhere.

## Where things are

| You want to change | Look in |
| --- | --- |
| Words, tips, checklists, stories, quiz | `data/wisdom.json` (no code) |
| What to do in a city | `data/cities/`, one file per city (no code). Add new files to `lib/city-guides.ts` |
| Picture guides (knot, waste) | `scripts/drawings/`, then run `make_guides.py` |
| Dangerous animals and plants, and their photos | the photo set, then run `scripts/data/build_species.py`. Do not edit `data/species.json` by hand |
| Trip downloads | `lib/trips.ts` (rules), `lib/photo-store.ts` (phone), `lib/photo-store.web.ts` (web) |
| Towns and region borders | `data/saudi-places.json`, made by `scripts/data/` |
| Which emergency number shows in which region | `lib/emergency-numbers.ts` and the `emergency` part of `data/wisdom.json` |
| A screen | `app/` (one file per screen) |
| The home screen | `app/(tabs)/index.tsx` and `components/home/` |
| Logo | `components/brand/` and `assets/brand/` |
| Location rules | `lib/position.ts` |

The full map of screens and data is in [docs/FLOOR_PLAN.md](docs/FLOOR_PLAN.md).

## Run it

```bash
npm install
npx expo start        # press w for the web version, or scan the code with Expo Go
npx jest              # tests
npx tsc --noEmit      # type check
npx expo export -p web  # web test version, written to dist/
```

## Keep it light

- Import icons as `import Ionicons from "@expo/vector-icons/Ionicons"`. The short form adds 3.5 MB of icon fonts.
- Draw with shapes where a drawing is enough. Photos and videos stay online and are downloaded per trip.

## Safety rule

Emergency numbers and first aid text must be checked against an official source before every
release. `lib/__tests__/offline-tools.test.ts` stops the build tests if a wrong number comes back.
