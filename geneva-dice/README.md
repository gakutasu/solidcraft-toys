# Geneva Dice

A pocket-sized mechanical die. Flick the knurled thumb wheel on the side: a **Geneva drive** inside advances a dial one face per wheel turn, *click, click, click*, until it runs out of energy and a detent settles it on a face, which shows through the window in the lid.

![Geneva Dice rolling through all six faces](docs/geneva-dice.gif)

| How it works (lid and dial hidden) | Parts (first version) |
|---|---|
| ![Geneva drive in motion](docs/geneva-inside.gif) | ![Exploded view](docs/exploded.png) |

- The orange **driver** is the thumb wheel. Its pin enters one of the six slots of the yellow **Geneva wheel** and turns it exactly 60°, then its locking disc holds the wheel still for the rest of the turn (240° of dwell per turn).
- The white **dial** is keyed onto the Geneva wheel with a hex boss. Its pips are arranged so that opposite faces add up to 7, like a real die; the order in the window is 1-2-3-6-5-4.
- A **detent** peg on a flexure cut into the lid rides six notches on the dial rim. It clicks once per face, and because the Geneva drive can be back-driven mid-index, it pushes the mechanism out of a half-turned position so the window always ends on a whole face.
- No screws, springs or glue: five flat PLA parts, no supports. The lid presses onto the axle posts over small crush ribs.

Designed for the **Bambu Lab A1 mini** (180 × 180 × 180 mm). The largest part is 95 × 71 mm.

> **Status: designed and checked in CAD, not printed yet.** All clearances below were verified numerically, but tolerances depend on your printer and filament. Print [the parts](print/) and please report how it went.

## Print

