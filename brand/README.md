# Brand assets (not served)

Source files for the images in `public/img/`. Nothing in this folder is deployed.

| File | What it is | Made from |
|---|---|---|
| `logo-full.png` | Full logo lockup with the Sales • Parts • Service bar, transparent background, 1140×350 | The flat "embroidery version" on the owner's embroidery spec sheet |
| `emblem.png` | The emblem only (gear, chef hat, thermometer, stopwatch), transparent | Cut from `logo-full.png`; used for the favicon and touch icon |
| `pm-service-tag.webp` | The preventive maintenance service tag, transparent background | The owner's PM service tag artwork |
| `cutout.py` | Removes a white background by flood fill from the edges, keeping enclosed whites (chef hat, gauge faces) and un-mixing the white fringe | `python3 cutout.py <image> <x0,y0,x1,y1> <out.png>` |

The logo is made for light backgrounds. On navy, put it on a white plate (see `.site-footer__plate`).

## Colours (from the embroidery spec sheet)

| Name | PMS | Hex used on the site |
|---|---|---|
| Brand Blue | 287 C | `#003087` (deep navy `#00205b` for large dark areas) |
| Brand Red | 186 C | `#c8102e` |
| Silver Gray | 429 C | `#a2aaad` |
| White | White | `#ffffff` |

Type on the site is Archivo (OFL): heavy italic for headlines and the "Sales • Parts • Service" style labels, upright for body text.
