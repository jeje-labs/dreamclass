import { MathUtils, Matrix4, PointLight } from 'three';
import { box, group, material, oval, palette, point, sides } from './forms.mjs';
import { groupMember } from './spirit-group.mjs';
import { sample } from './motion.mjs';
import { sleeve } from './sleeves.mjs';
import { spoonful, tableSetting, tableHeight } from './meal-table.mjs';

const ease = MathUtils.smootherstep;
const windowed = (time, start, end, ramp) =>
  ease(time, start, start + ramp) - ease(time, end - ramp, end);
const steel = material('Brushed silver', 0xc6dbe0, 0.25);
export const isMeal = (id) => id === 'day1-lunch' || id === 'day1-dinner';

function bentSleeve(scene, shoulder, mentor, side) {
  shoulder.visible = false;
  const arm = group(scene, 'Dining sleeve');
  const radius = mentor ? 0.00455 : 0.004;
  sleeve(arm, mentor, [
    [0, 100, 71],
    [0, 210, 0],
  ]);
  const forward = point(),
    across = point(),
    along = point();
  const bend = point(side * 0.78, -1, -0.15);
  const frame = new Matrix4();
  return (wrist) => {
    shoulder.getWorldPosition(arm.position);
    along.subVectors(wrist, arm.position);
    arm.scale.set(radius, along.length() / 210, radius);
    along.normalize();
    across.crossVectors(along, bend).normalize();
    forward.crossVectors(across, along);
    arm.quaternion.setFromRotationMatrix(frame.makeBasis(across, along, forward));
  };
}

function paw(parent, fur) {
  const hand = group(parent, 'Paw');
  oval(hand, fur, [0, 0, 0], [0.161, 0.141, 0.148]);
  for (const digit of [-1, 0, 1])
    oval(hand, fur, [digit * 0.083, 0.017, 0.097], [0.061, 0.106, 0.078]);
  oval(hand, fur, [-0.115, 0.064, 0.018], [0.085, 0.086, 0.094]);
  return hand;
}

function spoon(scene, side, fur) {
  const utensil = group(scene, 'Spoon');
  utensil.scale.x = side;
  oval(utensil, steel, [0, 0, 0], [0.152, 0.036, 0.107]);
  box(utensil, steel, { center: [0.462, 0, 0], size: [0.758, 0.045, 0.067], radius: 0.022 });
  box(utensil, side < 0 ? palette.orange : palette.indigo, {
    center: [0.687, 0, 0],
    size: [0.452, 0.072, 0.094],
    radius: 0.036,
  });
  const hand = paw(utensil, fur);
  hand.position.set(0.627, 0.007, 0);
  const wrist = group(hand, 'Spoon wrist', [0.042, -0.035, -0.095]);
  return { utensil, fill: spoonful(utensil), wrist };
}

function diner(scene, side) {
  const mentor = side === 1;
  const { model, apply, role } = groupMember(mentor ? 'haemong' : 'mongmong');
  scene.add(model);
  model.position.set(side * 1.45, mentor ? 0.014 : 0.411, -0.08);
  model.rotation.y = -side * 0.26;
  const parts = {};
  model.traverse((node) => {
    if (node.userData.control) parts[node.userData.control] = node;
  });
  const fur = mentor ? palette.sun : palette.cream;
  const reach = bentSleeve(scene, mentor ? parts.ArmL : parts.ArmR, mentor, side);
  const rest = bentSleeve(scene, mentor ? parts.ArmR : parts.ArmL, mentor, -side);
  const hand = paw(scene, fur);
  hand.position.set(side * 0.66, tableHeight + 0.151, 0.81);
  hand.rotation.set(0.66, 0.44 * side, 0);
  const restingWrist = hand.position.clone().add(point(0.015 * side, 0.022, -0.114));
  const cutlery = spoon(scene, side, fur);
  return (evening, time) => {
    const beat = mealTiming(evening, mentor, time);
    apply(eatingPose(role, beat, time));
    rest(restingWrist);
    const lips = parts.Lips;
    const centerVertex = (lips.geometry.attributes.position.count - 1) / 2;
    const mouth = lips.getVertexPosition(centerVertex, point());
    lips.localToWorld(mouth);
    feed(cutlery, mouth, beat, side);
    reach(cutlery.wrist.getWorldPosition(point()));
  };
}

