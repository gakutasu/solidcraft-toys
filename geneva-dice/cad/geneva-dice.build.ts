// Geneva Dice: complete build script for SolidCraft code mode.
// Run it on an empty design with the MCP tool `run_script` (source = this file).
// It adds the parameters, builds the five printed parts plus the pip inlay in their assembled
// positions, checks each stage against hand-computed numbers, then makes the components, joints
// and motion studies used for the interference checks and the animations.

// ---------------------------------------------------------------- parameters
const P: [string, string, string?][] = [
  ["C", "36 mm"], ["n", "6", ""], ["pin_d", "5 mm"], ["cl", "0.25 mm"],
  ["h_s", "pin_d/2 + cl"],
  ["R_out", "sqrt(pow(C*cos(180 deg/n), 2) + pow(h_s, 2))"],
  ["t_s", "sqrt(R_out*R_out - h_s*h_s)"],
  // Locking arc smaller than the corner-to-corner arc (15.25 mm) so the horns stay 2.3 mm wide
  ["lock_cut_r", "C*13/36"],
  ["A", "C*sin(180 deg/n)"],
  ["lock_r", "lock_cut_r - cl"],
  ["relief", "0.5 mm"],
  ["Gx", "C/2"], ["Dx", "-C/2"],
  ["zf", "2.4 mm"], ["gap", "0.5 mm"],
  ["z_fly", "zf + 0.8 mm"], ["fly_t", "6 mm"],
  ["z_gen", "z_fly + fly_t + gap"], ["gen_t", "5 mm"],
  ["z_dial", "z_gen + gen_t + 1 mm"], ["dial_t", "2.2 mm"],
  ["z_lid", "z_dial + dial_t + gap"], ["lid_t", "2 mm"],
  ["post_d", "6 mm"], ["bore_d", "post_d + 0.5 mm"], ["key_af", "9 mm"],
  ["fly_r", "C - 6 mm"], ["knurl_n", "40", ""],
  ["dial_r", "R_out - 2.3 mm"], ["pip_r0", "18.5 mm"],
  ["box_x0", "Dx - 24 mm"], ["box_x1", "Gx + R_out + 3.7 mm"], ["box_hw", "R_out + 4.2 mm"],
  ["box_r", "12 mm"], ["thumb_hw", "22 mm"],
];
for (const [name, expression, unit] of P) {
  if (unit !== undefined) parameters.add({ name, expression, unit });
  else parameters.add({ name, expression });
}

// ---------------------------------------------------------------- Geneva wheel (6 slots)
solid.cylinder({ radius: "R_out", height: "gen_t", base: ["Gx", 0, "z_gen"], operation: "new", body_name: "Geneva", name: "GenevaDisc" });
sketch.create({ plane: "XY", offset: "z_gen + gen_t", name: "SlotSketch" });
sketch.slot.center_to_center({
  p0: ["Gx + (C - A)*cos(180 deg/n)", "(C - A)*sin(180 deg/n)"],
  p1: ["Gx + (R_out + 3 mm)*cos(180 deg/n)", "(R_out + 3 mm)*sin(180 deg/n)"],
  width: "2*h_s",
});
check(sketch.solve({}).dof === 0, "SlotSketch dof 0");
sketch.finish({});
solid.extrude({ sketch: "SlotSketch", distance: "gen_t", direction: "negative", operation: "cut", targets: ["Geneva"], name: "Slot" });
sketch.create({ plane: "XY", offset: "z_gen + gen_t", name: "LockSketch" });
sketch.circle.center({ center: ["Gx + C", "0 mm"], radius: "lock_cut_r" });
check(sketch.solve({}).dof === 0, "LockSketch dof 0");
sketch.finish({});
solid.extrude({ sketch: "LockSketch", distance: "gen_t", direction: "negative", operation: "cut", targets: ["Geneva"], name: "LockArc" });
solid.pattern.circular({ features: ["Slot", "LockArc"], axis: { origin: ["Gx", 0, 0], dir: [0, 0, 1] }, count: "n", name: "GenevaPattern" });
expect({ bodies: 1, volume_mm3: 1795.712 * 5, tol: 1e-4 }); // profile area from design/geneva_geometry.py
solid.cylinder({ diameter: 12, height: "z_dial - z_gen - gen_t", base: ["Gx", 0, "z_gen + gen_t"], operation: "join", targets: ["Geneva"], name: "GenevaHub" });
sketch.create({ plane: "XY", offset: "z_dial", name: "KeySketch" });
sketch.polygon.circumscribed({ center: ["Gx", "0 mm"], diameter: "key_af", sides: 6, angle: 0 });
sketch.constraint.vertical({ line: "l1" });
check(sketch.solve({}).dof === 0, "KeySketch dof 0");
sketch.finish({});
solid.extrude({ sketch: "KeySketch", distance: "dial_t", operation: "join", targets: ["Geneva"], name: "GenevaKey" });
solid.cylinder({ diameter: "bore_d", height: 30, base: ["Gx", 0, "z_gen - 1 mm"], operation: "cut", targets: ["Geneva"], name: "GenevaBore" });
// Lightening holes under the locking arcs: less wheel inertia, so a flick carries over more faces
solid.cylinder({ diameter: 8, height: "gen_t + 2 mm", base: ["Gx + 13 mm", 0, "z_gen - 1 mm"], operation: "cut", targets: ["Geneva"], name: "Lightening" });
solid.pattern.circular({ features: ["Lightening"], axis: { origin: ["Gx", 0, 0], dir: [0, 0, 1] }, count: "n", name: "LighteningPattern" });
// disc + hub + 9 AF key - bore (8941.494 with the 8 AF key) - six 8 mm holes
expect({ bodies: 1, volume_mm3: 8941.494 + Math.sqrt(3) / 2 * (81 - 64) * 2.2 - 6 * Math.PI * 16 * 5, tol: 1e-4 });

