import { Group, MathUtils } from 'three';
import { actor } from './rig.mjs';
import { bindActor, sample } from './motion.mjs';

export const groupScenes = {
  id: 'group',
  label: '단체',
  scenes: [
    ['group-talk', '모둠 대화 · 3명', '세 몽몽이가 번갈아 말하고 듣습니다.'],
    ['group-dance', '드리밍나이트 · 4명', '몽몽이 둘과 해몽이 둘이 96BPM에 맞춰 춤을 춥니다.'],
    ['group-bye', '마지막 인사 · 5명', '몽몽이 셋과 해몽이 둘이 차례로 떠오르며 인사합니다.'],
  ],
};

const formations = {
  'group-talk': [0, 2, 4],
  'group-dance': [0, 1, 2, 3],
  'group-bye': [0, 1, 2, 3, 4],
};

function groupMember(index) {
  const role = index % 2 ? 'haemong' : 'mongmong';
  const model = actor(role);
  const apply = bindActor(model);
  model.traverse((node) => {
    if (node.userData.control === 'Backpack' || node.material?.name === 'knit lemon') {
      node.visible = false;
    }
  });
  const scale = model.scale.x;
  return { model, role, scale, apply };
}

function conversation(member, index, time) {
  const local = time - 1.52 * index;
  const speaking = local >= 0.12 && local < 1.62;
  const pose = sample('Idle', member.role, time + index * 0.51);
  const speaker = Math.min(2, Math.floor(time / 1.52));
  const direction = index === 1 ? Math.tanh((time - 2.36) * 3) : 1 - index;
  member.model.rotation.y = direction * 0.37;
  pose.yaw = direction * 0.22;
  pose.gaze = Math.sign(speaker - index) * 0.78;
  pose.nod = (speaking ? 0.044 : 0.092) * Math.sin(time * 5.7 + index);
  if (speaking) {
    const emphasis = Math.sin(((local - 0.12) * Math.PI) / 1.5);
    pose.open = emphasis * (0.14 + 0.7 * Math.sin(14 * local) ** 2);
    pose.brows = emphasis * 0.5;
    const side = index === 2 ? 'R' : 'L';
    pose['swing' + side] = 0.95 * emphasis;
    pose['elbow' + side] = 0.35 * emphasis;
    pose['arm' + side] = 0.35 * emphasis;
  }
  return pose;
}

function dance(member, index, time) {
  const phase = Math.PI * ((time * 96) / 60 - 0.095 * index);
  const swing = Math.sin(phase);
  const pose = sample('Idle', member.role, time + index * 0.57);
  member.model.rotation.y = 0.23 * swing;
  member.model.position.y += 0.22 * Math.cos(phase) ** 2;
  pose.armR = 0.66 + 0.54 * swing;
  pose.armL = 0.66 - 0.54 * swing;
  pose.elbowL = pose.elbowR = 0.52;
  pose.palmL = pose.palmR = 0.71;
  pose.legR = 0.29 * swing;
  pose.legL = -pose.legR;
  pose.tilt = swing * 0.1;
  pose.roll = 0.1 * Math.sin(phase - 0.47);
  pose.open = 0.35 + 0.16 * swing;
  return pose;
}

function farewell(member, index, time) {
  const local = Math.max(0, time - index * 0.27);
  const pose = sample('Wave', member.role, Math.min(local, 3.74));
  member.model.position.y += 1.6 * (MathUtils.smootherstep(local, 0, 1.24) - 0.72);
  member.model.rotation.y = (2 - index) * 0.11;
  pose.blink = Math.max(pose.blink, 1 - MathUtils.smoothstep(local, 0, 0.82));
  return pose;
}

const choreography = { 'group-talk': conversation, 'group-dance': dance, 'group-bye': farewell };

export function groupPlayers(stage) {
  const group = new Group();
  stage.add(group);
  const members = [];
  return (scene, time) => {
    const order = formations[scene];
    group.visible = Boolean(order);
    if (!order) return;
    if (!members.length) {
      for (let i = 0; i < 5; i++) {
        const member = groupMember(i);
        members.push(member);
        group.add(member.model);
      }
    }
    for (const { model } of members) model.visible = false;
    const spacing = 10.7 / order.length;
    order.forEach((id, index) => {
      const member = members[id];
      const { model, role, scale } = member;
      model.visible = true;
      const size = spacing * (order.length === 3 ? 0.243 : 0.229);
      model.scale.setScalar(size * scale);
      const x = (index - (order.length - 1) / 2) * spacing;
      const base = 2.22 - size * (role === 'haemong' ? 2.28 : 1.99);
      model.position.set(x, base + 0.105 * Math.sin(time * 2.51 + id * 1.84), 0);
      member.apply(choreography[scene](member, index, time));
    });
  };
}
