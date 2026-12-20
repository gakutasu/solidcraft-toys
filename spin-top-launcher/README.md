# Spin Top Launcher

A ripcord launcher for a spinning top, with a real gearbox inside. Pull the toothed ripcord out in one go: it turns a 12-tooth pinion, the 36-tooth gear on the same part drives a 12-tooth output pinion, so the top turns **three times faster** than the ripcord pinion, about 7 turns for one pull. Lift the launcher and the top stays behind on the table, spinning.

![Pulling the ripcord](docs/launcher.gif)

| Gear train (cover hidden) |
|---|
| ![Gears turning](docs/gears-inside.gif) |

- **Rack → compound gear (12T + 36T) → output pinion (12T)**, module 1.25, 20° involute teeth from SolidCraft's gear generator. The 12T pinions are profile-shifted +0.3 so their teeth are not undercut; the 36T gear is shifted −0.3, which keeps the standard 30 mm centre distance.
- The output shaft runs through the floor into a **hex socket** under the launcher. The top's hex spindle sits loosely in it: it takes the torque while you pull, and slides out when you lift.
- The ripcord is 161.5 mm long, so it fits the bed of the **Bambu Lab A1 mini** (180 × 180 mm) lying flat, as does every other part.
- Nine parts, no supports, no screws. Shaft, pinion and socket are press fits on a double-D; the cover presses onto three posts over crush ribs.

> **Status: designed and checked in CAD, not printed yet.** Every fit below was checked numerically, but the press fits depend on your printer. Print [the parts](print/) and please report how it went.

## Use

1. Push the ripcord into the slot on the ring side, teeth towards the gears, until the ring stops at the wall. It turns the gears backwards; that is fine.
2. Press the top's spindle up into the socket under the launcher.
3. Hold the grip with the top's tip resting on a table.
4. Pull the ring out hard, all the way. Lift the launcher straight up.

How fast: the top turns at 3 × (pull speed) / 7.5 mm. A 1 m/s pull gives about 400 rad/s (3800 rpm) and 0.3 J in the top; a 2 m/s pull gives about 7600 rpm and 1.3 J. The top body weighs 10.7 g with I = 4.0 × 10⁻⁶ kg·m² (computed from its STL at 100 % PLA).

## Print

| Part | File | Size (mm) | Notes |
|---|---|---|---|
| Housing | [housing.stl](print/stl/housing.stl) | 155 × 56 × 21 | floor down |
| Cover | [cover.stl](print/stl/cover.stl) | 75 × 56 × 2.5 | top face down; clear PETG/PLA shows the gears |
| Compound gear | [compound-gear.stl](print/stl/compound-gear.stl) | Ø46.7 × 14.6 | 36T down; 0.12 mm layers make better teeth |
| Output pinion | [output-pinion.stl](print/stl/output-pinion.stl) | Ø17.7 × 6 | |
| Output shaft | [output-shaft.stl](print/stl/output-shaft.stl) | 27.5 × 6 × 4.8 | lies on a flat: layers along the shaft |
| Socket | [socket.stl](print/stl/socket.stl) | Ø14 × 14 | hex opening down |
| Ripcord | [rack.stl](print/stl/rack.stl) | 161.5 × 28 × 8 | flat |
| Top spindle | [top-spindle.stl](print/stl/top-spindle.stl) | 27 × 6.9 × 6 | lies on a hex flat: layers along the spindle |
| Top body | [top-body.stl](print/stl/top-body.stl) | Ø50 × 8 | 100 % infill: its mass is the point |

- All parts in one file: [spin-top-launcher-all-parts.3mf](print/spin-top-launcher-all-parts.3mf), each laid on its print face. Press **Arrange** in Bambu Studio; they come in at their assembled X/Y positions. Two plates: housing + ripcord, then the rest.
- PLA, 0.4 mm nozzle, 0.2 mm layers (0.12 for the gears), 3 walls, 15 % infill except the top body, no supports.

## Assemble

1. Press the **output shaft** into the **output pinion** (double-D) so 10.4 mm of shaft sticks out below the pinion and 11.1 mm above.
2. Drop the shaft through the bearing hole in the floor, pinion on top of its washer.
3. From below, press the **socket** onto the shaft end, hex opening down, leaving a 0.5 mm gap to the floor.
4. Put the **compound gear** on the post, 36T side down.
5. Press the **cover** onto the three posts. The shaft's top end runs in the cover's bearing hole.
6. Press the **top spindle** into the **top body**'s hex hole, chamfered end up, so 8 mm of hex stands above the body.

