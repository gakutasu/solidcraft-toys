// Spin Top Launcher: complete build script for SolidCraft code mode.
// Run it on an empty design with the MCP tool `run_script` (source = this file).
// A toothed rack (ripcord) turns a 12T pinion; the 36T gear on the same part drives a 12T output
// pinion, so the top turns 3x faster than the rack pinion. The top's hex spindle sits loosely in
// the output socket and is left behind spinning when the launcher is lifted.

const m = 1.25, bl = 0.15, alpha = 20 * Math.PI / 180;
const xA = 30;                       // compound gear axis; output axis at the origin
const zf = 2.5, zg = 3.4;            // floor top, gear bottoms (0.9 mm thrust washers)
const zp = 10, zr = 18, zc = 18.5, tc = 2.5; // pinion A / rack band, cover bottom, cover thickness
const hx0 = -14.5, hx1 = 60.3, hy = 28, wall = 2.5;

// ---------------------------------------------------------------- gears (involute generator)
gear.insert({ module: m, teeth: 36, face_width: 5.5, profile_shift: -0.3, backlash: bl, name: "GearA" });
gear.insert({ module: m, teeth: 12, face_width: 8, profile_shift: 0.3, backlash: bl, name: "PinionA" });
gear.insert({ module: m, teeth: 12, face_width: 6, profile_shift: 0.3, backlash: bl, name: "Output" });
expect({ bodies: 3, volume_mm3: 9004.263 * 5.5 / 6 + 1453.308 + 1089.981, tol: 1e-4 });
body.rename({ body: "Body1", name: "GearA" });
body.rename({ body: "Body2", name: "PinionA" });
body.rename({ body: "Body3", name: "PinionB" });
occurrence.move({ occurrence: "GearA:1", translate: [xA, 0, zg] });
occurrence.move({ occurrence: "PinionA:1", translate: [xA, 0, zp] });
occurrence.move({ occurrence: "Output:1", translate: [0, 0, zg] });
// Half a pitch so a space of the output pinion faces a tooth of the 36T gear
occurrence.move({ occurrence: "Output:1", axis: [0, 0, 1], origin: [0, 0, 0], angle: "15 deg" });

// Compound gear A: 36T + spacer hub + 12T, one printed part on a fixed Ø8 post.
// The 36T is 5.5 wide so a gear tilted by its bore play stays clear of the rack above it (1.1 mm);
// the hub fills under the 12T up to its root circle (Ø12.56), so only the teeth overhang.
solid.cylinder({ diameter: 12.5, height: zp - zg - 5.5, base: [xA, 0, zg + 5.5], operation: "join", targets: ["GearA"], name: "HubA" });
component.move_bodies({ bodies: ["PinionA"], component: "GearA" });
solid.combine({ target: "GearA", tools: ["PinionA"], operation: "join", name: "CompoundA" });
solid.cylinder({ diameter: 8.4, height: 20, base: [xA, 0, zg - 1], operation: "cut", targets: ["GearA"], name: "BoreA" });
expect({ bodies: 2, volume_mm3: 9004.263 * 5.5 / 6 + 1453.308 + Math.PI * 6.25 * 6.25 * 1.1 - Math.PI * 4.2 * 4.2 * 14.6 + 1089.981, tol: 1e-4 });
solid.chamfer({ edges: [[xA + 4.2, 0, zg]], distance: 0.8, body: "GearA", name: "BoreALeadIn" }); // clears the post root fillet

// Output: double-D shaft pressed into pinion B and into the socket under the floor (holes at the nominal 6.0 x 4.8)
solid.cylinder({ diameter: 6, height: 10, base: [0, 0, zg - 1], operation: "new", body_name: "BoreToolB", name: "BoreToolB" });
solid.box({ length: 10, width: 4.8, height: 12, center: [0, 0, zg + 3], operation: "intersect", targets: ["BoreToolB"], name: "BoreToolBFlats" });
solid.combine({ target: "PinionB", tools: ["BoreToolB"], operation: "cut", name: "BoreB" });
solid.cylinder({ diameter: 6, height: zc + tc - 0.5 + 7, base: [0, 0, -7], operation: "new", body_name: "ShaftB", name: "ShaftRound" });
solid.box({ length: 8, width: 4.8, height: 40, center: [0, 0, 5], operation: "intersect", targets: ["ShaftB"], name: "ShaftFlats" });
solid.chamfer({ edges: [[3, 0, -7], [3, 0, 20.5]], distance: 0.4, body: "ShaftB", name: "ShaftEnds" });

