"""Domino hero scene for the v3 variant.

Run headless:
  blender -b -P motion/blender/domino.py -- --mode preview --out /path/out
  blender -b -P motion/blender/domino.py -- --mode final   --out /path/out
Builds a light golden-hour set, simulates a rigid-body domino chain, bakes the
sim to keyframes, drives a camera that follows the falling wave and cranes to a
top-down end shot, then renders a PNG sequence.
"""
import argparse
import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
ap = argparse.ArgumentParser()
ap.add_argument("--mode", default="preview", choices=["preview", "final", "still"])
ap.add_argument("--out", required=True)
ap.add_argument("--frames", type=int, default=0, help="limit rendered frames (debug)")
args = ap.parse_args(argv)
OUT = Path(args.out)
OUT.mkdir(parents=True, exist_ok=True)

# ---------- scale (metres) ----------
H, W, T = 0.30, 0.15, 0.045  # domino height, width, thickness
GAP = 0.17  # centre-to-centre spacing along the path
N = 64
FPS = 60
SIM_END = 560
STEP = 2  # render every 2nd sim frame -> ~280 frames

IVORY = (0.86, 0.82, 0.76, 1)
SLATE = (0.23, 0.30, 0.33, 1)  # #3A4D55-ish
NAVY = (0.0, 0.006, 0.018, 1)  # #001025 linear-ish
LIME = (0.83, 1.0, 0.04, 1)  # #EBFF39 linear-ish

# ---------- reset ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = FPS
scene.frame_start = 1
scene.frame_end = SIM_END


def mat(name, color, rough=0.38, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = color
    b.inputs["Roughness"].default_value = rough
    if "Coat Weight" in b.inputs:
        b.inputs["Coat Weight"].default_value = coat
    return m


M_IVORY = mat("ivory", IVORY, 0.32, 0.25)
M_SLATE = mat("slate", SLATE, 0.45)
M_NAVY = mat("navy", NAVY, 0.3, 0.3)
M_LIME = mat("lime", LIME, 0.35, 0.2)

# ---------- ground ----------
bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, 0))
ground = bpy.context.object
gm = bpy.data.materials.new("ground")
gm.use_nodes = True
nt = gm.node_tree
bsdf = nt.nodes["Principled BSDF"]
bsdf.inputs["Roughness"].default_value = 0.55
noise = nt.nodes.new("ShaderNodeTexNoise")
noise.inputs["Scale"].default_value = 9.0
noise.inputs["Detail"].default_value = 8.0
ramp = nt.nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].color = (0.70, 0.64, 0.56, 1)
ramp.color_ramp.elements[1].color = (0.80, 0.75, 0.68, 1)
nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
ground.data.materials.append(gm)
bpy.context.view_layer.objects.active = ground
bpy.ops.rigidbody.object_add(type="PASSIVE")
ground.rigid_body.friction = 0.7

# ---------- path: walked at exact spacing, heading swings in an S ----------
def heading(sd):
    return math.radians(-20) + math.radians(58) * math.sin(2 * math.pi * sd / 7.0)

pts, heads = [], []
pos = Vector((-4.6, 1.2, 0))
sd, ds = 0.0, 0.005
for k in range(N):
    target = k * GAP
    while sd < target:
        h = heading(sd)
        pos = pos + Vector((math.cos(h), math.sin(h), 0)) * ds
        sd += ds
    pts.append(pos.copy())
    heads.append(heading(sd))
print(f"[domino] path span x {pts[0].x:.2f}..{pts[-1].x:.2f} y {min(p.y for p in pts):.2f}..{max(p.y for p in pts):.2f}", flush=True)

doms = []
for k, p in enumerate(pts):
    yaw = heads[k]
    bpy.ops.mesh.primitive_cube_add(size=1, location=(p.x, p.y, H / 2))
    d = bpy.context.object
    d.name = f"dom{k:03d}"
    d.scale = (T, W, H)
    bpy.ops.object.transform_apply(scale=True)
    d.rotation_euler = (0, 0, yaw)
    bev = d.modifiers.new("bevel", "BEVEL")
    bev.width = 0.006
    bev.segments = 3
    if k == N - 1:
        d.data.materials.append(M_LIME)
    elif k % 9 in (4,) or k % 13 == 7:
        d.data.materials.append(M_SLATE)
    else:
        d.data.materials.append(M_IVORY)
    bpy.ops.rigidbody.object_add(type="ACTIVE")
    rb = d.rigid_body
    rb.collision_shape = "BOX"
    rb.mass = 0.08
    rb.friction = 0.55
    rb.restitution = 0.02
    rb.collision_margin = 0.0008
    rb.linear_damping = 0.04
    rb.angular_damping = 0.08
    doms.append((d, yaw))

