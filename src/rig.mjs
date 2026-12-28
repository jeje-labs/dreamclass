import {
  Bone,
  Float32BufferAttribute,
  MathUtils,
  Skeleton,
  SkinnedMesh,
  Uint16BufferAttribute,
} from 'three';
import { legDimensions } from './gait.mjs';
import { point, group } from './forms.mjs';
import { blendShape } from './morphs.mjs';
import { elbowAngle, bendSteps } from './motion.mjs';
import { createCharacter } from './characters.mjs';

function pivot(parent, name, offset, children) {
  const joint = group(parent, name, offset);
  for (const child of children) {
    joint.add(child);
    child.position.sub(joint.position);
  }
  return joint;
}

function bendSleeve(mesh, axis, side) {
  mesh.geometry = mesh.geometry.clone();
  const around = point(0, 0, 1);
  const rings = mesh.geometry.attributes.uv;
  for (let step = 1; step <= bendSteps; step++) {
    const angle = (side * elbowAngle * step) / bendSteps;
    blendShape(mesh, 'Bend' + step, (p, index) => {
      // Vertices on the same cross-section follow the elbow together.
      const weight = MathUtils.smoothstep(rings.getX(index), 0.34, 0.9);
      p.sub(axis)
        .applyAxisAngle(around, angle * weight)
        .add(axis);
    });
  }
}

function digitWeight(open, index, digit) {
  const x = open.getX(index);
  const y = open.getY(index);
  const thumb = 1 - MathUtils.smoothstep(x, -46, -30);
  const first = 1 - MathUtils.smoothstep(x, -22, -9);
  const last = MathUtils.smoothstep(x, 9, 22);
  const share = [thumb, first - thumb, 1 - first - last, last][digit];
  return share * MathUtils.smoothstep(y, 12, digit === 0 ? 39 : 55);
}

function fingers(mesh) {
  mesh.geometry = mesh.geometry.clone();
  const shape = mesh.geometry.attributes.position;
  const open = shape.clone();
  for (let i = 0; i < shape.count; i++) {
    const v = point().fromBufferAttribute(open, i);
    const curl = MathUtils.smoothstep(v.y, 9, 90);
    v.x *= 1 - 0.22 * curl;
    v.z += curl * 11;
    v.y -= curl * 17;
    shape.setXYZ(i, v.x, v.y, v.z);
  }
  mesh.geometry.computeVertexNormals();
  for (const [i, name] of ['Thumb', 'Index', 'Middle', 'Ring'].entries()) {
    blendShape(mesh, name, (p, index) => {
      const influence = digitWeight(open, index, i);
      const pivot = point(0, 23, 0);
      p.sub(pivot)
        .applyAxisAngle(point(1, 0, 0), influence * 1.15)
        .add(pivot);
    });
  }
  blendShape(mesh, 'Spread', (p, i) => p.fromBufferAttribute(open, i));
  blendShape(mesh, 'Curl', (p) => {
    const flex = MathUtils.smoothstep(p.y, 9, 68);
    const pivot = point(0, 28, 0);
    p.sub(pivot)
      .applyAxisAngle(point(1, 0, 0), flex * 1.15)
      .add(pivot);
  });
}

function rigArm(arm, suffix, side) {
  const [sleeve, cuff, wrist] = arm.children;
  const elbow = pivot(arm, 'Elbow' + suffix, [53 * side, -97, 6], [cuff, wrist]);
  bendSleeve(sleeve, elbow.position, side);
  sleeve.name = 'Sleeve' + suffix;
  wrist.name = 'Wrist' + suffix;
  const palm = wrist.children[0];
  palm.name = 'Fingers' + suffix;
  fingers(palm);
}

function legBone(parent, name, distance) {
  const bone = new Bone();
  bone.name = name;
  bone.position.y = -distance;
  parent.add(bone);
  return bone;
}

// Both sides of the seam follow the same blend of thigh and shin.
const hemFlex = 0.35;

