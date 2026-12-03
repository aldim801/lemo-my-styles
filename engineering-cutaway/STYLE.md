# 3D Engineering Cutaway · 3D 工程剖面 — Style Prompt

Made from a blank page; techniques from Low-poly Isometric Island (lowpoly-island) in Lemo-Opuscar.
Default size: 1080×1920.

> One real machine or engineered system, built as a clean toy-like 3D model in one sunny place and cut open along a single plane that faces the camera, so its inside works in front of you: water flows, levels rise, pistons move, each change landing on the word that names it. Dark tags hang from the parts; big outlined words carry the narration.
> References (grammar only): short-form "how it works" 3D cutaway explainers (one set, cut face to camera, one change per sentence, word-by-word captions), textbook section drawings (the cut plane, layered ground), toy dioramas (primitive shapes, flat colour, bright sun). Never copy their models, characters, layouts, typefaces or music, or name them in the film.

## 1. Essence, and what it is not

A frame reads as this style when:

- **one place, cut open**: the whole film is one set (a yard, a street, a workshop, an engine stand). A single cut plane runs through the system and faces the camera; what is behind it is whole, what is in front is gone. The cut faces read at a glance: pale concrete, layered soil, a coloured section on metal parts;
- **the inside is working**: cause and effect is shown as motion — liquid flows along a pipe, a level rises, a valve opens, a part turns — never as an arrow on a still picture;
- **one sentence, one change**: every line of the narration changes exactly one thing on screen, and a thing appears when it is named, not before;
- **toy-clean 3D in sunlight**: primitive shapes with flat colour and no textures, a warm sun with soft shadows, a blue sky, low-poly trees and houses around the subject;
- **the words are on top and on the object**: big white outlined caption cards (one or two words, timed to the voice) and small dark tags that hang from the part they name.

It is not an exploded teardown (no dark studio, no parts floating apart, no photographed materials), not a line-art cutaway (no ink lines on paper), not an isometric infographic (perspective camera, a real place, no floating board), not a cartoon with characters acting (a person may stand in the set as a scale figure only).

## 2. Materials & rendering

