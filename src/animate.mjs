import { mkdir, writeFile } from 'node:fs/promises';
import {
  AnimationClip,
  NumberKeyframeTrack,
  QuaternionKeyframeTrack,
  VectorKeyframeTrack,
  Scene,
} from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { actor } from './rig.mjs';
import { bindActor, duration, modes, sample } from './motion.mjs';
import './canvas.mjs';

const sampleRate = 30;
const timeline = Array.from({ length: duration * sampleRate + 1 }, (_, index) => index / sampleRate);
const properties = {
  position: VectorKeyframeTrack,
  quaternion: QuaternionKeyframeTrack,
  scale: VectorKeyframeTrack,
  morphTargetInfluences: NumberKeyframeTrack,
};

function channel(node, property) {
  const name = node.name + '.' + property;
  const values = [];
  const read = () => node[property].toArray?.() ?? node[property];
  const rest = read().slice();
  let changed = false;
  return {
    record() {
      const sample = read();
      if (!changed) changed = sample.some((v, i) => Math.abs(v - rest[i]) > 1e-6);
      values.push(...sample);
    },
    track() {
      if (!changed) return null;
      return new properties[property](name, timeline, values).optimize();
    },
  };
}

function bake(root, mode) {
  const actions = root.children.map((child) => ({ apply: bindActor(child), role: child.name }));
  const channels = [];
  root.traverse((node) => {
    if (!node.userData.control) return;
    for (const prop of Object.keys(properties)) {
      if (node[prop]?.length === 0 || !node[prop]) continue;
      channels.push(channel(node, prop));
    }
  });
  for (const time of timeline) {
    for (const { apply, role } of actions) apply(sample(mode, role, time));
    for (const item of channels) item.record();
  }
  const tracks = channels.map((item) => item.track()).filter(Boolean);
  return new AnimationClip(mode, duration, tracks);
}

function cast(roles) {
  const scene = new Scene();
  for (const role of roles) {
    const hero = actor(role);
    if (roles.length === 2) {
      const sign = role === 'haemong' ? 1 : -1;
      hero.position.x = sign * 1.21;
      hero.rotation.y = -sign * 0.16;
    }
    scene.add(hero);
  }
  return scene;
}

function prepare(scene) {
  const clips = [];
  for (const mode of modes) {
    const clone = scene.clone(true);
    clips.push(bake(clone, mode));
  }
  return clips;
}

await mkdir('models', { recursive: true });
for (const roles of [['mongmong', 'haemong'], ['mongmong'], ['haemong']]) {
  const scene = cast(roles);
  const animations = prepare(scene);
  const name = roles.length === 2 ? 'pair' : roles[0];
  const data = await new GLTFExporter().parseAsync(scene, { binary: true, trs: true, animations });
  await writeFile('models/' + name + '-live.glb', new Uint8Array(data));
  console.log(name, animations.map((a) => a.name + ' ' + a.tracks.length).join(', '));
}
