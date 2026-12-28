import { MathUtils } from 'three';
import { sample } from './motion.mjs';

const ease = MathUtils.smootherstep;
const pulse = (time, at, width) => 1 - ease(Math.abs(time - at), 0, width);
export const taps = [2.4, 2.8];
export const wakeTime = taps[1] + 0.06;

export function wakeup(actor, time) {
  const pose = sample('Idle', actor.name, time);
  const awake = ease(time, wakeTime, wakeTime + 0.18);
  const contact = taps.reduce((sum, at) => sum + pulse(time, at, 0.165), 0);
  const reach = ease(time, 1.14, 2.14) - ease(time, 3.06, 3.82);
  pose.twist = pose.sway = pose.tilt = 0;
  if (actor.name === 'haemong') {
    actor.position.set(1.54 - 0.26 * reach, 0.68 * (1 - ease(time, 0.04, 1.96)), 0.16);
    actor.rotation.y = -0.14;
    pose.armR = 0.22 + 1.05 * reach - 0.235 * contact;
    pose.elbowR = 0.14 * reach;
    pose.swingR = 0.24 * reach;
    pose.palmR = 0.38 * reach;
    pose.wristR = -0.22 * reach - 0.09 * contact;
    pose.spreadR = -0.25;
    pose.yaw = -0.34;
    pose.nod = 0.13 + 0.055 * contact;
    pose.gaze = -0.54;
    pose.open = 0.21 * awake;
  } else {
    const surprise = pulse(time, 3.13, 0.31);
    actor.position.set(-1.31, 0.31 - 0.035 * contact + 0.13 * surprise, 0);
    actor.rotation.y = 0.12;
    pose.blink = 1 - awake + pulse(time, 3.47, 0.1);
    pose.roll = 0.095 * (1 - awake);
    pose.lean = 0.052 * (1 - awake);
    pose.nod = (0.14 + 0.08 * Math.sin(4 * time)) * (1 - awake) - 0.1 * awake;
    pose.yaw = 0.42 * ease(time, 3.16, 3.86);
    pose.gaze = 0.67 * awake;
    pose.open = 0.52 * surprise + 0.25 * ease(time, 3.6, 4.1);
    pose.round = surprise;
    pose.brows = 0.65 * surprise + 0.16 * awake;
    pose.armR = pose.armL = 0.14 + 0.33 * surprise;
  }
  return pose;
}

// Mirror the flight path and the gesture in 3D so the chest lettering stays readable.
export function whisper(actor, time, direction) {
  const mentor = actor.name === 'haemong';
  const local = time - (mentor ? 0.18 : 0);
  const approach = ease(local, 0.02, 1.35) - 0.38 * ease(time, 4.27, 5);
  const bow = ease(local, 0.76, 1.6) - ease(time, 4.19, 4.96);
  const start = mentor ? 2.74 : 1.39;
  const speak = ease(time, start, start + 0.14) - ease(time, start + 1.16, start + 1.42);
  const syllable = Math.sin((time - start) * 14) ** 2;
  const pose = sample('Idle', actor.name, time);
  const handoff = ease(time, 2.26, 3.28);
  const lead = mentor ? handoff : 1 - handoff;
  const from = mentor ? -2.46 : -0.42;
  const x = MathUtils.lerp(from, (mentor ? -0.18 : 0.12) + lead * 1.61, approach) + 0.07 * speak;
  const separation = pulse(time, 2.78, 0.66);
  const y = mentor
    ? 1.88 - 0.99 * lead + 0.19 * separation
    : -0.58 + 0.97 * lead - 0.19 * separation;
  actor.position.set(direction * x, y + 0.055 * Math.sin(3 * local), mentor ? -0.52 : 0.25);
  actor.rotation.y = direction * (0.46 + 0.42 * approach);
  pose.lean = 0.08 + bow * (mentor ? 0.49 : 0.33) + 0.05 * speak;
  pose.nod = (mentor ? -0.18 : -0.32) * bow + 0.028 * syllable * speak;
  pose.tilt = -direction * 0.11 * bow;
  pose.yaw = direction * 0.22;
  pose.gaze = direction * 0.65;
  pose.open = speak * (0.14 + 0.56 * syllable);
  pose.round = 0.54 + 0.29 * Math.sin(time * 8);
  pose.brows = 0.27 * speak;
  pose.legR = -0.25;
  pose.legL = -0.08;
  const side = direction < 0 ? 'L' : 'R';
  pose['swing' + side] = 2.04 * bow;
  pose['elbow' + side] = 0.035 * bow;
  pose['arm' + side] = 0.24 - 0.4 * bow;
  pose['palm' + side] = 0.4 * bow;
  return pose;
}
