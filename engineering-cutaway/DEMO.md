# 3D Engineering Cutaway — how the demo was made

One example among many. Don't reuse its story, arc, shots, props or timings.

**From the well to the tank** · 20 s · 1080×1920 · 30 fps · no voice (the caption cards stand in for the narration words) · synthesized sound.

## Story

A sunny yard with a house and a water tower. The ground is cut open at the front. The camera finds the band of wet soil (groundwater), a concrete well rises out of the ground into it, a pump pops up beside it, water is pulled up the pipe, carried up the tower, and the tank fills. The camera pulls back to the whole yard.

| t (s) | Card | What changes | Camera |
|---|---|---|---|
| 0.5 | under | — (wide, the yard and its cut) | wide 3/4, distance 52 |
| 1.4 | your yard | — | drift |
| 3.0 | groundwater | the wet band brightens; GROUNDWATER tag (red) | push down to the band, 30 |
| 5.6 | a well | the well rises out of the ground (eo, 1.1 s); WELL tag | hold on the shaft, 34 |
| 8.0 | the pump | pump, pipes and tower appear (pop); PUMP tag | push to the pump, 24 |
| 10.0 | pulls it up | flow 1: well → pump, 6.5 m/s, lamp green, fan spins | hold |
| 12.6 | to the tank | flow 2: pump → up the tower → tank, 7 m/s; TANK tag | rise to the tower, 36 |
| 15.2 | fills it | tank level rises (eo, 2.4 s) | push to the tank, 22 |
| 17.6 | every tap | — | pull back wide, 54 |

Changes are visible at: cut faces and soil bands (whole film), one red accent on the newest tag (3.0, 5.6, 8.0, 12.6), caption cards at 66.5 % height (whole film), flow following the word (10.0, 12.6), level as time (15.2), one continuous camera move (whole film).

## Palette

Sky #7ec4ec → #e6f4fb · grass #86c95c · soil #8b4f33 / #7a4a32 / #5c3a28 · wet soil #4d5f63 → #3f86a8 when named · concrete #c9c9c3, cut #e3e2dc · water #4f9bb7 · flow #3fb4e6 with a pale head #c8f0ff · pump #2f6fb2 · tank cut face section yellow #f2c94c · tag #2c3a4b · accent #e8483b.

## Sound

`mix.py`: a soft brown-noise air bed and FM bird chirps, a `pop` per tag, a rumble and thump as the well rises, a thump when the pump is placed, a 96 Hz hum with harmonics from the moment it starts, a modulated band-passed gurgle for each flow (length = path length ÷ speed), a broadband pour for the tank filling. Event times come from `window.EV` (`events.mjs`). No music. Mastered by `mux.sh` to −14 LUFS, grain 0.

## Build

`demo/build.sh` (needs the library at `$LIB`, default `~/lemo-opuscar`, with `setup.sh deps` done): renders the picture with `video.mjs` (3 workers), exports events, mixes, muxes to `$OUT/test.mp4`.

## Which file draws what

`demo/main.js`, top to bottom:

- renderer, sky gradient sphere, hemisphere + sun with soft shadows;
- `box()` builder from min/max corners; the ground as soil bands with a hole for the shaft, a soil `plug` that fills it until the well rises; pebbles and water beads on the cut face;
- the well group (walls, cut faces, ring joints, water);
- `cyl()` pipes along polylines with sphere elbows; `makeFlow(path, speed)`: a blue tube that grows segment by segment with a bright head — the native move;
- pump group (pad, body, motor, fan, lamp); water tower legs, braces, open tank with yellow cut faces, a water box whose height is the level;
- house with an extruded gable roof, low-poly trees that sway, flattened hills;
- `CARDS` (caption words and times), `T` (event times), `POSES` (camera target, distance, azimuth per line), `camAt(t)` (eases between poses in the 2.2 s before each line, aims 14 % of the distance below the target so the subject sits above the caption band);
- `TAGS`: HTML tags projected from 3D anchors, popped on their line, newest in the accent, hidden while their anchor is outside 8–62 % of the height;
- `window.EV`, `window.render(t)`, `window.TEXTS(t)` (caption cards marked `pass`, they stand for subtitles).

`demo/index.html`: the page shell, the import map for three.js, the tag and caption CSS.
