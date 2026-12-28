import { MathUtils } from 'three';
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

function rigLeg(leg, suffix) {
  const lower = leg.children[0];
  const foot = lower.children[0];
  const knee = pivot(lower, 'Knee' + suffix, [0, 143, 0], [foot]);
  const ankle = pivot(knee, 'Ankle' + suffix, [0, -84, 0], [foot]);
  blendShape(foot, 'ToeLift', (p) => {
    p.y += 16 * MathUtils.smoothstep(p.z, 28, 73) * (1 - MathUtils.smoothstep(p.y, 39, 78));
  });
  foot.name = 'Foot' + suffix;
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
  for (const [side, suffix] of [
    [-1, 'R'],
    [1, 'L'],
  ]) {
    const arm = root.getObjectByName('Arm.' + suffix);
    rigArm(arm, suffix, side);
    rigLeg(root.getObjectByName('Leg.' + suffix), suffix);
    arms.push(arm);
  }
  pivot(root, 'Spine', [0, torso.position.y, 0], [torso, neck, ...arms]);
  labelParts(root, role);
  return root;
}
