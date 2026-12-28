import * as THREE from 'three';
import { cast } from './cast.mjs';
import { studio } from './studio.mjs';
import { bindActor, sample } from './motion.mjs';

import { labCoat, dreamBubble, popTime } from './spirit-props.mjs';
import { createFloaters } from './spirit-float.mjs';
import { dust, illuminate } from './spirit-light.mjs';
import { createCanvas } from './browser-canvas.mjs';

export const clipSeconds = 5;
export const spiritDays = [
  {
    id: 'solo',
    label: '기본 영혼',
    scenes: [
      ['mongmong-spirit', '몽몽이 · 영혼', '눈을 감고 두 팔을 펼친 몽몽이가 살며시 떠오릅니다.'],
      ['mongmong-sparkles', '몽몽이 · 영혼과 반짝이', '따뜻한 별빛이 몽몽이 주위에서 반짝입니다.'],
      ['haemong-spirit', '해몽이 · 영혼', '눈을 감은 해몽이의 윤곽을 하늘빛이 감쌉니다.'],
      [
        'haemong-sparkles',
        '해몽이 · 영혼과 반짝이',
        '해몽이가 금빛 별 사이에서 가볍게 떠다닙니다.',
      ],
    ],
  },
  {
    id: 'day1',
    label: '1일차',
    title: '처음 만난 캠프',
    scenes: [
      [
        'day1-registration',
        '캠프 등록 · 긴장한 인터뷰',
        '몽몽이는 어깨를 조금 움츠리고, 해몽이는 옆에서 천천히 고개를 끄덕입니다.',
      ],
      [
        'day1-welcome',
        '환영식 · 먼저 건네는 손',
        '소심하게 서 있던 몽몽이에게 해몽이가 먼저 손을 흔들어 줍니다.',
      ],
      [
        'day1-team',
        '드림팀 만들기 · 으쌰으쌰',
        '둘이 같은 박자로 팔을 올리며 팀이 되는 순간입니다.',
      ],
      [
        'day1-meal',
        '점심과 저녁 · 같이 먹는 시간',
        '식사 자리에서 눈을 맞추며 긴장이 풀리는 장면입니다.',
      ],
    ],
  },
  {
    id: 'day2',
    label: '2일차',
    title: '꿈을 찾아가는 날',
    scenes: [
      [
        'day2-sleep',
        '고교학점제 · 꾸벅꾸벅',
        '몽몽이가 졸자 작은 꿈방울이 올라오고 해몽이가 살짝 깨워 줍니다.',
      ],
      [
        'day2-whisper',
        '첫 인터뷰 · 귓속말 응원',
        '해몽이가 몽몽이의 귀 가까이에서 짧게 응원합니다.',
      ],
      [
        'day2-pharmacy',
        '전공 박람회 · 약학과 해몽이',
        '해몽이가 하얀 약사 가운을 입고 몽몽이에게 꿈의 직업을 보여 줍니다.',
      ],
      [
        'day2-study',
        '자기주도 학습 · 마주 보는 대화',
        '둘이 같은 눈높이에서 계획을 함께 세웁니다.',
      ],
    ],
  },
  {
    id: 'day3',
    label: '3일차',
    title: '마음이 열리는 밤',
    scenes: [
      [
        'day3-stutter',
        '임직원 멘토링 · 같이 떠듦',
        '몽몽이가 말을 고를 때 주변의 작은 영혼들도 함께 고개를 끄덕입니다.',
      ],
      [
        'day3-dreaming',
        '드리밍나이트 · 영혼도 춤추는 밤',
        '몽몽이와 해몽이의 영혼이 음악에 맞춰 좌우로 춤춥니다.',
      ],
    ],
  },
  {
    id: 'day4',
    label: '4일차',
    title: '달라진 우리',
    scenes: [
      [
        'day4-change',
        '마지막 인터뷰 · 달라진 표정',
        '처음보다 어깨가 펴지고 서로의 눈을 오래 바라봅니다.',
      ],
      [
        'day4-spirit',
        '작별 · 즐거웠어, 친구들',
        '두 영혼이 몸에서 떠올라 캠프 친구들에게 마지막 인사를 건넵니다.',
      ],
    ],
  },
];

const sceneMap = new Map(
  spiritDays.flatMap((day) =>
    day.scenes.map(([id, title, description]) => [id, { id, title, description, day: day.label }]),
  ),
);

function addNightLights(scene) {
  const left = new THREE.PointLight(0xff9de8, 7, 5);
  left.position.set(-2.3, 2.1, 1);
  const right = new THREE.PointLight(0x79e7ff, 7, 5);
  right.position.set(2.3, 2.1, 1);
  scene.add(left, right);
  return [left, right];
}