# tip the first domino forward so gravity starts the chain
d0, yaw0 = doms[0]
d0.rotation_euler = (0, math.radians(14), yaw0)
d0.location.z = H / 2 * math.cos(math.radians(14)) + 0.004

# the catch: a navy block just past the last domino
pl = pts[-1]
yawl = heads[-1]
fwd = Vector((math.cos(yawl), math.sin(yawl), 0))
bpy.ops.mesh.primitive_cube_add(size=1, location=(pl + fwd * (H * 0.78)) + Vector((0, 0, H * 0.6)))
stop = bpy.context.object
stop.name = "catch"
stop.scale = (T * 2.2, W * 1.6, H * 1.2)
bpy.ops.object.transform_apply(scale=True)
stop.rotation_euler = (0, 0, yawl)
sb = stop.modifiers.new("bevel", "BEVEL")
sb.width = 0.008
sb.segments = 3
stop.data.materials.append(M_NAVY)
bpy.ops.rigidbody.object_add(type="PASSIVE")

# ---------- simulate and bake to keyframes ----------
rbw = scene.rigidbody_world
rbw.point_cache.frame_start = 1
rbw.point_cache.frame_end = SIM_END
for attr, val in (("substeps_per_frame", 12), ("steps_per_second", 720), ("solver_iterations", 30)):
    if hasattr(rbw, attr):
        setattr(rbw, attr, val)

objs = [d for d, _ in doms]
track = {o.name: [] for o in objs}
tilt = []  # per frame, per domino tilt angle
for f in range(1, SIM_END + 1):
    scene.frame_set(f)
    dg = bpy.context.evaluated_depsgraph_get()
    row = []
    for o in objs:
        mw = o.evaluated_get(dg).matrix_world.copy()
        track[o.name].append(mw)
        up = mw.to_3x3() @ Vector((0, 0, 1))
        row.append(math.degrees(math.acos(max(-1, min(1, up.z)))))
    tilt.append(row)

fallen_final = sum(1 for a in tilt[-1] if a > 40)
print(f"[domino] fallen at end: {fallen_final}/{N}", flush=True)
print("[domino] last tilt", round(tilt[-1][-1], 1), flush=True)

# remove the sim, keyframe the recorded motion
for o in objs:
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.rigidbody.object_remove()
    o.select_set(False)
    for f, mw in enumerate(track[o.name], start=1):
        o.matrix_world = mw
        o.keyframe_insert("location", frame=f)
        o.keyframe_insert("rotation_euler", frame=f)
for o in (ground, stop):
    bpy.context.view_layer.objects.active = o
    bpy.ops.rigidbody.object_remove()
if scene.rigidbody_world:
    bpy.ops.rigidbody.world_remove()

# when did the wave end? first frame the last domino passes 25 degrees
end_wave = next((i for i, r in enumerate(tilt) if r[-1] > 25), SIM_END - 60) + 1
print(f"[domino] wave reaches the end at frame {end_wave}", flush=True)

# ---------- camera ----------
cam_data = bpy.data.cameras.new("cam")
cam = bpy.data.objects.new("cam", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam
cam_data.dof.use_dof = True
cam_data.dof.aperture_fstop = 2.2
focus = bpy.data.objects.new("focus", None)
scene.collection.objects.link(focus)
cam_data.dof.focus_object = focus
cam_data.sensor_width = 36

def wave_index(f):
    r = tilt[f - 1]
    return sum(1 for a in r if a > 30)

# smooth wavefront position
raw, rawh = [], []
for f in range(1, SIM_END + 1):
    i = min(N - 1, wave_index(f) + 2)
    raw.append(pts[i].copy())
    rawh.append(Vector((math.cos(heads[i]), math.sin(heads[i]), 0)))
sm = []
win = 40
for i in range(len(raw)):
    a = max(0, i - win)
    acc_v = Vector((0, 0, 0))
    for v in raw[a : i + 1]:
        acc_v += v
    sm.append(acc_v / (i + 1 - a))
smh = []
for i in range(len(rawh)):
    a = max(0, i - win)
    acc_v = Vector((0, 0, 0))
    for v in rawh[a : i + 1]:
        acc_v += v
    smh.append(acc_v.normalized())

centre = Vector((sum(p.x for p in pts) / N, sum(p.y for p in pts) / N, 0))
TOP_FROM = end_wave + 20
TOP_TO = min(SIM_END, TOP_FROM + 150)

def ease(t):
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)

