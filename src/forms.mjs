import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const point = (x, y, z) => new THREE.Vector3(x, y, z);
export const sides = [-1, 1];
export const turn = Math.PI * 2;

export function material(name, color, roughness = 0.74) {
  return new THREE.MeshStandardMaterial({ name, color, roughness });
}

export const palette = {
  orange: material('knit tangerine', 0xff9300),
  seam: material('knit marigold', 0xff8800),
  cream: material('fur vanilla', 0xffe2a3),
  sun: material('fur sunshine', 0xffcf43),
  blush: material('fur apricot', 0xffaf43),
  blushGold: material('fur mango', 0xff9638),
  brows: material('biscuit', 0xd18a16),
  pupil: material('espresso', 0x160d09, 0.3),
  nose: material('chocolate', 0x422513, 0.335),
  iris: material('umber', 0x512e16, 0.34),
  tongue: material('tongue', 0xfb9263, 0.56),
  ink: material('smile', 0x592012),
  shine: material('glint', 0xffffff, 0.28),
  milk: material('ivory', 0xfff9e9),
  indigo: material('knit ocean', 0x034657),
  navy: material('knit navy', 0x003e50),
  frames: material('graphite', 0x211c13, 0.34),
  bag: material('knit lemon', 0xffc207),
  gold: material('zip', 0xda7614, 0.42),
  blue: material('knit blue', 0x00639c),
  hem: material('knit blue piping', 0x005183),
  ochre: material('ochre', 0xe7a92c),
};

export function group(parent, name, position = [0, 0, 0]) {
  const node = new THREE.Group();
  node.name = name;
  node.position.set(...position);
  parent?.add(node);
  return node;
}

function mesh(parent, geometry, surface) {
  const node = new THREE.Mesh(geometry, surface);
  node.name = surface.name;
  parent.add(node);
  return node;
}

const sphere = new THREE.SphereGeometry(1, 44, 28);
export function oval(parent, surface, center, radii) {
  const detail = Math.max(...radii) > 78 ? new THREE.SphereGeometry(1, 112, 80) : sphere;
  const node = mesh(parent, detail, surface);
  node.position.set(...center);
  node.scale.set(...radii);
  return node;
}

export function box(parent, surface, { center, size, radius }) {
  const geometry = new RoundedBoxGeometry(...size, 4, radius);
  const node = mesh(parent, geometry, surface);
  node.position.set(...center);
  return node;
}

export function stroke(parent, surface, { path, radius, loop = false, steps = 48 }) {
  const count = loop ? steps : steps + 1;
  const points = Array.from({ length: count }, (_, i) => path(i / steps));
  const curve = new THREE.CatmullRomCurve3(points, loop);
  const tube = new THREE.TubeGeometry(curve, steps, radius, 14, loop);
  if (!loop) {
    for (const end of [points[0], points.at(-1)]) {
      oval(parent, surface, end.toArray(), [radius, radius, radius]);
    }
  }
  return mesh(parent, tube, surface);
}

export function patch(parent, surface, { at, center, size, round = false }) {
  const geometry = new THREE.PlaneGeometry(1, 1, 36, 36);
  const positions = geometry.attributes.position;
  for (let index = 0; index < positions.count; index++) {
    const u = positions.getX(index) * 2;
    const v = positions.getY(index) * 2;
    const x = center[0] + size[0] * u * (round ? Math.sqrt(1 - (v * v) / 2) : 1);
    const y = center[1] + size[1] * v * (round ? Math.sqrt(1 - (u * u) / 2) : 1);
    const p = at(x, y, center[2]);
    positions.setXYZ(index, p.x, p.y, p.z);
  }
  geometry.computeVertexNormals();
  return mesh(parent, geometry, surface);
}

export function revolve(parent, surface, profile) {
  const path = new THREE.SplineCurve(profile.map(([radius, y]) => new THREE.Vector2(radius, y)));
  const geometry = new THREE.LatheGeometry(path.getPoints(profile.length * 6), 128);
  geometry.normalizeNormals();
  return mesh(parent, geometry, surface);
}

export function deform(node, adjust) {
  const geometry = node.geometry.clone();
  const vertices = geometry.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const value = point().fromBufferAttribute(vertices, i);
    adjust(value);
    vertices.setXYZ(i, value.x, value.y, value.z);
  }
  geometry.computeVertexNormals();
  const normals = geometry.attributes.normal;
  for (let i = 0; i < normals.count; i++) {
    const normal = point().fromBufferAttribute(normals, i);
    if (normal.lengthSq() < 0.01) normals.setXYZ(i, 0, Math.sign(vertices.getY(i)) || -1, 0);
  }
  node.geometry = geometry;
}

export function taperedHead(parent, surface, { radii, depth, cheek }) {
  const [width, height, length] = radii;
  const span = (y) => 1 - cheek * y;
  const face = oval(parent, surface, [0, 0, depth], radii);
  deform(face, (p) => {
    p.x *= span(p.y);
    if (surface === palette.sun) {
      const chin = THREE.MathUtils.smoothstep(-p.y, 0.6, 1.0);
      p.y -= 0.225 * p.z ** 2 * chin;
    }
  });
  addBlush(face, surface === palette.cream);
  return (x, y, lift = 0) => {
    const vertical = y / height;
    const horizontal = x / (width * span(vertical));
    return point(
      x,
      y,
      depth + length * Math.sqrt(Math.max(0, 1 - vertical ** 2 - horizontal ** 2)) + lift,
    );
  };
}

function addBlush(face, mentee) {
  const positions = face.geometry.attributes.position;
  const colors = [];
  const warm = new THREE.Color(mentee ? 0xffac58 : 0xffac40);
  const base = face.material.color;
  for (let i = 0; i < positions.count; i++) {
    const p = point().fromBufferAttribute(positions, i);
    const r = Math.hypot((Math.abs(p.x) - 0.704) * 5.98, (p.y + 0.165) * 5.68);
    const weight = p.z > 0 ? Math.exp(-(r ** 4)) * (mentee ? 0.88 : 0.22) : 0;
    colors.push(...base.clone().lerp(warm, weight).toArray());
  }
  face.geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  face.material = face.material.clone();
  face.material.color.set(0xffffff);
  face.material.vertexColors = true;
}