function spiritPose(sceneId, role, time) {
  const mentor = role === 'haemong';
  const pose = sample('Idle', role, time);
  const sign = mentor ? -1 : 1;
  if (sceneId === 'day1-registration') {
    pose.roll += mentor ? -0.015 : 0.055;
    pose.lean += mentor ? 0.01 : -0.025;
    pose.gaze = mentor ? -0.25 : 0.46;
    pose.brows = mentor ? 0.12 : -0.08;
  } else if (sceneId === 'day1-welcome') {
    Object.assign(pose, sample('Wave', role, time % 4));
    pose.armL = mentor ? 1.12 : 0.25;
    pose.armR = mentor ? 0.25 : 0.95;
  } else if (sceneId === 'day1-team') {
    pose.armL = 0.56 + 0.16 * Math.sin(time * 3);
    pose.armR = 0.56 + 0.16 * Math.sin(time * 3);
    pose.elbowL = pose.elbowR = 0.24;
    pose.spreadL = pose.spreadR = 0.75;
    pose.brows = 0.3;
    pose.nod = 0.055 * Math.sin(time * 4);
  } else if (sceneId === 'day1-meal') {
    pose.lean = 0.035;
    pose.yaw = sign * 0.18;
    pose.open = 0.2 + 0.18 * Math.max(0, Math.sin(time * 3));
    pose.armL = 0.22;
    pose.armR = 0.22;
  } else if (sceneId === 'day2-sleep') {
    if (!mentor) {
      const wake = THREE.MathUtils.smoothstep(time, popTime, popTime + 0.16);
      pose.blink = 1 - wake;
      pose.nod = (0.115 + 0.07 * Math.sin(time * 4)) * (1 - wake) - wake * 0.08;
      pose.roll = 0.08 * (1 - wake);
      pose.open = wake * 0.45;
      pose.brows = wake * 0.65;
    } else {
      pose.armR = 0.4 + 0.72 * THREE.MathUtils.smoothstep(time, 1.35, popTime);
      pose.swingR = 0.45;
      pose.elbowR = 0.25;
      pose.gaze = -0.34;
      pose.nod = -0.05;
    }
  } else if (sceneId === 'day2-whisper') {
    pose.yaw = sign * 0.3;
    pose.lean = mentor ? -0.07 : 0.055;
    pose.gaze = sign * 0.48;
    pose.open = mentor ? 0.3 + 0.14 * Math.sin(time * 4) : 0.05;
  } else if (sceneId === 'day2-pharmacy') {
    pose.yaw = sign * 0.2;
    pose.gaze = sign * 0.3;
    pose.armL = mentor ? 0.72 : 0.18;
    pose.elbowL = mentor ? 0.28 : 0.05;
    pose.open = mentor ? 0.3 : 0.1;
  } else if (sceneId === 'day2-study') {
    pose.yaw = sign * 0.25;
    pose.lean = 0.045;
    pose.open = 0.22 + 0.1 * Math.sin(time * 3);
    pose.armL = 0.3;
    pose.armR = 0.3;
  } else if (sceneId === 'day3-stutter') {
    pose.roll = sign * 0.045 * Math.sin(time * 9);
    pose.open = 0.18 + 0.16 * Math.max(0, Math.sin(time * 8));
    pose.nod = 0.04 * Math.sin(time * 9);
    pose.gaze = sign * 0.25;
  } else if (sceneId === 'day3-dreaming') {
    Object.assign(pose, sample('Wave', role, time % 4));
    pose.bob = 0.08 * Math.abs(Math.sin(time * 3));
    pose.tilt = 0.1 * Math.sin(time * 3 + sign);
    pose.twist = 0.12 * Math.sin(time * 3 + sign);
    pose.roll = 0.08 * Math.sin(time * 3 + sign);
    pose.armL = 0.9 + 0.18 * Math.sin(time * 3);
    pose.armR = 0.9 + 0.18 * Math.sin(time * 3 + 1);
  } else if (sceneId === 'day4-change') {
    pose.yaw = sign * 0.28;
    pose.gaze = sign * 0.45;
    pose.brows = 0.28;
    pose.open = 0.18;
    pose.lean = -0.02;
  } else if (sceneId === 'day4-spirit') {
    Object.assign(pose, sample('Wave', role, time % 4));
    pose.bob = 0.22 + 0.12 * Math.sin(time * 2 + sign);
    pose.yaw = sign * 0.18;
    pose.roll = 0.04 * Math.sin(time * 2);
    pose.armL = 0.95;
    pose.armR = 0.95;
  }
  return pose;
}

function floatPose(pose, phase, amount) {
  const rest = {
    blink: 1,
    nod: 0,
    roll: 0.09 + 0.026 * Math.sin(phase),
    open: 0,
    armL: 0.77,
    armR: 0.55,
    swingL: 0.18,
    swingR: 0.18,
    elbowL: 0.5,
    elbowR: 0.5,
    spreadL: -0.5,
    spreadR: -0.5,
    legL: -0.22,
    legR: 0.08,
  };
  for (const [key, value] of Object.entries(rest)) {
    pose[key] = THREE.MathUtils.lerp(pose[key] ?? 0, value, amount);
  }
  return pose;
}