// ---------------------------------------------------------------- Driver: thumb wheel + locking disc + pin
solid.cylinder({ radius: "fly_r", height: "fly_t", base: ["Dx", 0, "z_fly"], operation: "new", body_name: "Driver", name: "Flywheel" });
solid.chamfer({ edges: [[12, 0, 3.2], [12, 0, 9.2]], distance: 0.6, body: "Driver", name: "FlywheelChamfer" });
sketch.create({ plane: "XY", offset: "z_fly + fly_t", name: "LockDiscSketch" });
sketch.circle.center({ center: ["Dx", "0 mm"], radius: "lock_r" });
sketch.circle.center({ center: ["Dx - C", "0 mm"], radius: "R_out + relief" });
check(sketch.solve({}).dof === 0, "LockDiscSketch dof 0");
sketch.finish({});
solid.extrude({ sketch: "LockDiscSketch", profiles: [{ point: [-10, 0] }], distance: "z_gen + gen_t + gap - z_fly - fly_t", operation: "join", targets: ["Driver"], name: "LockDisc" });
solid.cylinder({ diameter: "pin_d", height: "z_gen + gen_t + gap - z_fly - fly_t", base: ["Dx - A", 0, "z_fly + fly_t"], operation: "join", targets: ["Driver"], name: "DrivePin" });
solid.chamfer({ edges: [[-33.5, 0, 15.2]], distance: 0.5, body: "Driver", name: "PinChamfer" });
solid.cylinder({ diameter: "bore_d", height: 30, base: ["Dx", 0, "z_fly - 1 mm"], operation: "cut", targets: ["Driver"], name: "DriverBore" });
sketch.create({ plane: "XY", offset: "z_fly", name: "KnurlSketch" });
sketch.circle.center({ center: ["Dx + fly_r + 0.8 mm", "0 mm"], radius: 1.5 });
sketch.dimension({ entities: ["c1"], type: "radius", value: "1.5 mm" });
check(sketch.solve({}).dof === 0, "KnurlSketch dof 0");
sketch.finish({});
solid.extrude({ sketch: "KnurlSketch", distance: "fly_t", operation: "cut", targets: ["Driver"], name: "Knurl" });
solid.pattern.circular({ features: ["Knurl"], axis: { origin: ["Dx", 0, 0], dir: [0, 0, 1] }, count: "knurl_n", name: "KnurlPattern" });
expect({ bodies: 2, volume_mm3: 7465.918 + 18614.059, tol: 1e-4 });