solid.cylinder({ diameter: 14, height: 14, base: [0, 0, -14.5], operation: "new", body_name: "Socket", name: "SocketBody" });
// Blind D-bore: the shaft end bottoms out on a 0.5 mm web above the hex, which sets the socket height
solid.cylinder({ diameter: 6, height: 6.5, base: [0, 0, -7], operation: "new", body_name: "BoreToolS", name: "BoreToolS" });
solid.box({ length: 10, width: 4.8, height: 8, center: [0, 0, -4], operation: "intersect", targets: ["BoreToolS"], name: "BoreToolSFlats" });
solid.combine({ target: "Socket", tools: ["BoreToolS"], operation: "cut", name: "SocketBore" });
sketch.create({ plane: "XY", offset: -14.5, name: "SocketHexSketch" });
sketch.polygon.circumscribed({ center: ["0 mm", "0 mm"], diameter: "6.5 mm", sides: 6, angle: 0 });
sketch.constraint.vertical({ line: "l1" });
sketch.dimension({ entities: ["c1"], type: "diameter", value: "6.5 mm" }); // without it the solver shrinks the hexagon
check(sketch.solve({}).dof === 0, "hex 6.5 dof 0");
sketch.finish({});
solid.extrude({ sketch: "SocketHexSketch", distance: 7, operation: "cut", targets: ["Socket"], name: "SocketHex" });
{
  const e: number[][] = [];
  for (let k = 0; k < 6; k++) e.push([3.25 * Math.cos(k * Math.PI / 3), 3.25 * Math.sin(k * Math.PI / 3), -14.5]);
  const c = solid.chamfer({ edges: e, distance: 0.6, body: "Socket", name: "SocketLeadIn" });
  check(!c.warning, "socket lead-in picks: " + c.warning);
}
solid.chamfer({ edges: [[7, 0, -14.5], [7, 0, -0.5]], distance: 0.6, body: "Socket", name: "SocketEdges" });

// ---------------------------------------------------------------- spinning top: hex spindle + flywheel body
sketch.create({ plane: "XY", offset: -32, name: "SpindleSketch" });
sketch.polygon.circumscribed({ center: ["0 mm", "0 mm"], diameter: "6 mm", sides: 6, angle: 0 });
sketch.constraint.vertical({ line: "l1" });
sketch.dimension({ entities: ["c1"], type: "diameter", value: "6 mm" }); // without it the solver shrinks the hexagon
check(sketch.solve({}).dof === 0, "hex 6 dof 0");
sketch.finish({});
solid.extrude({ sketch: "SpindleSketch", distance: 24, operation: "new", body_name: "Spindle", name: "SpindleHex" });
solid.cylinder({ diameter: 6, height: 3, base: [0, 0, -35], operation: "join", targets: ["Spindle"], name: "SpindleTip" });
solid.chamfer({ edges: [[3, 0, -35]], distance: 2.4, body: "Spindle", name: "TipCone" });
{
  const e: number[][] = [];
  for (let k = 0; k < 6; k++) e.push([3 * Math.cos(k * Math.PI / 3), 3 * Math.sin(k * Math.PI / 3), -8]);
  solid.chamfer({ edges: e, distance: 0.5, body: "Spindle", name: "SpindleTopChamfer" });
}