**First, a 10-minute fit test (optional):** [fit-test.3mf](print/fit-test.3mf) is a peg with the toy's Ø6 post and 9 mm hex key, and a gauge with the toy's hole sizes. The post should turn freely in **6.50** (driver and Geneva bores) and go into **6.25** (the lid holes, which add crush ribs on top of that); the hex key should slide snugly into **9.35** (dial). If your printer prints tighter or looser, see [Fits and clearances](#fits-and-clearances).

| Part | File | Size (mm) | Orientation | Notes |
|---|---|---|---|---|
| Base | [base.stl](print/stl/base.stl) | 95 × 71 × 20.4 | floor down | tray with both axle posts |
| Driver | [driver.stl](print/stl/driver.stl) | Ø60 × 12 | wheel down | more infill = longer spin, see below |
| Geneva wheel | [geneva.stl](print/stl/geneva.stl) | 58 × 62 × 8.2 | flat side down | 15 % infill or less |
| Dial | [dial.stl](print/stl/dial.stl) | Ø58 × 2.2 | flat side down, pips up | 15 % infill or less |
| Lid | [lid.stl](print/stl/lid.stl) | 95 × 71 × 4.7 | top face down | detent peg and collar point up; clear PETG or PLA shows the mechanism |

- All parts in one file: [geneva-dice-all-parts.3mf](print/geneva-dice-all-parts.3mf). Every part is already laid on its print face; press **Arrange** (`A`) in Bambu Studio, since the parts come in at their assembled X/Y positions and overlap. The five parts do not fit one 180 × 180 plate with room to spare: print them on two plates (for example base + lid, then driver + Geneva + dial).
- Suggested settings: PLA, 0.4 mm nozzle, 0.2 mm layers, 3 walls, 15 % infill, no supports, no brim.
- **Driver:** print it at 100 % infill. It is the flywheel, and the Geneva wheel and dial take energy from it at every index: the heavier the driver and the lighter the wheel and dial, the more faces go by per flick (the review estimate: tripling the driver/wheel inertia ratio roughly triples the faces per flick). For the same reason print the Geneva wheel and the dial at low infill.
- **Lid:** printed in an opaque colour only the window shows; in clear PETG or PLA you see the Geneva drive work. Turn on elephant's-foot compensation (0.1-0.15 mm) so the engraved text on the bed side stays open.
- **Two-colour pips (optional):** [multicolor/dial-with-pips.3mf](print/multicolor/dial-with-pips.3mf) holds the dial and a pip inlay that fills the 0.8 mm recesses, as one object with two parts. Give the pips their own filament with the AMS lite. In single colour the recessed pips read fine, or fill them with a marker.

## Assemble

1. Drop the **driver** onto the post near the thumb opening, wheel side down, so the rim sticks out of the opening.
2. Turn the driver so its pin points away from the other post (towards the opening).
3. Drop the **Geneva wheel** onto the other post; it rests on the shoulder. Turn it so that a concave locking arc wraps the driver's locking disc.
4. Press the **dial** onto the hex boss of the Geneva wheel, pips up. Any of the six hex positions works.
5. Press the **lid** onto the two post tips. The detent peg has a chamfer and slides into a notch; the driver must be in its dwell (step 2) so the dial sits on a face, or the peg lands on the dial rim and the lid will not close.
6. Flick the wheel. A little dry PTFE lubricant on the pin and slots makes it run longer.

## Fits and clearances

| Where | Value |
|---|---|
| Axle posts / bores in driver and Geneva wheel | Ø6.0 / Ø6.5 (0.25 mm radial) |
| Post tips / lid holes | Ø6.0 / Ø6.25 with three crush ribs reaching Ø5.75 (0.125 mm radial interference) |
| Hex boss / dial hole | 9.0 / 9.35 mm across flats, 0.3 mm lead-in on the bed side |
| Driver pin / Geneva slot | Ø5.0 / 5.5 mm wide (0.25 mm each side) |
| Locking disc / Geneva locking arc | R12.75 / R13.0 (0.25 mm) |
| Vertical gaps between moving parts | 0.5 mm |

If the lid is too tight, trim the ribs with a knife or drill the holes to 6.3; if too loose, a drop of glue on the post tips holds it.

## How it was checked

Every number here comes from a measurement or an analysis run, not from looking at pictures.

| Check | Expected | Result |
|---|---|---|
| Geneva wheel volume after slots and locking arcs (CAD vs. independent 2D model in Python) | 8978.56 mm³ | 8978.56 mm³ |
| Geneva wheel volume after hub, key, bore and six Ø8 lightening holes (hand-computed) | 7465.92 mm³ | 7465.92 mm³ |
| Driver to Geneva minimum clearance over a full driver turn, Python sweep (1440 poses) | ≥ 0.25 mm | 0.250 mm |
| Same, measured in SolidCraft at 15 poses including pin entry and exit | ≥ 0.25 mm | 0.250 mm at every pose |
| Motion interference over one turn with the detent peg and crush ribs suppressed (SolidCraft `motion.interference`, 145 samples, 6 pairs) | clear | clear |
| Static interference of the assembly | only the detent preload and the crush ribs | Lid ↔ dial 0.75 mm³ at the peg (0.3 mm preload); base ↔ lid 0.92 mm³ at the ribs (hand estimate 0.93) |
| Detent peg to the lid plate it hangs beside, in the printed lid STL (it must not fuse) | ≥ 0.5 mm | 1.00 mm inside, 1.80 mm outside |
| Geneva horn tip width (printability) | ≥ 1.2 mm (3 lines) | 2.27 mm |
| Every sketch fully constrained | dof 0 | dof 0 (pip sketch excepted: fixed points) |
| Rebuild from an empty design with [the build script](cad/geneva-dice.build.ts) | same volumes | all six bodies within 1e-4 |
| Parameter change `C` 36 → 40 mm (axle distance) | rebuilds | rebuilds without errors (see limits) |
| Every part fits the A1 mini and lies flat on its print face | z min = 0 | yes, largest 95 × 71 mm |

The detent flexure is 1.6 × 2.0 mm, 24 mm from root to peg, with an R1 root fillet. It deflects 1.0 mm when the peg rides the rim and 0.3 mm in a notch: about 0.45 N and 12.5 MPa nominal bending stress in PLA (estimate, E = 3 GPa), below PLA's fatigue range of roughly 15-25 MPa. If it ever cracks, print the lid in PETG.

### Design review

After the first version an independent review (a separate agent, with its own STL slices and spin simulation) found, and this version fixes:

- The detent peg hung 0.1 mm beside the lid plate and would likely fuse to it in print. Now 1.0 mm.
- The detent was deep (1.5 mm deflection), which cost about 5 mJ of drag per face and stressed the flexure root near PLA's fatigue limit. The notches are now shallower (centre `dial_r + 1.3`) and the root is filleted.
- Two 0.75 mm walls: between the hex key flats and the bore (key now 9 mm across flats, 1.25 mm wall) and between the driver's relief cut and its bore (relief R31.8, 0.95 mm wall; the sweep still gives 0.250 mm clearance).
- The plain 6.25 lid holes would likely print loose; crush ribs added. The hex fit gets 0.35 mm instead of 0.25 mm and a lead-in.
- A flick was estimated to carry only 1-5 faces. Lightening holes take 17 % off the Geneva wheel, and the print settings now put the mass in the driver.

Not changed: when you press the thumb wheel down hard, it can tilt on its washer by its bore play and touch the underside of the Geneva wheel (estimate 0.6-0.9 mm lift against a 0.5 mm gap). It only rubs while pressed; a wider gap would move the whole z stack, so this waits for a real print to show whether it matters.

## Files

- [cad/geneva-dice.sc](cad/geneva-dice.sc): the SolidCraft design: parameters, features, components, the two revolute joints, motion studies `OneTurn` and `Demo`.
- [cad/geneva-dice.build.ts](cad/geneva-dice.build.ts): the whole design as one SolidCraft code-mode script. Run it with the `run_script` MCP tool on an empty design; it checks every stage against hand-computed volumes.
- [cad/geneva-dice.step](cad/geneva-dice.step): the assembly as STEP.
- [design/geneva_geometry.py](design/geneva_geometry.py): the Geneva geometry worked out independently in 2D (shapely) and swept over a full turn. `python geneva_geometry.py` prints `PASS` when every clearance holds.

### Design notes

- Axle distance `C` = 36 mm, 6 slots: crank radius `A = C·sin 30° = 18`, Geneva radius `√((C·cos 30°)² + 2.75²) = 31.30`.
- The textbook locking arc runs through the slot-mouth corners (R15.25 here), which leaves horns that taper to nothing, impossible to print with a 0.4 mm nozzle. The arc is R13 instead, which keeps the horns 2.27 mm wide at the tip and costs at most ±2° of free play just around pin entry and exit, which the detent takes up.
- The driver's relief cut (R31.8, centred 36 mm from the driver towards the pin) keeps 0.25 mm from the wheel through the whole index (the sweep) and leaves 0.95 mm of wall around the driver bore.

### Limits of the parametric model

`C`, the clearances and the z stack are parameters, and the Geneva wheel, driver, dial and housing follow them. The pip positions, the detent spring and a few edge picks are placed by numbers computed in the build script for `C` = 36; to change the size, edit the constants in the script and run it again.

---

## 日本語

親指でホイールを弾くと、中のジュネーブ機構がダイヤルを 1 回転ごとに 1 目ずつ送り、勢いが尽きたところで止まった目が蓋の窓に出る、メカ式のサイコロ。

- 5 部品、すべて平置きでサポート不要。ねじ・ばね・接着剤なし（蓋は軸の先端に、潰れリブで圧入）
- Bambu Lab A1 mini 用（最大の部品は 95 × 71 mm）
- 目は向かい合う面の和が 7 になる配置。窓に出る順は 1-2-3-6-5-4
- 蓋に切り込んだ板ばねのピンがダイヤルの切り欠きに入り、1 目ごとにクリックし、半端な位置で止まらないようにする
- ドライバ（親指ホイール）はフライホイールを兼ねる。ドライバは充填率 100 %、ジュネーブ車とダイヤルは低い充填率で刷ると長く回る
- 初版の後に別のエージェントがレビューし、指摘（ペグと蓋の板の溶着、薄い壁、緩い圧入、回る面の少なさ）を直した
- 状態: CAD 上の検証まで（干渉・隙間を数値で確認済み）。まだ印刷していない