// ---------------------------------------------------------------- Dial with detent notches and dice pips
solid.cylinder({ radius: "dial_r", height: "dial_t", base: ["Gx", 0, "z_dial"], operation: "new", body_name: "Dial", name: "DialDisc" });
sketch.create({ plane: "XY", offset: "z_dial", name: "DialHexSketch" });
sketch.polygon.circumscribed({ center: ["Gx", "0 mm"], diameter: "key_af + 0.35 mm", sides: 6, angle: 0 });
sketch.constraint.vertical({ line: "l1" });
check(sketch.solve({}).dof === 0, "DialHexSketch dof 0");
sketch.finish({});
solid.extrude({ sketch: "DialHexSketch", distance: "dial_t", operation: "cut", targets: ["Dial"], name: "DialHex" });
{
  // Bed-side lead-in against elephant's foot
  const e: number[][] = [];
  for (let k = 0; k < 6; k++) e.push([18 + 4.675 * Math.cos(k * Math.PI / 3), 4.675 * Math.sin(k * Math.PI / 3), 15.7]);
  const c = solid.chamfer({ edges: e, distance: 0.3, body: "Dial", name: "DialHexLeadIn" });
  check(!c.warning, "hex lead-in picks on their edges");
}
sketch.create({ plane: "XY", offset: "z_dial", name: "NotchSketch" });
sketch.circle.center({ center: ["Gx + (dial_r + 1.3 mm)*cos(30 deg)", "(dial_r + 1.3 mm)*sin(30 deg)"], radius: 2 });
sketch.dimension({ entities: ["c1"], type: "radius", value: "2 mm" });
check(sketch.solve({}).dof === 0, "NotchSketch dof 0");
sketch.finish({});
solid.extrude({ sketch: "NotchSketch", distance: "dial_t", operation: "cut", targets: ["Dial"], name: "Notch" });
solid.pattern.circular({ features: ["Notch"], axis: { origin: ["Gx", 0, 0], dir: [0, 0, 1] }, count: "n", name: "NotchPattern" });
{
  const Gx = 18, R = 29.0, zm = 15.7 + 1.1;
  const phi = Math.acos((R * R + 30.3 * 30.3 - 4) / (2 * R * 30.3)) * 180 / Math.PI;
  const lips: number[][] = [];
  for (let k = 0; k < 6; k++) for (const sg of [-1, 1]) {
    const a = (30 + 60 * k + sg * phi) * Math.PI / 180;
    lips.push([Gx + R * Math.cos(a), R * Math.sin(a), zm]);
  }
  const f = solid.fillet({ edges: lips, radius: 0.8, body: "Dial", name: "NotchLips" });
  check(!f.warning, "notch lip picks on their edges");
}
{
  // Opposite faces add up to 7, as on a real die
  const Gx = 18, s = 4.2;
  const layouts: Record<number, number[][]> = {
    1: [[0, 0]],
    2: [[-s, -s], [s, s]],
    3: [[-s, -s], [0, 0], [s, s]],
    4: [[-s, -s], [-s, s], [s, -s], [s, s]],
    5: [[-s, -s], [-s, s], [s, -s], [s, s], [0, 0]],
    6: [[-s, -s], [0, -s], [s, -s], [-s, s], [0, s], [s, s]],
  };
  const faceValue = [1, 2, 3, 6, 5, 4];
  sketch.create({ plane: "XY", offset: "z_dial + dial_t", name: "PipSketch" });
  for (let k = 0; k < 6; k++) {
    const a = (60 * k) * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
    for (const [u, v] of layouts[faceValue[k]]) {
      const r = 18.5 + u;
      sketch.circle.center({ center: [Gx + r * ca - v * sa, r * sa + v * ca], radius: 1.6 });
    }
  }
  check(sketch.solve({}).profiles === 21, "21 pips");
  sketch.finish({});
}
solid.extrude({ sketch: "PipSketch", distance: 0.8, direction: "negative", operation: "cut", targets: ["Dial"], name: "PipRecess" });
solid.extrude({ sketch: "PipSketch", distance: 0.8, direction: "negative", operation: "new", touching: "one_body", body_name: "Pips", name: "PipInlay" });
expect({ bodies: 4, volume_mm3: 7465.918 + 18614.059 + 5489.235 + 21 * Math.PI * 1.6 * 1.6 * 0.8, tol: 1e-4 });

