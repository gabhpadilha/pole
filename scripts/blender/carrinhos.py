"""
Carrinhos do Pole no estilo de carrinho de brinquedo (die-cast), renderizados no Blender.

Teste de 2026-12-08: um carro por raridade, do mais simples (comum) ao mais sofisticado
(lendária). A carroceria sai na cor do piloto (`cor=` em hex); fundo transparente com
sombra no chão (shadow catcher), para o carro entrar por cima da carta no app.

Como rodar (Blender como módulo Python, `pip install bpy`):
    python carrinhos.py -- carro=comum cor=e1252f out=/tmp/carro.png rx=1000 ry=700 samples=48
"""

import math
import sys

import bpy
from mathutils import Vector


def args() -> dict[str, str]:
    raw = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    return dict(item.split("=", 1) for item in raw)


ARGS = args()
CAR = ARGS.get("carro", "comum")
COLOR_HEX = ARGS.get("cor", "e1252f")
OUT = ARGS.get("out", "/tmp/carro.png")
RX, RY = int(ARGS.get("rx", 1000)), int(ARGS.get("ry", 700))
SAMPLES = int(ARGS.get("samples", 48))


def srgb_to_linear(channel: float) -> float:
    return channel / 12.92 if channel <= 0.04045 else ((channel + 0.055) / 1.055) ** 2.4


def hex_color(value: str) -> tuple[float, float, float, float]:
    r, g, b = (int(value[i : i + 2], 16) / 255 for i in (0, 2, 4))
    return (srgb_to_linear(r), srgb_to_linear(g), srgb_to_linear(b), 1.0)


# ---------------------------------------------------------------- cena limpa
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def link(obj: bpy.types.Object) -> bpy.types.Object:
    scene.collection.objects.link(obj)
    return obj


# ---------------------------------------------------------------- materiais
def material(name: str, color, metallic=0.0, roughness=0.5, coat=0.0, transmission=0.0, emission=None):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = color
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Coat Weight"].default_value = coat
    bsdf.inputs["Coat Roughness"].default_value = 0.03
    bsdf.inputs["Transmission Weight"].default_value = transmission
    if emission:
        bsdf.inputs["Emission Color"].default_value = emission
        bsdf.inputs["Emission Strength"].default_value = 4.0
    return mat


LIVERY = hex_color(COLOR_HEX)
PAINT = material("MAT-pintura", LIVERY, metallic={"comum": 0.0, "rara": 0.15, "epica": 0.35, "lendaria": 0.6}[CAR], roughness=0.28, coat=1.0)
GLASS = material("MAT-vidro", (0.02, 0.025, 0.035, 1), metallic=0.0, roughness=0.05, coat=1.0)
RUBBER = material("MAT-pneu", (0.015, 0.015, 0.017, 1), roughness=0.75)
CHROME = material("MAT-cromo", (0.92, 0.93, 0.95, 1), metallic=1.0, roughness=0.08)
GOLD = material("MAT-ouro", (1.0, 0.72, 0.28, 1), metallic=1.0, roughness=0.15)
SILVER = material("MAT-prata", (0.75, 0.76, 0.78, 1), metallic=1.0, roughness=0.3)
WHITE = material("MAT-faixa", (0.9, 0.9, 0.88, 1), roughness=0.3, coat=1.0)
LAMP = material("MAT-farol", (1, 0.95, 0.8, 1), emission=(1, 0.92, 0.7, 1))
TAIL = material("MAT-lanterna", (0.6, 0.02, 0.02, 1), emission=(1, 0.05, 0.03, 1))


# ---------------------------------------------------------------- peças
def profile_solid(name, points, width, mat, bevel=0.08, y=0.0):
    """Sólido a partir do perfil de lado (x = comprimento, z = altura), com a largura em y."""
    half = width / 2
    verts = [(x, y - half, z) for x, z in points] + [(x, y + half, z) for x, z in points]
    n = len(points)
    faces = [list(range(n))[::-1], list(range(n, 2 * n))]
    for i in range(n):
        j = (i + 1) % n
        faces.append([i, j, j + n, i + n])
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = link(bpy.data.objects.new(name, mesh))
    obj.data.materials.append(mat)
    mod = obj.modifiers.new("Bevel", "BEVEL")
    mod.width = bevel
    mod.segments = 5
    mod.limit_method = "ANGLE"
    for poly in mesh.polygons:
        poly.use_smooth = True
    obj.modifiers.new("Smooth", "WEIGHTED_NORMAL")
    return obj