function pawWeights(y) {
  const thigh = (1 - hemFlex) * MathUtils.smoothstep(y, 98, 144);
  const ankle = 1 - MathUtils.smoothstep(y, 23, 114);
  return [0, thigh, 1 - thigh - ankle, ankle];
}

function shortsWeights(y) {
  const hem = 1 - MathUtils.smoothstep(y, 153, 246);
  return [1 - hem, hem * (1 - hemFlex), hem * hemFlex, 0];
}

function bindLegMesh(source, skeleton, influence) {
  const geometry = source.geometry;
  const vertices = geometry.attributes.position;
  const indices = [];
  const weights = [];
  for (let i = 0; i < vertices.count; i++) {
    indices.push(0, 1, 2, 3);
    weights.push(...influence(vertices.getY(i)));
  }
  geometry.setAttribute('skinIndex', new Uint16BufferAttribute(indices, 4));
  geometry.setAttribute('skinWeight', new Float32BufferAttribute(weights, 4));
  const skin = new SkinnedMesh(geometry, source.material);
  skin.name = source.name;
  skin.position.copy(source.position);
  skin.scale.copy(source.scale);
  skin.quaternion.copy(source.quaternion);
  source.parent.add(skin);
  source.removeFromParent();
  skin.bind(skeleton);
  return skin;
}

function legSkeleton(socket, suffix, dimensions) {
  const waist = legBone(socket, 'Waist' + suffix, 0);
  const thigh = legBone(waist, 'Leg' + suffix, 0);
  const knee = legBone(thigh, 'Knee' + suffix, dimensions.thigh);
  const ankle = legBone(knee, 'Ankle' + suffix, dimensions.shin);
  socket.updateWorldMatrix(true, true);
  return new Skeleton([waist, thigh, knee, ankle]);
}

function rigLeg(socket, suffix, dimensions) {
  const lower = socket.children[0];
  // Keep the toes turned out without rotating the knee's bending plane.
  lower.rotation.y = socket.rotation.y;
  socket.rotation.y = 0;
  socket.name = 'Hip' + suffix;
  const skeleton = legSkeleton(socket, suffix, dimensions);
  const [paw, ...clothes] = lower.children;
  const skin = bindLegMesh(paw, skeleton, pawWeights);
  skin.name = 'Foot' + suffix;
  blendShape(skin, 'ToeLift', (p) => {
    p.y += 16 * MathUtils.smoothstep(p.z, 28, 73) * (1 - MathUtils.smoothstep(p.y, 39, 78));
  });
  for (const mesh of clothes) bindLegMesh(mesh, skeleton, shortsWeights);
}

function labelParts(root, role) {
  let part = 0;
  root.traverse((node) => {
    if (node === root) return;
    const base = node.name.replace(/[^A-Za-z0-9_]/g, '') || 'Mesh';
    const name = role + '_' + base + '_' + part++;
    node.userData.control = base;
    node.name = name;
  });
}

export function actor(role) {
  const root = createCharacter(role, 'live');
  const torso = root.getObjectByName('Torso');
  const head = root.getObjectByName('Head');
  const neckHeight = role === 'haemong' ? 685 : 528;
  const neck = pivot(root, 'Neck', [0, neckHeight, 0], [head]);
  const arms = [];
  const dimensions = legDimensions(role === 'haemong');
  for (const [side, suffix] of [
    [-1, 'R'],
    [1, 'L'],
  ]) {
    const arm = root.getObjectByName('Arm.' + suffix);
    rigArm(arm, suffix, side);
    rigLeg(root.getObjectByName('Leg.' + suffix), suffix, dimensions);
    arms.push(arm);
  }
  pivot(root, 'Spine', [0, torso.position.y, 0], [torso, neck, ...arms]);
  pivot(root, 'Pelvis', [0, 0, 0], [...root.children]);
  labelParts(root, role);
  return root;
}