// ---------------------------------------------------------------- Base (tray with posts and thumb opening)
sketch.create({ plane: "XY", name: "BaseSketch" });
sketch.rectangle.rounded({ p0: ["box_x0", "-box_hw"], p1: ["box_x1", "box_hw"], radius: "box_r" });
check(sketch.solve({}).dof === 0, "BaseSketch dof 0");
sketch.finish({});
solid.extrude({ sketch: "BaseSketch", distance: "z_lid", operation: "new", body_name: "Base", name: "BaseBlock" });
solid.shell({ faces: [[5, 0, 18.4]], thickness: "zf", body: "Base", name: "BaseShell" });
solid.cylinder({ diameter: 12, height: 0.8, base: ["Dx", 0, "zf"], operation: "join", targets: ["Base"], name: "DriverWasher" });
solid.cylinder({ diameter: "post_d", height: "z_lid + lid_t - zf", base: ["Dx", 0, "zf"], operation: "join", targets: ["Base"], name: "DriverPost" });
solid.cylinder({ diameter: 10, height: "z_gen - zf", base: ["Gx", 0, "zf"], operation: "join", targets: ["Base"], name: "GenevaShoulder" });
solid.cylinder({ diameter: "post_d", height: "z_lid + lid_t - zf", base: ["Gx", 0, "zf"], operation: "join", targets: ["Base"], name: "GenevaPost" });
solid.chamfer({ edges: [[-15, 0, 20.4], [21, 0, 20.4]], distance: 0.5, body: "Base", name: "PostTips" });
solid.box({ length: 7, width: "2*thumb_hw", height: 20, corner: ["box_x0 - 3 mm", "-thumb_hw", "zf"], operation: "cut", targets: ["Base"], name: "ThumbOpening" });
solid.fillet({ edges: [[-42, 22, 10], [-42, -22, 10], [-39.6, 22, 10], [-39.6, -22, 10]], radius: 1.0, body: "Base", name: "ThumbEdges" });
solid.chamfer({ edges: [[5, -35.5, 0]], distance: 0.4, body: "Base", name: "BaseFootChamfer" });

// ---------------------------------------------------------------- Lid (window, collar, detent spring)
sketch.create({ plane: "XY", offset: "z_lid", name: "LidSketch" });
sketch.rectangle.rounded({ p0: ["box_x0", "-box_hw"], p1: ["box_x1", "box_hw"], radius: "box_r" });
check(sketch.solve({}).dof === 0, "LidSketch dof 0");
sketch.finish({});
solid.extrude({ sketch: "LidSketch", distance: "lid_t", operation: "new", body_name: "Lid", name: "LidPlate" });
solid.cylinder({ diameter: 10, height: "z_lid - z_dial", base: ["Dx", 0, "z_dial"], operation: "join", targets: ["Lid"], name: "DriverCollar" });
solid.cylinder({ diameter: "post_d + 0.25 mm", height: 10, base: ["Dx", 0, "z_dial - 1 mm"], operation: "cut", targets: ["Lid"], name: "LidDriverHole" });
solid.cylinder({ diameter: "post_d + 0.25 mm", height: 10, base: ["Gx", 0, "z_lid - 1 mm"], operation: "cut", targets: ["Lid"], name: "LidGenevaHole" });
solid.cylinder({ diameter: 18, height: 10, base: ["Gx + pip_r0", 0, "z_lid - 1 mm"], operation: "cut", targets: ["Lid"], name: "Window" });
solid.chamfer({ edges: [[18 + 18.5 + 9, 0, 20.4]], distance: 1.0, body: "Lid", name: "WindowChamfer" });
// Crush ribs: the lid presses onto the posts even when the printed holes come out a little large
for (const [hx, z0] of [["Dx", "z_dial"], ["Gx", "z_lid"]]) {
  const rib = solid.cylinder({ diameter: 1, height: `z_lid + lid_t - ${z0}`, base: [hx, "post_d/2 + 0.375 mm", z0], operation: "join", targets: ["Lid"], name: `Rib${hx}` });
  solid.pattern.circular({ features: [`Rib${hx}`], axis: { origin: [hx, 0, 0], dir: [0, 0, 1] }, count: 3, name: `Rib${hx}Pattern` });
}
// In-plane cantilever cut free in the lid; the peg on its tip rides the dial's notches.
// Free peg centre 29.3: 0.3 mm preload in a notch, 1.0 mm deflection on the rim; the peg stays 1 mm inside the slot.
solid.box({ length: 27.5, width: 5.4, height: 10, corner: [14.5, 27.0, "z_lid - 1 mm"], operation: "cut", targets: ["Lid"], name: "SpringSlot" });
solid.box({ length: 27.5, width: 1.6, height: "lid_t", corner: [15.5, 28.5, "z_lid"], operation: "join", targets: ["Lid"], name: "SpringBeam" });
solid.fillet({ edges: [[42, 28.5, 19.4], [42, 30.1, 19.4]], radius: 1, body: "Lid", name: "SpringRoot" });
solid.cylinder({ diameter: 2.6, height: "z_lid - z_dial - 0.2 mm", base: ["Gx", 29.3, "z_dial + 0.2 mm"], operation: "join", targets: ["Lid"], name: "DetentPeg" });
solid.chamfer({ edges: [[18, 28.0, 15.9]], distance: 0.6, body: "Lid", name: "PegChamfer" });
sketch.create({ plane: "XY", offset: "z_lid + lid_t", name: "LidTextSketch" });
sketch.text({ text: "GENEVA DICE", at: [-12, -26.5], height: 4, align: "center", vertical_align: "middle" });
sketch.finish({});
solid.extrude({ sketch: "LidTextSketch", distance: 0.5, direction: "negative", operation: "cut", targets: ["Lid"], name: "LidText" });
expect({ bodies: 6, volume_mm3: 7465.918 + 18614.059 + 5489.235 + 135.114 + 27277.795 + 12488.853, tol: 1e-4 });