function mealTiming(evening, mentor, time) {
  const delay = evening ? (mentor ? 0 : 0.48) : mentor ? 0.44 : 0;
  const local = time - delay;
  const biteAt = evening ? 2.06 : 1.53;
  const bite = local - biteAt;
  const scoop = ease(local, 0.1, 0.48);
  const rise = ease(local, 0.47, 1.4);
  const lower = ease(bite, 0.15, 1.12);
  const pause = evening ? windowed(local, 0.86, 2.04, 0.32) : 0;
  return { evening, bite, scoop, rise, lower, pause, look: ease(time, 3.45, 4.31) };
}

function eatingPose(role, beat, time) {
  const mentor = role === 'haemong';
  const side = mentor ? 1 : -1;
  const { bite, rise, lower, pause, look, evening } = beat;
  const pose = sample('Idle', role, time + (mentor ? 0.39 : 0));
  const chew = windowed(bite, 0.13, 1.34, 0.21);
  const enjoy = windowed(bite, 0.1, 0.97, 0.19);
  const mouth = windowed(bite, -0.38, 0.23, 0.19);
  pose.legL = pose.legR = 1.36;
  pose.kneeL = 1.29 + 0.07 * Math.sin(time * 4);
  pose.kneeR = 1.39 - 0.07 * Math.sin(time * 4);
  pose.lean = 0.034 + 0.049 * (rise - lower) - 0.055 * look + 0.021 * pause;
  pose.twist = pose.tilt = 0;
  pose.nod =
    0.14 -
    0.105 * (rise - lower) +
    0.037 * chew * Math.sin(bite * 16) -
    (mentor ? 0.09 : 0.33) * look;
  pose.roll = 0.072 * side * look + 0.04 * enjoy;
  pose.yaw = side * (0.11 - 0.72 * look);
  pose.gaze = side * (0.24 - 1.04 * look);
  pose.blink = Math.max(enjoy, windowed(time, mentor ? 0.65 : 0.16, mentor ? 0.9 : 0.41, 0.1));
  pose.open = 0.9 * mouth + 0.39 * pause + chew * (0.1 + 0.085 * Math.sin(16 * bite)) + 0.46 * look;
  pose.round = Math.min(1, (evening ? 0.94 : 0.4) * mouth + pause);
  pose.brows = 0.28 * look + 0.19 * enjoy;
  return pose;
}

function feed({ utensil, fill }, mouth, beat, side) {
  const { evening, bite, scoop, rise, lower, pause } = beat;
  const foodHeight = tableHeight + (evening ? 0.375 : 0.228);
  const rest = ease(bite, 1.18, 1.7);
  const plate = point(
    side * (1.69 - 0.106 * scoop + 0.086 * rest),
    foodHeight + 0.13 * (1 - scoop) + 0.115 * rest,
    1.285,
  );
  mouth.add(point(0.059 * side, -0.045 - 0.113 * pause, 0.105 + 0.18 * pause));
  const amount = rise - lower;
  utensil.position.lerpVectors(plate, mouth, amount);
  utensil.position.z += 0.149 * Math.sin(amount * Math.PI);
  utensil.position.y += 0.057 * Math.sin(amount * Math.PI);
  utensil.rotation.set(0, -0.13 * side, side * (0.17 - 0.45 * amount));
  fill(evening, ease(scoop, 0.45, 1) * (1 - ease(bite, -0.075, 0.105)));
}

function diningRoom(stage) {
  const scene = group(stage, 'Shared table');
  const menu = tableSetting(scene);
  const diners = sides.map((side) => diner(scene, side));
  const amber = new PointLight(0xffae57, 5.3, 6);
  amber.position.set(0, 3.6, 2.35);
  scene.add(amber);
  scene.traverse((node) => {
    if (node.isMesh) node.castShadow = node.receiveShadow = true;
  });
  return (id, time) => {
    scene.visible = isMeal(id);
    if (!scene.visible) return;
    const evening = id === 'day1-dinner';
    amber.visible = evening;
    menu(evening, time);
    for (const eat of diners) eat(evening, time);
  };
}

export function mealPlayers(stage) {
  let play;
  return (id, time) => {
    if (!play && isMeal(id)) play = diningRoom(stage);
    play?.(id, time);
  };
}
