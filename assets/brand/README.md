# Sehail logo

Areej's gold star is the logo (her choice, 27 December 2026). There are no other versions.

| File | Use |
| --- | --- |
| `source/sehail-logo-original.png` | Her picture. Everything else comes from it |
| `sehail-logo.svg` | The star on black, sharp at any size |
| `sehail-star.svg` | The star alone, for dark backgrounds |

- The phone icon (`assets/images/icon.png`) is the same drawing with a narrower black border, so the star is easy to see.
- Inside the app, `components/brand/SehailIcon.tsx` draws the same star.
- On light screens the star keeps its black square, because pale gold is hard to see on white.

To change the logo, put the new picture in `source/`, then run `trace_logo.py` and `make_files.py`.
