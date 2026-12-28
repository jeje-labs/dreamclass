# /// script
# requires-python = ">=3.11,<3.12"
# dependencies = ["bpy==4.3.0", "numpy<2"]
# ///
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector

VIEWS = {
    "front": (0, 0),
    "strap": (0, 0),
    "turn": (34, 7),
    "side": (90, 4),
    "back": (161, 7),
    "joy": (0, 2),
    "sleep": (14, 4),
    "worry": (-24, 10),
}


def studio():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 12
    scene.cycles.max_bounces = 4
    scene.cycles.use_denoising = True
    scene.render.film_transparent = True
    scene.render.resolution_x = scene.render.resolution_y = 1280
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.view_settings.view_transform = "Khronos PBR Neutral"
    scene.world = bpy.data.worlds.new("Softbox")
    scene.world.color = (0.235, 0.236, 0.27)
    return scene


def aim(node, target):
    node.rotation_euler = (Vector(target) - node.location).to_track_quat("-Z", "Y").to_euler()


def softbox(position, power, tint):
    bpy.ops.object.light_add(type="AREA", location=position)
    light = bpy.context.object
    light.data.shape = "DISK"
    light.data.size = 3.7
    light.data.energy = power
    light.data.color = tint
    aim(light, (0, 0, 2))


def fabric():
    for surface in bpy.data.materials:
        if not surface.name.startswith(("fur", "knit")) or not surface.use_nodes:
            continue
        nodes = surface.node_tree.nodes
        shader = next(node for node in nodes if node.type == "BSDF_PRINCIPLED")
        shader.inputs["Sheen Weight"].default_value = 0.115
        noise = nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = 148
        noise.inputs["Detail"].default_value = 2
        bump = nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = 0.225
        bump.inputs["Distance"].default_value = 0.0045
        surface.node_tree.links.new(noise.outputs["Fac"], bump.inputs["Height"])
        surface.node_tree.links.new(bump.outputs["Normal"], shader.inputs["Normal"])


def portrait(scene, role, view):
    yaw, pitch = map(math.radians, VIEWS[view])
    middle = 2.34
    bpy.ops.object.camera_add(location=(11*math.sin(yaw), -11*math.cos(yaw), middle+11*math.tan(pitch)))
    camera = bpy.context.object
    camera.data.type = "ORTHO"
    camera.data.ortho_scale = 5.44 if view == "sleep" else 5.18
    aim(camera, (0, 0, middle))
    scene.camera = camera
    scene.render.filepath = str(Path(f"png/{role}-{view}.png").resolve())
    bpy.ops.render.render(write_still=True)


def render(role, view):
    scene = studio()
    pose = view if view in {"joy", "sleep", "worry", "strap"} else "smile"
    bpy.ops.import_scene.gltf(filepath=str(Path(f"models/{role}-{pose}.glb").resolve()))
    fabric()
    softbox((-3.7, -4.8, 7.4), 585, (1, 0.882, 0.76))
    softbox((4.1, -3.8, 3.2), 245, (0.74, 0.865, 1))
    softbox((1.9, 3, 5.8), 700, (1, 0.865, 0.655))
    portrait(scene, role, view)


def studio_floor():
    profile=[(-30,-0.002),(1.7,-0.002)]
    for step in range(1,49):
        angle=step*math.pi/96
        profile.append((1.7+4*math.sin(angle),3.998-4*math.cos(angle)))
    profile.append((5.7,24))
    vertices=[(x,y,z) for y,z in profile for x in (-24,24)]
    faces=[(i,i+1,i+3,i+2) for i in range(0,len(vertices)-2,2)]
    sweep=bpy.data.meshes.new("Sweep")
    sweep.from_pydata(vertices,[],faces)
    for face in sweep.polygons:
        face.use_smooth=True
    bpy.context.collection.objects.link(bpy.data.objects.new("Studio floor",sweep))
    material=bpy.data.materials.new("Porcelain")
    material.diffuse_color=(0.625,0.697,0.735,1)
    material.roughness=0.96
    sweep.materials.append(material)


def duo(save_only=False):
    scene=studio()
    scene.render.film_transparent=False
    bpy.ops.import_scene.gltf(filepath=str(Path("models/pair.glb").resolve()))
    fabric()
    studio_floor()
    softbox((-4.2,-4.8,7.8),598,(1,0.91,0.81))
    softbox((4,-3.3,4.4),155,(0.76,0.86,1))
    softbox((2.8,2.5,6.1),470,(1,0.84,0.62))
    softbox((-2.3,2.4,5.5),345,(0.83,0.92,1))
    bpy.ops.object.camera_add(location=(0,-12.6,3.94))
    camera=bpy.context.object
    camera.data.lens=73
    aim(camera,(0,0,2.265))
    scene.camera=camera
    scene.render.resolution_x=1680
    scene.render.resolution_y=1500
    scene.cycles.samples=28
    bpy.ops.file.pack_all()
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=str(Path("models/studio.blend").resolve()), compress=True)
    if save_only:
        return
    scene.render.filepath=str(Path("00-studio.png").resolve())
    bpy.ops.render.render(write_still=True)


def main(args):
    Path("png").mkdir(exist_ok=True)
    if args == ["blend"]:
        duo(save_only=True)
        return
    roles = ("mongmong", "haemong")
    if args[:1] and args[0] in roles:
        roles = (args.pop(0),)
    if not args or "duo" in args:
        duo()
    for angle in args or VIEWS:
        if angle == "duo":
            continue
        for character in roles:
            if character == "haemong" and angle in {"worry","strap"}:
                continue
            render(character,angle)


if __name__ == "__main__":
    main(sys.argv[1:])