solid.cylinder({ diameter: 50, height: 3, base: [0, 0, -24], operation: "new", body_name: "TopBody", name: "TopDisc" });
solid.cylinder({ diameter: 50, height: 8, base: [0, 0, -24], operation: "join", targets: ["TopBody"], name: "TopRim" });
solid.cylinder({ diameter: 42, height: 6, base: [0, 0, -21], operation: "cut", targets: ["TopBody"], name: "TopRimInside" });
solid.cylinder({ diameter: 12, height: 5, base: [0, 0, -21], operation: "join", targets: ["TopBody"], name: "TopHub" });
sketch.create({ plane: "XY", offset: -24, name: "TopHexSketch" });
sketch.polygon.circumscribed({ center: ["0 mm", "0 mm"], diameter: "6.15 mm", sides: 6, angle: 0 });
sketch.constraint.vertical({ line: "l1" });
sketch.dimension({ entities: ["c1"], type: "diameter", value: "6.15 mm" }); // without it the solver shrinks the hexagon
check(sketch.solve({}).dof === 0, "hex 6.15 dof 0");
sketch.finish({});
solid.extrude({ sketch: "TopHexSketch", distance: 8, operation: "cut", targets: ["TopBody"], name: "TopHex" });
solid.fillet({ edges: [[25, 0, -24]], radius: 1.5, body: "TopBody", name: "TopEdge" });
solid.fillet({ edges: [[25, 0, -16]], radius: 0.8, body: "TopBody", name: "TopRimEdge" });
sketch.create({ plane: "XY", offset: -16, name: "TopPatternSketch" });
for (let k = 0; k < 8; k++) {
  const a = k * Math.PI / 4;
  sketch.circle.center({ center: [16 * Math.cos(a), 16 * Math.sin(a)], radius: 2.2 });
}
sketch.finish({});
solid.extrude({ sketch: "TopPatternSketch", distance: 8, direction: "negative", operation: "cut", targets: ["TopBody"], name: "TopWindows" });

// ---------------------------------------------------------------- rack (ripcord) with pull ring
{
  const p = Math.PI * m;
  const xp = xA + 6 * m + 0.3 * m;            // rack datum line for the +0.3 shifted pinion
  const xt = xp - m, xr = xp + 1.25 * m, xb = 57.5, xbar = 39.94;
  const hs = (p / 2 - bl) / 2, ht = hs - m * Math.tan(alpha), hr = hs + 1.25 * m * Math.tan(alpha);
  check(ht > 0.3 && p - 2 * hr > 0.5, "rack tooth tip and root widths");
  const kmin = -26, kmax = 1, yk = (k: number) => p / 2 + k * p;  // a space centred on y = 0 faces pinion A's tooth on +x
  const yEnd = yk(kmax) + p / 2, yStart = yk(kmin) - p / 2;
  const pts: number[][] = [[xb, yStart - 2], [xb, 31], [xbar, 31], [xbar, yEnd], [xr, yEnd]];
  for (let k = kmax; k >= kmin; k--) pts.push([xr, yk(k) + hr], [xt, yk(k) + ht], [xt, yk(k) - ht], [xr, yk(k) - hr]);
  pts.push([xr, yStart - 2]);
  sketch.create({ plane: "XY", offset: zp, name: "RackSketch" });
  sketch.line({ points: pts, closed: true });
  sketch.finish({});
  solid.extrude({ sketch: "RackSketch", distance: zr - zp, operation: "new", body_name: "Rack", name: "RackBar" });
  sketch.create({ plane: "XY", offset: zp, name: "RackRingSketch" });
  sketch.circle.center({ center: [48.7, 43.4], radius: 14 });
  sketch.circle.center({ center: [48.7, 43.4], radius: 9 });
  sketch.finish({});
  solid.extrude({ sketch: "RackRingSketch", distance: zr - zp, operation: "join", targets: ["Rack"], name: "RackRing" });
  solid.chamfer({ edges: [[xb, yStart - 2, (zp + zr) / 2], [xr, yStart - 2, (zp + zr) / 2]], distance: 0.5, body: "Rack", name: "RackTailLeadIn" });
  solid.chamfer({ edges: [[xb, 0, zp], [xb, 0, zr]], distance: 0.4, body: "Rack", name: "RackBackChamfer" });
}
expect({ bodies: 7 });

