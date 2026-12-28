# /// script
# requires-python = ">=3.11,<3.12"
# dependencies = ["bpy==4.3.0", "numpy<2"]
# ///
from pathlib import Path
import sys
from stills import bpy, studio, studio_floor, softbox, fabric, aim

def enable_clip(owner, clip):
    data = owner.animation_data
    if not data:
        return
    data.action = None
    for track in data.nla_tracks:
        track.mute = track.name != clip


def performance(scene,clip):
    scene.render.fps = 24
    bpy.ops.import_scene.gltf(filepath=str(Path("models/pair-live.glb").resolve()))
    for obj in scene.objects:
        enable_clip(obj,clip)
        keys = getattr(obj.data,'shape_keys',None)
        if keys:
            enable_clip(keys,clip)
    print("Tracks",sorted({track.name for obj in scene.objects if obj.animation_data for track in obj.animation_data.nla_tracks}),flush=True)
    scene.frame_start=0
    scene.frame_end=191
    fabric()


def lighting(scene):
    studio_floor()
    softbox((-4.2,-4.8,7.8),598,(1,0.91,0.81))
    softbox((4,-3.3,4.4),155,(0.76,0.86,1))
    softbox((2.8,2.5,6.1),470,(1,0.84,0.62))
    softbox((-2.3,2.4,5.5),345,(0.83,0.92,1))
    bpy.ops.object.camera_add(location=(0,-12.6,3.76))
    camera=bpy.context.object
    camera.data.lens=67
    aim(camera,(0,0,2.29))
    scene.camera=camera


def export(scene,frames):
    scene.render.film_transparent=False
    scene.render.resolution_x=960
    scene.render.resolution_y=800
    scene.cycles.samples=4
    scene.render.use_persistent_data=True
    scene.render.image_settings.color_mode='RGB'
    scene.render.image_settings.compression=10
    scene.frame_set(0)
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(Path("models/live.blend").resolve()),compress=True)
    for index in frames:
        scene.frame_set(index)
        scene.render.filepath=str(Path(f".cache/frames/{index:04d}.png").resolve())
        bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    scene=studio()
    performance(scene,'Demo')
    lighting(scene)
    selected=[int(value) for value in sys.argv[1:]]
    export(scene,selected)
