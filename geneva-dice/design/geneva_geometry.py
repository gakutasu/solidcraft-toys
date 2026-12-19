"""2D design and clearance check of the 6-slot Geneva drive used by geneva-dice.

Driver centre D = (-C/2, 0), Geneva centre G = (+C/2, 0).
Run: python geneva_geometry.py  (needs numpy, shapely)
"""
import json
import math
import sys

import numpy as np
from shapely import affinity
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

N = 6
C = 36.0
PIN_D = 5.0
CL = 0.25          # radial running clearance at slots and locking arcs
LOCK_CUT_R = C * 13 / 36   # Geneva locking-arc radius; smaller than the corner-to-corner arc so the horns stay 2.3 mm wide
RELIEF_R = 32.0            # radius of the driver's relief cut, centred C from the driver towards the pin
RES = 128

A = C * math.sin(math.pi / N)        # crank radius (driver centre -> pin centre)
B = C * math.cos(math.pi / N)        # Geneva radius at pin entry
RP = PIN_D / 2
SLOT_W = PIN_D + 2 * CL
R_OUT = math.hypot(B, RP + CL)       # Geneva outer radius
SLOT_BOTTOM = C - A - RP - CL        # nearest radius the slot reaches (centre of end arc is RP+CL further out)
ALPHA = math.pi / 2 - math.pi / N    # half engagement angle of the driver

D = np.array([-C / 2, 0.0])
G = np.array([C / 2, 0.0])


def geneva_ref():
    """Geneva in its locked pose, centred on the origin: slots at 30+60k deg, lock arcs at 60k deg."""
    body = Point(0, 0).buffer(R_OUT, RES)
    for k in range(N):
        ang = math.radians(30 + 60 * k)
        u = np.array([math.cos(ang), math.sin(ang)])
        inner = u * (SLOT_BOTTOM + SLOT_W / 2)
        outer = u * (R_OUT + 5)
        body = body.difference(LineString([inner, outer]).buffer(SLOT_W / 2, RES, cap_style=1))
    r_cut = LOCK_CUT_R
    for k in range(N):
        ang = math.radians(60 * k)
        body = body.difference(Point(C * math.cos(ang), C * math.sin(ang)).buffer(r_cut, RES))
    return body, r_cut


def corner_point():
    """Slot-mouth corner of the arm on the 0 deg bisector, next to the 30 deg slot: on the slot edge at R_OUT."""
    ang = math.radians(30)
    u = np.array([math.cos(ang), math.sin(ang)])
    n = np.array([math.sin(ang), -math.cos(ang)])  # towards the 0 deg arm
    h = SLOT_W / 2
    t = math.sqrt(R_OUT ** 2 - h ** 2)
    return u * t + n * h


def driver_ref(lock_r, cut_r, cut_d):
    """Driver centred on the origin with its pin on +x."""
    disc = Point(0, 0).buffer(lock_r, RES)
    disc = disc.difference(Point(cut_d, 0).buffer(cut_r, RES))
    pin = Point(A, 0).buffer(RP, RES)
    return disc, pin


def geneva_angle(theta):
    """Geneva rotation (rad) from its locked pose for pin angle theta (0 = pin pointing at G).

    The slot at 210 deg takes the pin at theta = -ALPHA and leaves it at 150 deg at +ALPHA; outside the
    engagement the Geneva is locked (a turn of -60 deg is the same pose by symmetry).
    """
    t = (theta + math.pi) % (2 * math.pi) - math.pi
    if abs(t) < ALPHA:
        v = D + A * np.array([math.cos(t), math.sin(t)]) - G
        return math.atan2(v[1], v[0]) % (2 * math.pi) - math.radians(210), True
    return 0.0, False


def place(geom, centre, angle):
    g = affinity.rotate(geom, angle, origin=(0, 0), use_radians=True)
    return affinity.translate(g, centre[0], centre[1])


def sweep(lock_r, cut_r, cut_d, steps=1440):
    gen, _ = geneva_ref()
    disc, pin = driver_ref(lock_r, cut_r, cut_d)
    worst_disc = (1e9, None)
    worst_pin = (1e9, None)
    for i in range(steps):
        theta = 2 * math.pi * i / steps
        phi, engaged = geneva_angle(theta)
        g = place(gen, G, phi)
        d = place(disc, D, theta)
        p = place(pin, D, theta)
        dd = d.distance(g) if not d.intersects(g) else -d.intersection(g).area
        pd = p.distance(g) if not p.intersects(g) else -p.intersection(g).area
        if dd < worst_disc[0]:
            worst_disc = (dd, math.degrees(theta))
        if pd < worst_pin[0]:
            worst_pin = (pd, math.degrees(theta))
    return worst_disc, worst_pin


if __name__ == "__main__":
    gen, r_cut = geneva_ref()
    print(json.dumps({"A": A, "B": B, "R_OUT": R_OUT, "SLOT_W": SLOT_W, "SLOT_BOTTOM": SLOT_BOTTOM,
                      "lock_arc_r": r_cut, "lock_arc_depth_r": C - r_cut}, indent=1))
    lock_r = r_cut - CL
    print("corner-to-corner arc radius (thin horns):", float(np.linalg.norm(corner_point() - np.array([C, 0.0]))))
    print("lock_r", lock_r, "relief", C, RELIEF_R)
    (disc, at_d), (pin, at_p) = sweep(lock_r, RELIEF_R, C, steps=1440)
    print(f"min clearance locking disc/Geneva {disc:.3f} mm at {at_d:.2f} deg, pin/Geneva {pin:.3f} mm at {at_p:.2f} deg")
    ok = disc >= CL - 0.01 and pin >= CL - 0.01
    print("PASS" if ok else "FAIL")
    sys.exit(0 if ok else 1)