// ---------------------------------------------------------------- housing: gearbox, rack guide, grip
sketch.create({ plane: "XY", name: "BoxSketch" });
sketch.rectangle.rounded({ p0: [hx0, -hy], p1: [hx1, hy], radius: 6 });
sketch.finish({});
solid.extrude({ sketch: "BoxSketch", distance: zc, operation: "new", body_name: "Housing", name: "Box" });
solid.shell({ faces: [[20, 0, zc]], thickness: wall, body: "Housing", name: "BoxShell" });
// Rack channel: the rack's back rides the +x wall, its bottom a ledge clear of the 36T gear (tip x 53.4)
solid.box({ length: 3.3, width: 2 * (hy - wall), height: 9.7 - zf, corner: [54.5, -(hy - wall), zf], operation: "join", targets: ["Housing"], name: "RackLedge" });
solid.box({ length: 57.8 - 36, width: 2 * hy + 2, height: zc - 9.7 + 1, corner: [36, -hy - 1, 9.7], operation: "cut", targets: ["Housing"], name: "RackSlots" });
solid.cylinder({ diameter: 12, height: zg - zf, base: [xA, 0, zf], operation: "join", targets: ["Housing"], name: "WasherA" });
solid.cylinder({ diameter: 12, height: zg - zf, base: [0, 0, zf], operation: "join", targets: ["Housing"], name: "WasherB" });
solid.cylinder({ diameter: 6.5, height: 10, base: [0, 0, -1], operation: "cut", targets: ["Housing"], name: "BearingB" });
// PostA carries the whole pull force on the 12T pinion: Ø8 (about 1/4 of the bending stress of Ø5) with a root fillet
for (const [n, x, y, d] of [["PostA", xA, 0, 8], ["PostC", -7, 19, 5], ["PostD", -7, -19, 5]] as const) {
  solid.cylinder({ diameter: d, height: zc + tc - zf, base: [x, y, zf], operation: "join", targets: ["Housing"], name: n });
}
solid.chamfer({ edges: [[xA + 4, 0, zc + tc], [-4.5, 19, zc + tc], [-4.5, -19, zc + tc]], distance: 0.5, body: "Housing", name: "PostTips" });
solid.fillet({ edges: [[xA + 4, 0, zg]], radius: 0.5, body: "Housing", name: "PostARoot" });
sketch.create({ plane: "XY", name: "GripSketch" });
sketch.rectangle.rounded({ p0: [-95, -13], p1: [hx0 + 1.5, 13], radius: 10 });
sketch.finish({});
solid.extrude({ sketch: "GripSketch", distance: zc, operation: "join", targets: ["Housing"], name: "Grip" });
sketch.create({ plane: "XY", offset: zc, name: "GripText" });
sketch.text({ text: "PULL x3", at: [-54, 0], height: 7, align: "center", vertical_align: "middle" });
sketch.finish({});
solid.extrude({ sketch: "GripText", distance: 0.6, direction: "negative", operation: "cut", targets: ["Housing"], name: "GripTextCut" });

// ---------------------------------------------------------------- cover
sketch.create({ plane: "XY", offset: zc, name: "CoverSketch" });
sketch.rectangle.rounded({ p0: [hx0, -hy], p1: [hx1, hy], radius: 6 });
sketch.finish({});
solid.extrude({ sketch: "CoverSketch", distance: tc, operation: "new", body_name: "Cover", name: "CoverPlate" });
solid.cylinder({ diameter: 6.5, height: 10, base: [0, 0, zc - 1], operation: "cut", targets: ["Cover"], name: "CoverBearingB" });
for (const [n, x, y, d] of [["A", xA, 0, 8], ["C", -7, 19, 5], ["D", -7, -19, 5]] as const) {
  solid.cylinder({ diameter: d + 0.25, height: 10, base: [x, y, zc - 1], operation: "cut", targets: ["Cover"], name: `CoverHole${n}` });
  solid.cylinder({ diameter: 1, height: tc, base: [x, y + d / 2 + 0.375, zc], operation: "join", targets: ["Cover"], name: `CoverRib${n}` });
  solid.pattern.circular({ features: [`CoverRib${n}`], axis: { origin: [x, y, 0], dir: [0, 0, 1] }, count: 3, name: `CoverRib${n}Pattern` });
}
solid.chamfer({ edges: [[20, -hy, zc + tc]], distance: 0.6, body: "Cover", name: "CoverEdge" });
// Six peep holes over the compound gear
sketch.create({ plane: "XY", offset: zc + tc, name: "CoverWindowSketch" });
for (let k = 0; k < 6; k++) sketch.circle.center({ center: [xA + 11.5 * Math.cos(k * Math.PI / 3 + Math.PI / 6), 11.5 * Math.sin(k * Math.PI / 3 + Math.PI / 6)], radius: 3.5 });
sketch.finish({});
solid.extrude({ sketch: "CoverWindowSketch", distance: tc, direction: "negative", operation: "cut", targets: ["Cover"], name: "CoverWindows" });
expect({ bodies: 9 });

