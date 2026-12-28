import { MathUtils } from 'three';

// Heights are measured from the sole, before the final character scale.
export function legDimensions(mentor) {
  const scale = mentor ? 1.19 : 1;
  const hip = mentor ? 299 : 232;
  const knee = 148 * scale;
  const ankle = 61 * scale;
  return { scale, hip, thigh: hip - knee, shin: knee - ankle, length: hip - ankle };
}

const contact = 0.58;

function footTarget(phase, length) {
  const progress = MathUtils.clamp((phase - contact) / (1 - contact), 0, 1);
  const lift = Math.sin(Math.PI * progress) ** 2;
  const travel = (length * 0.4) / contact;
  // Keep a constant backward velocity on the ground and ease through the return swing.
  const forward = travel * (contact / 2 - phase + MathUtils.smootherstep(progress, 0, 1));
  return {
    forward,
    height: length * 0.115 * lift,
    pitch: lift * (0.28 * progress - 0.22),
    toe: 0.14 * lift,
  };
}

export function solveLeg({ thigh, shin, length }, foot, offset) {
  const down = length + offset - foot.height;
  const squared = down * down + foot.forward * foot.forward;
  const cosine = (squared - thigh * thigh - shin * shin) / (2 * thigh * shin);
  const knee = Math.acos(MathUtils.clamp(cosine, -1, 1));
  const hip =
    Math.atan2(foot.forward, down) + Math.atan2(shin * Math.sin(knee), thigh + shin * Math.cos(knee));
  return { hip, knee, ankle: knee - hip + foot.pitch };
}

export function walk(pose, time, mentor) {
  const dimensions = legDimensions(mentor);
  const cycle = time % 1;
  const angle = 2 * Math.PI * (cycle - (contact - 0.5) / 2);
  const transfer = Math.sin(angle);
  pose.bob = -dimensions.length * (0.011 + 0.027 * Math.cos(angle) ** 2);
  pose.tilt -= 0.024 * transfer;
  pose.twist = -0.07 * Math.cos(angle);
  for (const [side, shift] of [
    ['L', 0],
    ['R', 0.5],
  ]) {
    const phase = (cycle + shift) % 1;
    const foot = footTarget(phase, dimensions.length);
    const angles = solveLeg(dimensions, foot, pose.bob);
    pose['leg' + side] = angles.hip;
    pose['knee' + side] = angles.knee;
    pose['ankle' + side] = angles.ankle;
    pose['toe' + side] = foot.toe;
    pose['swing' + side] = -0.265 * Math.cos(angle + 2 * Math.PI * shift - 0.14);
  }
}
