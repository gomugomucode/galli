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
# Local targets in metres. Forward is +Z in the rider rig. Separate the
# planted foot, hip transfer and trailing boot so the boot clears the seat.
mount = {
    'weight':[0,.06,.28,.53,.65,.75,.87,.96,1],
    'lift':[0,.035,.093,.094,.066,.035,.004,-.018,0],
    'bend':[0,.12,.29,.4,.43,.32,.14,.04,0],
    'swingX':[-.22,-.29,-.37,-.28,.012,.255,.454,.568,.594],
    'swingY':[.36,.47,.74,1.03,1.16,1.03,.62,.18,.092],
    'swingZ':[.04,-.12,-.4,-.62,-.68,-.59,-.43,-.27,-.19],
    'support':[.29,.32,.34,.34,.34,.35,.45,.68,.81],
    'release':[0,0,0,.03,.09,.24,.6,.92,1],
}
channels.update({
    'shoulderRoll':[0,.018,.026,.019,0,-.013,-.019,-.013,0,.011,.018,.012],
    'anklePitch':[-.13,-.045,0,0,.025,.14,.31,.45,.24,.04,-.085,-.15],
    'runPitch':[-.07,.012,.13,.36,.61,.86,1.04,.83,.44,.12,-.086,-.139],
    'runThigh':[.56,.29,-.05,-.42,-.61,-.54,-.2,.37,.87,1.04,.93,.73],
    'runKnee':[-.58,-.79,-.61,-.34,-.38,-.86,-1.57,-1.98,-1.83,-1.37,-.89,-.53],
    'runArm':[-.93,-.91,-.74,-.44,-.08,.16,.32,.29,.15,-.13,-.51,-.79],
    'runRise':[0,-.052,-.078,-.044,.021,.048,0,-.052,-.078,-.044,.021,.048],
    'walkFoot':[.27,.16,.05,-.06,-.17,-.28,-.31,-.255,-.12,.055,.205,.303],
    'walkToe':[0,0,0,0,0,.017,.063,.124,.141,.104,.04,.008],
    'runFoot':[.41,.195,-.02,-.235,-.45,-.64,-.68,-.52,-.253,.047,.32,.534],
    'runToe':[0,0,0,.035,.13,.31,.54,.66,.52,.28,.125,.043],
    **mount,
})
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete()
rig = {}
for name, values in channels.items():
    joint = bpy.data.objects.new(name, None)
    scene.collection.objects.link(joint)
    rig[name] = joint
    for i in (range(9) if name in mount else range(-2,15)):
        joint.location.z = values[i % 12]
        joint.keyframe_insert('location', index=2, frame=1+i*(29/8 if name in mount else 2.5))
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