// ---------------------------------------------------------------- looks, print faces
const mat = { metallic: 0, roughness: 0.5, dielectric_ior: 1.5 };
for (const [b, c] of [["Housing", "#1f6f8b"], ["GearA", "#f2c230"], ["PinionB", "#e0662b"], ["ShaftB", "#e0662b"], ["Socket", "#e0662b"],
  ["Rack", "#e84a5f"], ["Spindle", "#2b2d42"], ["TopBody", "#99d98c"]] as const) {
  appearance.assign({ bodies: [b], color: c, opacity: 1, pbr: mat });
}
appearance.assign({ bodies: ["Cover"], color: "#d9e2ec", opacity: 0.35 });
body.print_face({ body: "Housing", point: [20, 0, 0] });
body.print_face({ body: "Cover", point: [-5, 10, zc + tc] });
body.print_face({ body: "GearA", point: [xA + 15, 0, zg] });
body.print_face({ body: "PinionB", point: [5, 0, zg] });
body.print_face({ body: "ShaftB", point: [0, 2.4, 5] });
body.print_face({ body: "Socket", point: [5.5, 0, -14.5] });
body.print_face({ body: "Spindle", point: [3, 0, -20] });
body.print_face({ body: "TopBody", point: [10, 0, -24] });
body.print_face({ body: "Rack", point: [50, -50, zp] });

// ---------------------------------------------------------------- assembly, joints, motion
component.create({ name: "Frame", parent: "root", activate: false });
component.move_bodies({ bodies: ["Housing"], component: "Frame" });
component.create({ name: "Lid", parent: "root", activate: false });
component.move_bodies({ bodies: ["Cover"], component: "Lid" });
component.create({ name: "Ripcord", parent: "root", activate: false });
component.move_bodies({ bodies: ["Rack"], component: "Ripcord" });
component.move_bodies({ bodies: ["ShaftB", "Socket", "Spindle", "TopBody"], component: "Output" });
occurrence.ground({ occurrence: "Frame:1", grounded: true });
occurrence.ground({ occurrence: "Lid:1", grounded: true });
joint.as_built({ type: "revolute", a: "Frame", b: "GearA", at: { occurrence: "Frame", point: [xA, 0, 0], z: [0, 0, 1] }, name: "SpinA" });
joint.as_built({ type: "revolute", a: "Frame", b: "Output", at: { occurrence: "Frame", point: [0, 0, 0], z: [0, 0, 1] }, name: "SpinOut" });
joint.as_built({ type: "slider", a: "Frame", b: "Ripcord", at: { occurrence: "Frame", point: [50, 0, zp], z: [0, 1, 0] }, name: "Pull" });
joint.rack_pinion({ a: "SpinA", b: "Pull", radius: 6 * m });
joint.gear({ a: "SpinA", b: "SpinOut", ra: 18 * m, rb: 6 * m });
// The links run from SpinA, so the study keys SpinA: 112 mm of ripcord = 112 / 7.5 rad
motion.study({ name: "PullOut", steps: 112, keys: [{ joint: "SpinA", points: [[0, 0], [112, 112 / (6 * m) * 180 / Math.PI]] }] });
"built"