// ---------------------------------------------------------------- looks and print faces
const mat = { metallic: 0, roughness: 0.5, dielectric_ior: 1.5 };
appearance.assign({ bodies: ["Base"], color: "#2b3a55", opacity: 1, pbr: mat });
appearance.assign({ bodies: ["Lid"], color: "#d9e2ec", opacity: 0.3 });
appearance.assign({ bodies: ["Driver"], color: "#e0662b", opacity: 1, pbr: mat });
appearance.assign({ bodies: ["Geneva"], color: "#f2c230", opacity: 1, pbr: mat });
appearance.assign({ bodies: ["Dial"], color: "#f7f5ef", opacity: 1, pbr: mat });
appearance.assign({ bodies: ["Pips"], color: "#1b1b1f", opacity: 1, pbr: mat });
body.print_face({ body: "Base", point: [5, 0, 0] });
body.print_face({ body: "Driver", point: [-3, 0, 3.2] });
body.print_face({ body: "Geneva", point: [18, 7.5, 9.7] });
body.print_face({ body: "Dial", point: [33, 0, 15.7] });
body.print_face({ body: "Lid", point: [-30, 10, 20.4] });

// ---------------------------------------------------------------- assembly, joints, motion studies
for (const [name, bodies] of [["Housing", ["Base"]], ["Lid", ["Lid"]], ["Driver", ["Driver"]], ["Wheel", ["Geneva", "Dial", "Pips"]]] as const) {
  component.create({ name, parent: "root", activate: false });
  component.move_bodies({ bodies: [...bodies], component: name });
}
occurrence.ground({ occurrence: "Housing:1", grounded: true });
occurrence.ground({ occurrence: "Lid:1", grounded: true });
joint.as_built({ type: "revolute", a: "Housing", b: "Driver", at: { occurrence: "Housing", point: [-18, 0, 0], z: [0, 0, 1] }, name: "DriverSpin" });
joint.as_built({ type: "revolute", a: "Housing", b: "Wheel", at: { occurrence: "Housing", point: [18, 0, 0], z: [0, 0, 1] }, name: "WheelSpin" });

// Geneva angle for a driver angle v (deg, 0 = pin pointing away from the wheel, the middle of the dwell)
function genevaAngle(v: number) {
  const C = 36, A = 18;
  const turn = Math.floor(v / 360 + 1e-9);
  const w = v - 360 * turn;
  let phi = 0;
  if (w > 240) phi = -60;
  else if (w >= 120) {
    const t = (w - 180) * Math.PI / 180;
    let psi = Math.atan2(A * Math.sin(t), A * Math.cos(t) - C) * 180 / Math.PI;
    if (psi < 0) psi += 360;
    phi = psi - 210;
  }
  return phi - 60 * turn;
}
function study(name: string, perTurn: number, turns: number) {
  const N = perTurn * turns, d: number[][] = [], g: number[][] = [];
  for (let i = 0; i <= N; i++) {
    const v = 360 * i / perTurn;
    d.push([i, v]);
    g.push([i, genevaAngle(v)]);
  }
  motion.study({ name, steps: N, keys: [{ joint: "DriverSpin", points: d }, { joint: "WheelSpin", points: g }] });
}
study("OneTurn", 144, 1);
study("Demo", 36, 6);
"built"