- three.js `WebGLRenderer`, antialiased, device pixel ratio 2, `NeutralToneMapping`, sRGB output. Soft shadows (`PCFSoftShadowMap`, 4096 map) from one directional sun; a `HemisphereLight` (sky blue over earth brown) fills the shade so nothing goes black.
- **Geometry** from primitives in metres: boxes, cylinders, cones, icosahedra at detail 0 for foliage and rocks. Structural parts (tanks, walls, frames) smooth-shaded, `roughness ≈ 0.85`; foliage, rocks and roofs `flatShading: true`. **No textures**: variety comes from a few lumps, pebbles and props, never from noise maps.
- **The cut.** Build only what lies behind the plane z = 0 (or use a clipping plane on models that must also be seen whole). Every solid that the plane crosses gets a thin **cut face** at z = 0 in its section colour: concrete pale, soil in two or three bands darkening with depth, metal parts in the accent-free section yellow (#f2c94c) with a darker rim. Pipes are full cylinders laid on the cut so the bore reads as a tube.
- **Liquids**: a box per level, `MeshStandardMaterial` transparent at 0.7 opacity, low roughness; layers (scum, water, sludge, oil, fuel) are separate boxes in their own flat colours so the strata read like a diagram.
- **Ground**: a thin grass slab on top of the soil with a darker cut edge; the soil runs off both sides of the frame and well below it, so the frame never shows the underside.
- **Sky**: a back-side sphere with a vertical gradient (#e6f4fb at the horizon to #7ec4ec high), distant flattened green hills.
- **Tags and captions are HTML** over the canvas: tags projected from a 3D anchor every frame, captions fixed in screen space.

## 3. Colour logic

- The world is bright and natural: grass green, soil browns, sky blue, cream walls, a terracotta roof, pale concrete. Nothing is neon and nothing is black.
- The **subject** is the most contrasted thing in the frame: its pale cut faces sit against dark soil or a mid-tone backdrop.
- **One accent, one meaning**: a single warm red (#e8483b) marks what the current line is about — the tag of the active part, the moving front of a flow, a warning. Everything else that carries information uses the dark tag colour.
- Liquids are colour-coded once per film and keep their colours (clean water blue, waste brown, oil amber, hot gas orange).
- Example (our style frame): sky #7ec4ec / #e6f4fb, grass #86c95c, soil #8b4f33 / #7a4a32 / #5c3a28, concrete cut #e3e2dc, water #4f9bb7, sludge #5b4330, scum #c9a85a, tag #2c3a4b, accent #e8483b.

## 4. Type & subtitles

- **Caption cards** (the narration): Lilita One, 92–100 px at 1080 wide, white with a 10 px dark (#1d2530) stroke painted under the fill and a 6 px hard drop shadow. One or two words per card, in the narration's own words, changing exactly when the voice says them. Centred, top of the line at 66–70 % of the frame height.
- **Tags** (names of parts): Fredoka 500, 28–32 px, uppercase with a little tracking, white on a dark rounded box (#2c3a4b, radius 7 px, a 3 px hard shadow). The active tag turns accent red. A tag appears when its part is named and stays while the part matters; at most four on screen.
- **Numbers** appear on a tag or a small gauge only when they are in the film's FACTS.md; otherwise the tag carries a word, not a number.
- **Safe areas**: nothing readable in the bottom 20 % (platform buttons) or the top 8 %; the subject sits between 15 % and 60 % of the frame height, so caption and subject never overlap.
- For Chinese films the caption font must have the glyphs: use ZCOOL KuaiLe only for its ~200 characters, otherwise a CJK font the user provides.

## 5. Motion quality

- 30 fps for vertical feeds (24 is acceptable), smooth; every motion is a function of time, deterministic.
- **Timed to words**: each change has a start time taken from the narration's word timings (`words.json`) and lasts 0.4–1.2 s; captions switch on the word, motions start on it.
- **Flow**: a moving front travels along a pipe path at constant speed (a coloured segment or a train of small spheres), then the pipe stays filled; a level rises with an ease-out; a part turning is a constant angular speed, started and stopped with short eases.
- **Arrivals**: a part that is named pops in from 0 with a 10–15 % overshoot (`1 − e^(−k s)·cos(ω s)`), or slides up out of the ground; tags pop with the same curve, slightly faster.
- **Life**: water surfaces breathe slightly, trees sway a little, nothing is ever fully frozen.

## 6. Camera grammar

`THREE.PerspectiveCamera`, 30–40° vertical field of view, slightly above the ground looking down 10–20° at the cut. **One continuous move** through the whole film by default: slow drift on wide lines, a push towards the part a line is about, a pull back for the overview. Hard cuts only when a reference or the story asks for one per beat.

| Move | What it expresses | Can serve |
|---|---|---|
| Wide 3/4 on the cut | the whole system and its place | the opening; the summary |
| Push in to one chamber or part | "look here" | a term being explained |
| Lateral truck along the cut | a sequence along a path | the stages of a process; a pipe route |
| Rise over the ground then tilt down to the cut | above vs below | what you see vs what is hidden |
| Slow orbit a few degrees | depth of the model | holds on long lines |

Compute screen positions with `project()` before choosing a framing, so tags don't cover the subject and the subject never drops into the caption band.

## 7. Sound palette

- **Voice**: the user's own narration track, or a TTS voice; the voice drives all timing. Compressed, well above everything else.
- **Foley follows the system**: water trickle and gurgle for flow, a hollow knock for concrete, a soft click for a valve, a motor hum for a pump, an engine note for an engine; a light "pop" for tags arriving.
- **Beds**: outdoor air with distant birds for outdoor sets, room tone for workshops.
- **Music**: none by default (the user may add it later); when used, a light, steady, pitched-percussion loop ducked under the voice.
- **Mix**: −14 LUFS, true peak ≤ −1 dBTP, grain 0 (flat colour shimmers with grain).

## 8. Native moves

- **The flow follows the word**: the moment a part or a substance is named, its flow lights up in its colour and travels through the cut along its real path, and its tag pops on. *Fits content like:* where waste water goes; how fuel reaches a cylinder; how heat leaves a house.
- **The level tells the time**: a liquid or a pile rising or sinking inside the cut shows days or years passing in seconds. *Fits content like:* a tank filling; a reservoir in drought; sediment building up.
- **Cut deeper**: the cut plane steps back one layer to reveal the next part inside. *Fits content like:* an engine block, then a cylinder, then a piston; a wall, then its insulation.

## 9. Pitfalls of the medium

- A thin slab of grass or a cut-face strip running across the open cut draws a coloured line inside the tank → end it at the cut's edges.
- Open (single-sided) half cylinders render as broken shapes from the front → use full cylinders laid on the cut.
- Transparent liquid boxes sort badly with each other → no two transparent boxes overlapping; separate layers by a millimetre.
- A camera too low makes the background house loom over the subject → raise the camera, look down 10–20°.
- Soil that ends at a small depth shows sky below it at the bottom of the frame → make the ground very deep.
- Tags placed by eye drift off their part when the camera moves → always project from a 3D anchor every frame.
- Caption and subject in the same band → frame the subject between 15 % and 60 % of height before writing captions.

## 10. Engine

In `demo/` (three.js, no post-processing pass): `main.js` holds everything for this length — renderer and lights, `box()` / `pipe()` / `tree()` / `house()` builders, the cut faces, liquids with levels, a `flow()` front along a polyline, the word-timed timeline (`CUES`), the camera path, projected tags and caption cards, `window.TEXTS` and `window.EV`. `mix.py` builds foley and beds from `core/audio/sfx.py` at the event times. File map and build steps: [DEMO.md](DEMO.md).

## 11. Variation space

You decide the system (a septic tank, a pool pump, an engine, a water tower, a dam, a heat pump, a sewer, a brake), the set around it, the cast of liquids and parts, the palette within the colour logic, the opening, the ending, the camera path and the pacing. All far from our demo:

- Structures: **a problem then its solution** (the failure shown first in the cut, then the part that prevents it); **one drop's journey** (follow one substance from start to end through the cut); **then and now** (the old design and the new one side by side in the same cut).
- Openings: **the surface first** (an ordinary yard, then the ground slides open); **close on one part** then pull back to the system; **the failure** already happening.
- Endings: **the cycle restarts** (the first motion begins again); **back to the surface** (the cut closes, life goes on); **one last number** on a tag, from FACTS.md.

---

How our demo was made (story, shots, sound, build): [DEMO.md](DEMO.md). Read it after your treatment exists.