function frameCamera(camera, canvas, solo) {
  const aspect = canvas.width / canvas.height;
  const height = (solo ? 5.44 : 7.6) / Math.min(1, aspect);
  camera.aspect = aspect;
  camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(height / 50));
  camera.position.set(0, 4.085, 24.94);
  camera.lookAt(0, 2.34, 0);
  camera.updateProjectionMatrix();
}

function dayActors(pair) {
  return pair.children.map((actor, index) => {
    const apply = bindActor(actor);
    actor.traverse((node) => {
      if (node.userData.control === 'Backpack' || node.material?.name === 'knit lemon') {
        node.visible = false;
      }
    });
    return (id, time, phase) => {
      const rise = id === 'day4-spirit' ? THREE.MathUtils.smoothstep(time, 0, 1.65) : 1;
      const turn = id === 'day2-whisper' ? 0.48 : 0.19;
      const spacing = id === 'day2-whisper' ? 1.22 : 1.61;
      const sign = index ? 1 : -1;
      const wave = Math.sin(phase + index * 0.87);
      actor.rotation.y = -sign * turn + 0.04 * wave;
      actor.position.x = sign * spacing;
      actor.position.y = 0.08 * wave + (index ? 0 : 0.31) + (rise - 1) * 1.1;
      if (index && id === 'day2-sleep') {
        actor.position.y += 0.8 * (1 - THREE.MathUtils.smoothstep(time, 0.3, 2.2));
      }
      const intro = 1 - THREE.MathUtils.smoothstep(time, 0.2, 1.05);
      const outro = THREE.MathUtils.smoothstep(time, 4.14, clipSeconds);
      const pose = spiritPose(id, actor.name, time);
      apply(floatPose(pose, phase, intro + outro));
    };
  });
}

function setupStage(view) {
  for (const shadow of view.shadows) shadow.visible = false;
  view.scene.traverse((node) => {
    if (node.material?.isShadowMaterial) node.visible = false;
  });
  view.renderer.setClearColor(0, 0);
  view.renderer.toneMapping = THREE.NeutralToneMapping;
  view.renderer.toneMappingExposure = 1.08;
  view.renderer.shadowMap.type = THREE.VSMShadowMap;
  for (const light of view.scene.children) {
    if (light.isHemisphereLight) light.intensity = 1.14;
    if (!light.isDirectionalLight || !light.castShadow) continue;
    light.intensity = 1.95;
    light.shadow.mapSize.set(1024, 1024);
    light.shadow.radius = 10;
    light.shadow.blurSamples = 12;
  }
}

export async function createSpiritScene(canvas, initialId = 'mongmong-sparkles') {
  const image = createCanvas(canvas.width, canvas.height);
  const mask = createCanvas(canvas.width, canvas.height).getContext('2d');
  const pen = canvas.getContext('2d');
  const pair = cast(['mongmong', 'haemong']);
  const stage = new THREE.Group();
  const float = createFloaters(stage);
  const actors = dayActors(pair);
  stage.add(pair);
  const view = await studio(image, stage);
  setupStage(view);
  const [mentee, mentor] = pair.children;
  const bubble = dreamBubble(pair, mentor);
  const dressMentor = labCoat(mentor);
  const dressMentee = labCoat(mentee);
  const lights = addNightLights(pair);
  let sceneId;
  let role;

  function setScene(id) {
    if (!sceneMap.has(id)) throw new Error('Unknown spirit scene ' + id);
    sceneId = id;
    role = id.startsWith('day') ? 'both' : id.split('-')[0];
    pair.visible = role === 'both';
    for (const light of lights) light.visible = id === 'day3-dreaming';
    dressMentor(id === 'day2-pharmacy');
    frameCamera(view.camera, canvas, !pair.visible);
  }

  function resize(width, height) {
    canvas.width = mask.canvas.width = width;
    canvas.height = mask.canvas.height = height;
    view.renderer.setSize(width, height, false);
    frameCamera(view.camera, canvas, !pair.visible);
  }

  function renderAt(seconds) {
    const time = seconds % clipSeconds;
    const phase = (2 * Math.PI * time) / clipSeconds;
    float(role, phase);
    if (pair.visible) {
      for (const animate of actors) animate(sceneId, time, phase);
      bubble(sceneId === 'day2-sleep' ? time : 0);
      dressMentee(sceneId === 'day2-pharmacy' && time > 2.55);
    }
    view.draw();
    illuminate(pen, image, mask, role);
    if (pair.visible || sceneId.endsWith('-sparkles')) dust(pen, phase, pair.visible);
  }

  setScene(initialId);
  return { setScene, resize, renderAt };
}

export function getSpiritScene(id) {
  return sceneMap.get(id);
}