def box(name, loc, size, mat, bevel=0.03):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(scale=True)
    obj.data.materials.append(mat)
    mod = obj.modifiers.new("Bevel", "BEVEL")
    mod.width, mod.segments = bevel, 3
    bpy.ops.object.shade_smooth()
    return obj


def cylinder(name, loc, radius, depth, mat, axis="y", verts=48, bevel=0.02):
    rot = {"y": (math.radians(90), 0, 0), "x": (0, math.radians(90), 0), "z": (0, 0, 0)}[axis]
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    if bevel:
        mod = obj.modifiers.new("Bevel", "BEVEL")
        mod.width, mod.segments = bevel, 3
        mod.limit_method = "ANGLE"
    bpy.ops.object.shade_smooth()
    return obj


def wheel(x, y, radius, width, rim_mat, spokes=0):
    side = 1 if y > 0 else -1
    cylinder(f"GEO-pneu_{x}_{y}", (x, y, radius), radius, width, RUBBER, bevel=radius * 0.18)
    cylinder(f"GEO-aro_{x}_{y}", (x, y + side * width * 0.08, radius), radius * 0.62, width * 0.9, rim_mat, bevel=0.015)
    cylinder(f"GEO-cubo_{x}_{y}", (x, y + side * width * 0.5, radius), radius * 0.16, 0.06, CHROME, bevel=0.01)
    # Roda de raios: furos escuros entre os raios, na face do aro.
    for k in range(spokes):
        angle = 2 * math.pi * k / spokes + math.pi / 2
        d = radius * 0.36
        cylinder(
            f"GEO-furo_{x}_{y}_{k}",
            (x + math.cos(angle) * d, y + side * width * 0.5, radius + math.sin(angle) * d),
            radius * 0.13,
            0.05,
            RUBBER,
            verts=24,
            bevel=0.0,
        )


# ---------------------------------------------------------------- carros
def comum():
    """Hatch de rua: caixa arredondada, cabine alta, rodas iguais com calota prata."""
    profile_solid(
        "GEO-carroceria",
        [(-2.0, 0.28), (2.0, 0.28), (2.08, 0.55), (1.95, 0.78), (0.95, 0.9), (-1.85, 0.95), (-2.06, 0.72)],
        1.7,
        PAINT,
        bevel=0.12,
    )
    profile_solid(
        "GEO-cabine",
        [(0.95, 0.88), (0.25, 1.42), (-1.25, 1.46), (-1.8, 0.93)],
        1.42,
        GLASS,
        bevel=0.1,
    )
    box("GEO-farol_e", (2.05, -0.55, 0.62), (0.06, 0.32, 0.14), LAMP)
    box("GEO-farol_d", (2.05, 0.55, 0.62), (0.06, 0.32, 0.14), LAMP)
    box("GEO-lanterna_e", (-2.06, -0.6, 0.75), (0.05, 0.28, 0.12), TAIL)
    box("GEO-lanterna_d", (-2.06, 0.6, 0.75), (0.05, 0.28, 0.12), TAIL)
    for x in (1.35, -1.35):
        for y in (0.86, -0.86):
            wheel(x, y, 0.4, 0.34, SILVER)


