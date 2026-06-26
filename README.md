# Homeland Realty Corp × JJ Title — Interactive 3D Presentation Folder

A self-contained Three.js scene that shows a presentation folder in 3D. The client
can rotate it to any angle, open it, and look inside the two pockets — live, in the browser.

## What's in it

- **Front cover** — designed: co-branded *Homeland Realty Corp* & *JJ Title*, gold framing,
  monogram, tagline, "Client Welcome Packet".
- **Back** — 2×2 grid of four sponsor ads: Skyline Title, Target Surveying,
  WFG National Title, First Class Inspections.
- **Left pocket (Insurance)** — Goosehead Insurance insert (the real ad sheet).
- **Right pocket (Mortgage)** — a designed sample card: *Summit Home Lending*.

## Run it

It must be served over HTTP (ES modules + textures won't load from `file://`).
Three.js is vendored locally in `vendor/`, so **no internet is required**.

```bash
cd folder-design
python3 -m http.server 8000
# then open http://localhost:8000
```

(Any static server works — e.g. `npx serve`.)

## Controls

- **Drag** to rotate · **scroll** to zoom · **right-drag** to pan
- Buttons: **Front Cover**, **Back (Sponsors)**, **Open Folder**, **Look Inside**, **Auto-Spin**
- Deep links: `?view=front` · `?view=back` · `?view=open` · `?view=inside`

## Customize (sample content)

Almost everything is in two files:

- `src/main.js` → `CONFIG` at the top: company names/tagline, which four images go on
  the back, the insurance image, the mortgage card name.
- `src/textures.js` → the drawn artwork for the **front cover** and the **mortgage card**
  (fonts, colors, copy). Swap the mortgage card for a real image the same way the
  insurance pocket uses `goosehead-insurance.jpg` if/when you get artwork.

## Files

```
index.html          UI shell + overlay
src/main.js         scene, 3D folder, pockets, camera, controls
src/textures.js     canvas-drawn front cover + mortgage card
assets/             the five sponsor ad images
vendor/             Three.js + OrbitControls + RoundedBoxGeometry (offline)
```
