import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { cast as createCast } from './cast.mjs';
import { studio } from './studio.mjs';
import { bindActor, sample, duration } from './motion.mjs';
import { Vector3, MathUtils } from 'three';

const find = (id) => document.getElementById(id);
const stage = find('stage');
const canvas = stage.querySelector('canvas');
const controls = {
  표정: [
    ['blinkL', '왼쪽 눈 감기'],
    ['blinkR', '오른쪽 눈 감기'],
    ['gaze', '시선', -1],
    ['browL', '왼쪽 눈썹', -1],
    ['browR', '오른쪽 눈썹', -1],
    ['open', '입 벌리기'],
    ['round', '둥근 입술'],
  ],
  '고개와 몸통': [
    ['nod', '끄덕임', -0.19, 0.18],
    ['yaw', '고개 돌리기', -0.65, 0.65],
    ['roll', '갸웃하기', -0.21, 0.21],
    ['ear', '귀 기울기', -0.3, 0.3],
    ['twist', '몸 돌리기', -0.34, 0.34],
    ['lean', '숙이기', -0.09, 0.24],
    ['tilt', '몸 기울기', -0.14, 0.14],
    ['breath', '호흡', -1],
  ],
};
for (const [side, label] of [
  ['L', '왼'],
  ['R', '오른'],
]) {
  controls[label + '팔과 손'] = [
    ['arm', '팔 들기', 0, 1.66],
    ['swing', '앞뒤로', -0.46, 1.25],
    ['elbow', '팔꿈치'],
    ['palm', '손바닥 돌리기'],
    ['wrist', '손목', -0.52, 0.56],
    ['spread', '손 오므리기 · 펴기', -1],
    ['thumb', '엄지'],
    ['index', '검지'],
    ['middle', '중지'],
    ['ring', '약지'],
  ].map(([id, ...rest]) => [id + side, ...rest]);
  controls[label + '쪽 다리'] = [
    ['leg', '앞뒤로', -0.58, 0.9],
    ['abduct', '옆으로', 0, 0.54],
    ['knee', '무릎', 0, 1.08],
    ['ankle', '발목', -0.4, 0.65],
    ['toe', '발끝'],
  ].map(([id, ...rest]) => [id + side, ...rest]);
}
const actions = {
  Idle: '대기',
  Talk: '말하기',
  Wave: '인사',
  Walk: '제자리 걷기',
  Demo: '주고받기',
  Manual: '직접 조절',
};
const initialMode = location.hash === '#walk' ? 'Walk' : 'Idle';
const state = { cast: 'both', target: 'mongmong', mode: initialMode, playing: true, time: 0 };
const poses = { mongmong: {}, haemong: {} };
const sliders = new Map();
let transition = null;

function blendPose(start, end, amount) {
  const result = {};
  for (const key of new Set([...Object.keys(start), ...Object.keys(end)])) {
    const from = start[key] ?? (key.startsWith('blink') ? start.blink : 0) ?? 0;
    const to = end[key] ?? (key.startsWith('blink') ? end.blink : 0) ?? 0;
    result[key] = MathUtils.lerp(from, to, amount);
  }
  return result;
}

function animatedPose(role) {
  const next = sample(state.mode, role, state.time);
  if (!transition) return next;
  return blendPose(transition[role], next, MathUtils.smootherstep(state.time, 0, 0.42));
}
const mark = (key, value) =>
  document.querySelectorAll('[data-' + key + ']').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset[key] === value));
  });

function refreshSliders() {
  const pose = poses[state.target];
  for (const [key, input] of sliders)
    input.value = pose[key] ?? (key.startsWith('blink') ? (pose.blink ?? 0) : 0);
}

function updateMode(mode) {
  state.mode = mode;
  state.playing = mode !== 'Manual';
  transition = state.playing ? { ...poses } : null;
  if (state.playing) state.time = 0;
  mark('mode', mode);
}

function addSlider(parent, [key, text, min = 0, max = 1]) {
  const label = document.createElement('label');
  label.textContent = text;
  const slider = document.createElement('input');
  Object.assign(slider, { type: 'range', min, max, step: 0.001, value: 0 });
  slider.addEventListener('input', () => {
    updateMode('Manual');
    poses[state.target][key] = Number(slider.value);
  });
  sliders.set(key, slider);
  label.append(slider);
  parent.append(label);
}

function target(name) {
  state.target = name;
  mark('target', name);
  refreshSliders();
}