def rara():
    """Hatch preparado: mais baixo, faixa dupla, rabeta, para-choque escuro e rodas de furos."""
    profile_solid(
        "GEO-carroceria",
        [(-2.0, 0.24), (2.05, 0.24), (2.12, 0.5), (1.98, 0.72), (0.95, 0.84), (-1.85, 0.9), (-2.06, 0.68)],
        1.76,
        PAINT,
        bevel=0.11,
    )
    profile_solid("GEO-cabine", [(0.95, 0.82), (0.25, 1.3), (-1.25, 1.33), (-1.8, 0.88)], 1.44, GLASS, bevel=0.1)
    for y in (-0.17, 0.17):
        profile_solid(f"GEO-faixa_{y}", [(2.0, 0.725), (0.95, 0.845), (0.95, 0.86), (2.0, 0.74)], 0.15, WHITE, bevel=0.004, y=y)
    box("GEO-rabeta", (-1.9, 0, 0.98), (0.3, 1.6, 0.06), PAINT, bevel=0.02)
    box("GEO-parachoque", (2.1, 0, 0.3), (0.12, 1.7, 0.12), RUBBER, bevel=0.03)
    box("GEO-farol_e", (2.1, -0.55, 0.58), (0.06, 0.32, 0.12), LAMP)
    box("GEO-farol_d", (2.1, 0.55, 0.58), (0.06, 0.32, 0.12), LAMP)
    box("GEO-lanterna", (-2.07, 0, 0.72), (0.05, 1.2, 0.1), TAIL)
    for x in (1.35, -1.35):
        for y in (0.88, -0.88):
            wheel(x, y, 0.42, 0.36, SILVER, spokes=5)


def epica():
    """Cupê de pista em cunha: capô com entrada de ar, asa alta, escapamentos e rodas cromadas maiores atrás."""
    profile_solid(
        "GEO-carroceria",
        [(-2.15, 0.26), (2.25, 0.22), (2.3, 0.38), (1.05, 0.6), (-0.3, 0.72), (-2.05, 0.8), (-2.2, 0.6)],
        1.8,
        PAINT,
        bevel=0.1,
    )
    profile_solid("GEO-cabine", [(1.0, 0.58), (0.05, 1.08), (-0.9, 1.1), (-1.95, 0.8)], 1.4, GLASS, bevel=0.1)
    profile_solid("GEO-teto", [(0.0, 1.07), (-0.85, 1.09), (-0.85, 1.12), (-0.02, 1.1)], 1.2, PAINT, bevel=0.02)
    box("GEO-tomada", (1.45, 0, 0.6), (0.55, 0.5, 0.12), RUBBER, bevel=0.04)
    box("GEO-asa", (-2.0, 0, 1.25), (0.45, 1.85, 0.05), PAINT, bevel=0.02)
    for y in (-0.6, 0.6):
        box(f"GEO-suporte_{y}", (-1.95, y, 1.0), (0.16, 0.05, 0.45), RUBBER, bevel=0.01)
    box("GEO-splitter", (2.2, 0, 0.2), (0.35, 1.85, 0.04), RUBBER, bevel=0.01)
    for side in (-1, 1):
        cylinder(f"GEO-escape_{side}", (-2.2, side * 0.45, 0.4), 0.08, 0.3, CHROME, axis="x", verts=32, bevel=0.0)
    box("GEO-farol_e", (2.27, -0.6, 0.35), (0.05, 0.3, 0.07), LAMP)
    box("GEO-farol_d", (2.27, 0.6, 0.35), (0.05, 0.3, 0.07), LAMP)
    box("GEO-lanterna", (-2.2, 0, 0.66), (0.05, 1.4, 0.07), TAIL)
    for y in (0.86, -0.86):
        wheel(1.5, y, 0.38, 0.32, CHROME, spokes=5)
    for y in (0.9, -0.9):
        wheel(-1.4, y, 0.46, 0.44, CHROME, spokes=5)