## Fits and clearances

| Where | Value |
|---|---|
| Output shaft / bearings in floor and cover | Ø6.0 / Ø6.5 |
| Compound gear bore / post | Ø5.5 / Ø5.0 |
| Shaft / pinion and socket bores (double-D) | 6.0 × 4.8 / 6.1 × 4.9 (press; a drop of glue if loose) |
| Top spindle / socket hex | 6.0 / 6.3 across flats (slides out on lift) |
| Top spindle / top body hex | 6.0 / 6.15 across flats (press) |
| Posts / cover holes | Ø5.0 / Ø5.25 with three crush ribs (0.125 mm radial interference) |
| Gear backlash | 0.15 mm at each mesh |
| Ripcord in its channel | 0.3 mm to the back wall and the ledge, 0.5 mm to the cover |
| Gears on their floor washers; compound gear to cover; ripcord to the 36T gear below it | contact; 0.5 mm; 0.6 mm |

## How it was checked

| Check | Expected | Result |
|---|---|---|
| Gear volumes from the generator, then the compound gear after hub and bore (hand-computed) | 10167.72 mm³ | 10167.72 mm³ |
| Static interference of the whole assembly | only the cover's crush ribs | cover ↔ housing 0.97 mm³ at the ribs (hand estimate 0.97); no overlap in any mesh |
| Joint motion over the full pull: ripcord, compound gear and output (`motion.plot`) | 112 mm, 855.6°, −2566.9° | 112 mm, 855.6°, −2566.9° (7.13 turns) |
| Motion interference over the full pull, all part pairs except the ribbed cover (`motion.interference`, 113 samples) | clear | clear (9 pairs, not truncated) |
| Tooth clearance ripcord ↔ pinion and 36T ↔ output pinion at six poses | about the 0.15 backlash | 0.134-0.141 mm and 0.140-0.141 mm |
| Socket hex size, measured from the volume it cuts | 6.30 mm across flats | 6.300 mm; all three hex sketches dimensioned, dof 0 |
| Every part fits the A1 mini and lies flat on its print face (STL check) | z min = 0, ≤ 180 mm | yes, longest 161.5 mm (ripcord) |
| Rebuild from an empty design with [the build script](cad/spin-top-launcher.build.ts) | completes | completes, all checks pass |

A note for SolidCraft users: a `sketch.polygon.circumscribed` placed with plain numbers and then given a `vertical` constraint is not size-locked, and the solver shrank a 6.3 mm hexagon to 6.06 mm. The build script adds a diameter dimension to each hexagon's support circle and checks dof 0.

## Files

- [cad/spin-top-launcher.sc](cad/spin-top-launcher.sc): the SolidCraft design with components, the joints `SpinA`, `SpinOut` and `Pull`, the rack-and-pinion and gear links, and the motion study `PullOut`.
- [cad/spin-top-launcher.build.ts](cad/spin-top-launcher.build.ts): the whole design as one SolidCraft code-mode script; run it with the `run_script` MCP tool on an empty design.
- [cad/spin-top-launcher.step](cad/spin-top-launcher.step): the assembly as STEP.

---

## 日本語

ギア入りのコマ回し発射機。歯の付いたひも（ラック）を一気に引くと、12 歯 → 36 歯（同軸の 2 段歯車）→ 12 歯とつながり、コマがラック側のピニオンの 3 倍速、1 回引くと約 7 回転する。持ち上げるとコマだけが机に残って回り続ける。

- 9 部品、すべてサポートなし、ねじなし。A1 mini の板に収まる（最長はラックの 161.5 mm）
- 歯車は SolidCraft の歯車生成機能（モジュール 1.25、圧力角 20°）。12 歯は転位 +0.3 で切り下げを防ぎ、36 歯は −0.3 で軸間距離 30 mm を保つ
- コマの軸は六角で、受け口（対辺 6.3）に緩く入る。引く間はトルクを伝え、持ち上げると抜ける
- 確認: 引き切るまでの 113 姿勢で干渉なし、歯の隙間は 0.134〜0.141 mm、関節の動きは計算どおり（ラック 112 mm で出力 7.13 回転）
- 状態: CAD 上の検証まで。まだ印刷していない
