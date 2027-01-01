"""Run with blender -b --factory-startup --python bake-motion.py."""
from pathlib import Path
import json
import bpy

root = Path(__file__).resolve().parent
scene = bpy.context.scene
scene.render.fps = 30
scene.frame_start, scene.frame_end = 1, 31
# Local joint angles in radians at heel strike, load, pass, lift and swing.
channels = {
    "thigh": [.39,.27,.08,-.14,-.34,-.37,-.22,.1,.44,.56,.48,.39],
    "knee": [-.09,-.29,-.19,-.1,-.12,-.29,-.66,-1.02,-.95,-.57,-.18,-.09],
    "shoulder": [-.32,-.27,-.16,0,.16,.28,.32,.27,.16,0,-.16,-.28],
    "pelvis": [.066,.056,.031,0,-.031,-.056,-.066,-.056,-.031,0,.031,.056],
    "hipRise": [0,-.013,.001,.019,.021,.01,0,-.013,.001,.019,.021,.01],
    "riderChest": [0,.004,.01,.016,.019,.02,.018,.014,.008,.003,0,-.001],
    "riderHead": [0,-.002,-.004,-.009,-.012,-.014,-.013,-.01,-.006,-.002,0,.001],
}
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete()
rig = {}
for name, values in channels.items():
    joint = bpy.data.objects.new(name, None)
    scene.collection.objects.link(joint)
    rig[name] = joint
    for i in range(-2,15):
        joint.location.z = values[i % 12]
        joint.keyframe_insert('location', index=2, frame=1+i*2.5)
    for key in joint.animation_data.action.fcurves[0].keyframe_points:
        key.interpolation = 'BEZIER'
        key.handle_left_type = key.handle_right_type = 'AUTO_CLAMPED'
samples = {name: [] for name in rig}
for frame in range(1,31):
    scene.frame_set(frame)
    for name,joint in rig.items():
        samples[name].append(round(joint.location.z,5))
data = '// Blender animation samples. Regenerate with bake-motion.py.\nconst motionClips='+json.dumps(samples,separators=(',',':'))+'\n'
for folder in (root,root/'yatra-web/public/ride'):
    (folder/'motion.js').write_text(data,encoding='utf8')