def lendaria():
    """Hot rod de exibição: frente baixa, rodas traseiras enormes, motor cromado
    saindo do capô, escapamentos laterais, aerofólio e rodas douradas de raios."""
    profile_solid(
        "GEO-carroceria",
        [(-2.15, 0.34), (2.25, 0.24), (2.35, 0.4), (1.1, 0.62), (-0.55, 0.74), (-2.0, 0.86), (-2.22, 0.62)],
        1.72,
        PAINT,
        bevel=0.1,
    )
    profile_solid(
        "GEO-cabine",
        [(-0.25, 0.72), (-0.7, 1.12), (-1.45, 1.14), (-1.78, 0.84)],
        1.3,
        GLASS,
        bevel=0.09,
    )
    # Faixa dupla branca no capô.
    for y in (-0.16, 0.16):
        profile_solid(f"GEO-faixa_{y}", [(2.3, 0.405), (1.1, 0.625), (1.1, 0.645), (2.3, 0.425)], 0.14, WHITE, bevel=0.005, y=y)
    # Motor: bloco, compressor e cornetas.
    box("GEO-motor_bloco", (0.45, 0, 0.72), (0.85, 0.7, 0.22), CHROME, bevel=0.04)
    box("GEO-compressor", (0.45, 0, 0.92), (0.7, 0.42, 0.2), SILVER, bevel=0.05)
    for i, x in enumerate((0.2, 0.45, 0.7)):
        for y in (-0.1, 0.1):
            cylinder(f"GEO-corneta_{i}_{y}", (x, y, 1.1), 0.075, 0.22, CHROME, axis="z", verts=32, bevel=0.01)
    # Escapamentos laterais.
    for side in (-1, 1):
        for k in range(3):
            pipe = cylinder(f"GEO-escape_{side}_{k}", (0.35 - k * 0.28, side * 0.92, 0.5), 0.06, 0.5, CHROME, axis="z", verts=24, bevel=0.0)
            pipe.rotation_euler = (side * math.radians(60), 0, 0)
    # Aerofólio.
    box("GEO-asa", (-2.05, 0, 1.32), (0.5, 1.75, 0.06), PAINT, bevel=0.025)
    for y in (-0.55, 0.55):
        box(f"GEO-suporte_{y}", (-2.0, y, 1.08), (0.18, 0.05, 0.5), CHROME, bevel=0.01)
    box("GEO-lanterna", (-2.2, 0, 0.72), (0.05, 1.3, 0.08), TAIL)
    box("GEO-farol_e", (2.3, -0.55, 0.38), (0.05, 0.25, 0.08), LAMP)
    box("GEO-farol_d", (2.3, 0.55, 0.38), (0.05, 0.25, 0.08), LAMP)
    for y in (0.82, -0.82):
        wheel(1.55, y, 0.34, 0.3, GOLD, spokes=5)
    for y in (0.95, -0.95):
        wheel(-1.35, y, 0.54, 0.56, GOLD, spokes=5)


{"comum": comum, "rara": rara, "epica": epica, "lendaria": lendaria}[CAR]()

# ---------------------------------------------------------------- chão (só sombra)
bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, 0))
floor = bpy.context.active_object
floor.name = "GEO-chao"
floor.is_shadow_catcher = True

# ---------------------------------------------------------------- câmera
target = link(bpy.data.objects.new("EMP-alvo", None))
target.location = (0, 0, 0.62)
cam_data = bpy.data.cameras.new("CAM-carro")
cam_data.lens = 70
cam = link(bpy.data.objects.new("CAM-carro", cam_data))
cam.location = Vector((7.2, -7.6, 3.1))
track = cam.constraints.new("TRACK_TO")
track.target = target
scene.camera = cam

# ---------------------------------------------------------------- luz de estúdio
def area(name, loc, energy, size, color=(1, 1, 1)):
    data = bpy.data.lights.new(name, "AREA")
    data.energy, data.size, data.color = energy, size, color
    obj = link(bpy.data.objects.new(name, data))
    obj.location = loc
    aim = obj.constraints.new("TRACK_TO")
    aim.target = target
    return obj


area("LGT-chave", (4, -5, 6), 650, 4, (1.0, 0.96, 0.9))
area("LGT-preench", (-5, -4, 3), 160, 5, (0.85, 0.9, 1.0))
area("LGT-recorte", (-3, 6, 4), 900, 3, (0.9, 0.95, 1.0))
area("LGT-topo", (0, 0, 8), 120, 6)

world = bpy.data.worlds.new("WLD-estudio")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.05, 0.055, 0.07, 1)
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 1.0
scene.world = world

# ---------------------------------------------------------------- render
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.resolution_x, scene.render.resolution_y = RX, RY
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Punchy"
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print(f"carro:{CAR} -> {OUT}")