function buildControls() {
  for (const [id, title] of Object.entries(actions)) {
    const button = document.createElement('button');
    button.textContent = title;
    button.dataset.mode = id;
    button.onclick = () => updateMode(id);
    find('actions').append(button);
  }
  mark('mode', state.mode);
  for (const [title, items] of Object.entries(controls)) {
    const section = document.createElement('details');
    section.open = title === '표정';
    const summary = document.createElement('summary');
    summary.textContent = title;
    section.append(summary);
    for (const item of items) addSlider(section, item);
    find('sliders').append(section);
  }
  find('clear').onclick = () => {
    updateMode('Manual');
    poses[state.target] = {};
    refreshSliders();
  };
  find('play').onclick = () => {
    if (state.mode === 'Manual') updateMode('Idle');
    else state.playing = !state.playing;
  };
  find('seek').oninput = (event) => {
    if (state.mode === 'Manual') updateMode('Idle');
    state.playing = false;
    transition = null;
    state.time = Number(event.target.value);
  };
}

function setupCamera({ camera, renderer, pair, shadows }) {
  const orbit = new OrbitControls(camera, canvas);
  orbit.minDistance = 1.8;
  orbit.maxDistance = 45;
  orbit.maxPolarAngle = Math.PI * 0.52;
  orbit.enablePan = true;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  let anglePreset = 0;
  function frame(degrees = 0) {
    anglePreset = degrees;
    const solo = pair.children.find((actor) => actor.name === state.cast);
    const y = state.cast === 'mongmong' ? 2 : 2.32;
    orbit.target.set(solo?.position.x ?? 0, y, solo?.position.z ?? 0);
    const angle = MathUtils.degToRad(degrees) + (solo?.rotation.y ?? 0);
    const width = solo ? 2.08 : 3.46;
    const distance =
      Math.max(y + 0.43, width / camera.aspect) / Math.tan(MathUtils.degToRad(camera.fov / 2)) + 0.4;
    camera.position
      .copy(orbit.target)
      .add(new Vector3(Math.sin(angle) * distance, 1.08, Math.cos(angle) * distance));
    orbit.update();
    mark('angle', String(degrees));
  }
  function cast(name) {
    state.cast = name;
    pair.children.forEach((actor, index) => {
      shadows[index].visible = actor.visible = name === 'both' || actor.name === name;
    });
    if (name !== 'both') target(name);
    mark('cast', name);
    frame();
  }
  orbit.addEventListener('start', () => mark('angle', 'free'));
  document
    .querySelectorAll('[data-cast]')
    .forEach((button) => (button.onclick = () => cast(button.dataset.cast)));
  document.querySelectorAll('[data-target]').forEach(
    (button) =>
      (button.onclick = () => {
        target(button.dataset.target);
        if (state.cast !== 'both') cast(state.target);
      }),
  );
  document
    .querySelectorAll('[data-angle]')
    .forEach((button) => (button.onclick = () => frame(Number(button.dataset.angle))));
  new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = stage;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    frame(anglePreset);
  }).observe(stage);
}

function play({ pair, draw }) {
  const actors = pair.children.map((actor) => ({ role: actor.name, apply: bindActor(actor) }));
  let last = performance.now();
  function loop(now) {
    if (stage.closest('[hidden]') || document.hidden) {
      last = now;
      requestAnimationFrame(loop);
      return;
    }
    if (state.playing) state.time = (state.time + Math.min(0.08, (now - last) / 1000)) % duration;
    last = now;
    if (state.time >= 0.42) transition = null;
    for (const { role, apply } of actors) {
      if (state.mode !== 'Manual') poses[role] = animatedPose(role);
      apply(poses[role]);
    }
    if (state.mode !== 'Manual') refreshSliders();
    find('clock').textContent = state.time.toFixed(1) + '초';
    find('seek').value = state.time;
    find('play').textContent = state.playing ? '멈춤' : '재생';
    draw();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

async function start() {
  const view = await studio(canvas, createCast(['mongmong', 'haemong']));
  buildControls();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) state.playing = false;
  setupCamera(view);
  play(view);
  find('status').hidden = true;
  find('settings').disabled = false;
}
start().catch((error) => {
  find('status').textContent =
    '3D 화면을 열지 못했습니다. WebGL 2를 지원하는 브라우저에서 다시 열어 주세요.';
  console.error(error);
});
