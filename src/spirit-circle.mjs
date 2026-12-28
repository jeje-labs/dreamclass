import { Group, Matrix4, Vector3 } from 'three';
import { group, oval, palette, point, turn } from './forms.mjs';
import { sample } from './motion.mjs';
import { sleeve } from './sleeves.mjs';

export const teamScene = 'day1-team';
const up = point(0, 1, 0);
const count = 6;
const spacing = turn / count;

export function shoulder(model, side) {
  let joint;
  model.traverse((node) => {
    if (node.userData.control === 'Arm' + side) joint = node;
  });
  joint.visible = false;
  return joint;
}

function circleMember(parent, createMember, index) {
  const member = createMember(index === 0 ? 'haemong' : 'mongmong');
  parent.add(member.model);
  return {
    ...member,
    left: shoulder(member.model, 'L'),
    right: shoulder(member.model, 'R'),
  };
}

// Local +X runs across the grip. Three fingers and a thumb curl around the other palm.
function cuppedHand(grip, role, mirrored) {
  const skin = role === 'haemong' ? palette.sun : palette.cream;
  const hand = group(grip, 'Clasped paw');
  if (mirrored) hand.rotation.z = Math.PI;
  oval(hand, skin, [-0.071, -0.06, 0], [0.155, 0.094, 0.155]);
  for (const digit of [-1, 0, 1]) {
    const finger = oval(hand, skin, [0.061, -0.084, digit * 0.085], [0.109, 0.061, 0.064]);
    finger.rotation.z = 0.32;
    oval(hand, skin, [0.133, -0.034, digit * 0.08], [0.054, 0.07, 0.057]);
  }
  const thumb = oval(hand, skin, [-0.028, 0.018, 0.126], [0.104, 0.064, 0.068]);
  thumb.rotation.z = 0.58;
  return group(hand, 'Cuff contact', [-0.195, -0.056, 0]);
}

export function reachingArm(parent, role) {
  const arm = group(parent, 'Linked sleeve');
  const mentor = role === 'haemong';
  const thickness = mentor ? 0.0046 : 0.004;
  sleeve(arm, mentor, [
    [0, 105, 43],
    [0, 210, 0],
  ]);
  const direction = new Vector3();
  const forward = new Vector3();
  const across = new Vector3();
  const basis = new Matrix4();
  return (start, wrist) => {
    wrist.getWorldPosition(direction).sub(start);
    arm.position.copy(start);
    arm.scale.set(thickness, direction.length() / 210, thickness);
    direction.normalize();
    across.crossVectors(up, direction).normalize();
    forward.crossVectors(across, direction);
    arm.quaternion.setFromRotationMatrix(basis.makeBasis(across, direction, forward));
  };
}

// Each pair shares a single contact frame. Moving either shoulder changes both sleeves.
function handLink(parent, first, second) {
  const grip = group(parent, 'Hand in hand');
  grip.scale.set(1.29, 1.16, 1.16);
  const firstWrist = cuppedHand(grip, first.role, false);
  const secondWrist = cuppedHand(grip, second.role, true);
  const reachFirst = reachingArm(parent, first.role);
  const reachSecond = reachingArm(parent, second.role);
  const start = new Vector3();
  const end = new Vector3();
  const axis = new Vector3();
  const side = new Vector3();
  const normal = new Vector3();
  const basis = new Matrix4();
  return (lift) => {
    first.left.getWorldPosition(start);
    second.right.getWorldPosition(end);
    grip.position.lerpVectors(start, end, 0.5);
    grip.position.y += lift;
    grip.position.x *= 0.793;
    grip.position.z *= 0.793;
    axis.subVectors(end, start).normalize();
    side.crossVectors(axis, up).normalize();
    normal.crossVectors(side, axis);
    grip.quaternion.setFromRotationMatrix(basis.makeBasis(axis, normal, side));
    grip.rotateX(0.7);
    reachFirst(start, firstWrist);
    reachSecond(end, secondWrist);
  };
}

function circleStep(member, index, phase) {
  const offset = index * spacing;
  const beat = 6 * phase + 0.19 * Math.sin(offset);
  const hop = (1 - Math.cos(beat)) / 2;
  const stride = Math.sin(beat / 2);
  const angle = offset - 0.565 * Math.cos(phase) + 0.014 * Math.sin(phase) * Math.sin(beat);
  const distance = 3.07 + 0.064 * Math.cos(2 * phase);
  const pose = sample('Idle', member.role, 0);
  const glance = Math.sin(phase * 2 + offset);
  const mentor = member.role === 'haemong';
  member.model.rotation.y = -angle;
  member.model.position.set(
    distance * Math.sin(angle),
    0.24 * hop + (mentor ? 0 : 0.17),
    -distance * Math.cos(angle),
  );
  pose.breath = Math.cos(2 * phase + offset);
  pose.lean = -0.119;
  pose.tilt = 0.047 * stride;
  pose.roll = 0.08 * glance;
  pose.nod = -0.29 + 0.07 * Math.sin(beat - 0.3);
  pose.yaw = 0.41 * glance;
  pose.gaze = 0.6 * glance;
  pose.open = 0.32 + 0.37 * hop;
  pose.brows = 0.22 + 0.21 * hop;
  pose.blink = Math.max(0, Math.cos(phase + 1.73 * index + 1.1)) ** 240;
  pose.ear = 0.06 * Math.sin(beat - 0.55);
  pose.abductL = 0.13 + 0.21 * stride;
  pose.abductR = 0.13 - 0.21 * stride;
  pose.legL = 0.12 + 0.17 * stride;
  pose.legR = 0.12 - 0.17 * stride;
  pose.kneeL = 0.16 + 0.31 * Math.max(0, -stride);
  pose.kneeR = 0.16 + 0.31 * Math.max(0, stride);
  member.apply(pose);
}

export function teamCircle(stage, createMember) {
  const ring = new Group();
  stage.add(ring);
  const members = [];
  const links = [];
  return (active, phase) => {
    ring.visible = active;
    if (!active) return;
    if (!members.length) {
      for (let i = 0; i < count; i++) members.push(circleMember(ring, createMember, i));
      members.forEach((member, i) => links.push(handLink(ring, member, members[(i + 1) % count])));
    }
    members.forEach((member, i) => circleStep(member, i, phase));
    links.forEach((connect, i) =>
      connect(-0.027 - 0.275 * Math.cos(phase * 6 - 0.42 + 0.13 * Math.sin(i * spacing))),
    );
  };
}