# top-down end: path on the left, clear space on the right for the flat logo
top_target = centre + Vector((1.1, -0.2, 0))
top_pos = top_target + Vector((0.0, -0.01, 7.2))

for f in range(1, SIM_END + 1):
    tgt = sm[f - 1] + Vector((0, 0, H * 0.45))
    # follow: low, beside and slightly ahead, looking back at the wave
    tan = smh[f - 1]
    nrm = Vector((-tan.y, tan.x, 0))  # left of travel
    follow_pos = tgt - nrm * 1.25 + tan * 0.85 + Vector((0, 0, 0.38))
    k = ease((f - TOP_FROM) / (TOP_TO - TOP_FROM))
    pos = follow_pos.lerp(top_pos, k)
    look = tgt.lerp(top_target, k)
    cam.location = pos
    d = look - pos
    rot = d.to_track_quat("-Z", "Y" if k < 0.98 else "Y").to_euler()
    cam.rotation_euler = rot
    cam_data.lens = 58 + (34 - 58) * k
    cam_data.dof.aperture_fstop = 2.2 + 9 * k
    focus.location = tgt.lerp(top_target, k)
    cam.keyframe_insert("location", frame=f)
    cam.keyframe_insert("rotation_euler", frame=f)
    cam_data.keyframe_insert("lens", frame=f)
    cam_data.dof.keyframe_insert("aperture_fstop", frame=f)
    focus.keyframe_insert("location", frame=f)

LAST = TOP_TO + 30 if TOP_TO + 30 <= SIM_END else SIM_END
scene.frame_end = LAST

# ---------- light: golden hour ----------
sun_d = bpy.data.lights.new("sun", "SUN")
sun_d.energy = 4.2
sun_d.color = (1.0, 0.78, 0.56)
sun_d.angle = math.radians(2.5)
sun = bpy.data.objects.new("sun", sun_d)
scene.collection.objects.link(sun)
sun.rotation_euler = (math.radians(74), 0, math.radians(-128))  # low sun, long shadows

world = bpy.data.worlds.new("world")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes["Background"]
bg.inputs["Color"].default_value = (0.62, 0.70, 0.86, 1)
bg.inputs["Strength"].default_value = 0.55

# ---------- render ----------
r = scene.render
r.image_settings.file_format = "PNG"
r.image_settings.color_mode = "RGB"
scene.view_settings.view_transform = "AgX"
try:
    scene.view_settings.look = "AgX - Medium High Contrast"
except TypeError:
    pass

if args.mode == "preview":
    for name in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
        try:
            r.engine = name
            break
        except TypeError:
            continue
    r.resolution_x, r.resolution_y = 960, 540
    r.resolution_percentage = 100
    scene.frame_step = STEP * 2
else:
    r.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.get_devices()
    for dv in prefs.devices:
        dv.use = True
    scene.cycles.device = "GPU"
    scene.cycles.samples = 96 if args.mode == "final" else 128
    scene.cycles.use_denoising = True
    r.resolution_x, r.resolution_y = 1920, 1080
    r.resolution_percentage = 100
    r.film_transparent = False
    scene.frame_step = STEP

if args.frames:
    scene.frame_end = min(scene.frame_end, scene.frame_start + args.frames * scene.frame_step)

bpy.ops.wm.save_as_mainfile(filepath=str(OUT / "domino.blend"))

if args.mode == "preview":
    od = bpy.data.cameras.new("over")
    over = bpy.data.objects.new("over", od)
    scene.collection.objects.link(over)
    over.location = centre + Vector((0, 0, 14))
    over.rotation_euler = (0, 0, 0)
    od.lens = 24
    scene.camera = over
    for f in (1, end_wave, LAST):
        scene.frame_set(f)
        r.filepath = str(OUT / f"over-{f:04d}.png")
        bpy.ops.render.render(write_still=True)
    scene.camera = cam

if args.mode == "still":
    for f in (1, end_wave // 2, end_wave, LAST):
        scene.frame_set(f)
        r.filepath = str(OUT / f"still-{f:04d}.png")
        bpy.ops.render.render(write_still=True)
else:
    r.filepath = str(OUT / "f_")
    bpy.ops.render.render(animation=True)
print("[domino] done", flush=True)
