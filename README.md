# سهيل (Sehail)

A light Arabic guide for people going to the desert, the mountains or the sea in Saudi Arabia:
what to pack, what is dangerous, what to do in the first five minutes, and who to call.

**Everything works with no internet.** All content and the place list ship inside the app.
Nothing about the person is sent anywhere.

## Where things are

| You want to change | Look in |
| --- | --- |
| Words, tips, checklists, stories, quiz | `data/wisdom.json` (no code) |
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

## Safety rule

Emergency numbers and first aid text must be checked against an official source before every
release. `lib/__tests__/offline-tools.test.ts` stops the build tests if a wrong number comes back.
