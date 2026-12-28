import * as THREE from 'three';
import { cast } from './cast.mjs';
import { studio } from './studio.mjs';
import { bindActor, sample } from './motion.mjs';

import { labCoat, dreamBubble } from './spirit-props.mjs';
import { arrivalScene, arrivalPlayers } from './spirit-arrival.mjs';
import { wakeup, whisper } from './spirit-acting.mjs';
import { mealPlayers, isMeal } from './spirit-meals.mjs';
import { teamCircle, teamScene } from './spirit-circle.mjs';
import { groupMember, groupPlayers, groupScenes } from './spirit-group.mjs';
import {
  fairMentor,
  fairMentee,
  listenAtDesk,
  sitOnShoulder,
  studyDesk,
  dressing,
  fairLight,
} from './spirit-fair.mjs';
import { flights } from './spirit-flight.mjs';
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
      ...flights,
    ],
  },
  {
    id: 'day1',
    label: '1일차',
    title: '처음 만난 캠프',
    scenes: [
      [
        arrivalScene,
        '캠프 입소 · 캐리어 같이 들자!',
        '몽몽이가 앞에서 캐리어를 끌고, 해몽이가 뒤에서 받쳐 주며 함께 계단을 오릅니다.',
      ],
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
        teamScene,
        '드림팀 만들기 · 으쌰으쌰',
        '몽몽이 다섯과 해몽이 한 명이 손을 맞잡고 원을 그리며 좌우로 움직입니다.',
      ],
      [
        'day1-lunch',
        '점심 · 달걀 볶음밥',
        '같은 식탁에 앉아 몽몽이가 먼저 한입 뜨고 해몽이가 뒤따라 먹습니다.',
      ],
      [
        'day1-dinner',
        '저녁 · 단호박 수프',
        '해몽이와 몽몽이가 따뜻한 수프를 한 숟갈씩 식혀 먹고 서로를 보며 웃습니다.',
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
        '해몽이가 어깨를 톡톡 두드리면 코끝의 거품이 사라지고 몽몽이가 눈을 뜹니다.',
      ],
      [
        'day2-whisper',
        '첫 인터뷰 · 화면 왼쪽으로',
        '화면 왼쪽에 인터뷰하는 사람의 귀가 오도록 놓아 주세요. 둘이 허리를 숙여 차례로 응원합니다.',
      ],
      [
        'day2-whisper-right',
        '첫 인터뷰 · 화면 오른쪽으로',
        '화면 오른쪽에 인터뷰하는 사람의 귀가 오도록 놓아 주세요. 둘이 허리를 숙여 차례로 응원합니다.',
      ],
      [
        fairMentor,
        '전공 박람회 · 해몽이의 약사 가운',
        '책상에 앉아 설명을 듣던 해몽이가 하얀 약사 가운을 입고 미소 짓습니다.',
      ],
      [
        fairMentee,
        '전공 박람회 · 어깨 위 몽몽이',
        '몽몽이가 멘토의 어깨에 살포시 앉아 화면 왼쪽을 올려다보며 손을 흔듭니다.',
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
        '몽몽이와 해몽이가 번갈아 고개를 기울이며 신나게 이야기를 나눕니다.',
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
  groupScenes,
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

function frameCamera(camera, canvas, role) {
  const aspect = canvas.width / canvas.height;
  camera.aspect = aspect;
  if (role === arrivalScene) {
    const height = Math.max(6.05, 6.85 / aspect);
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(height / 50));
    camera.position.set(0, 5.15, 24.85);
    camera.lookAt(0, 2.27, 0);
    camera.updateProjectionMatrix();
    return;
  }
  if (isMeal(role)) {
    const height = 7.61 / Math.min(1, aspect);
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(height / 50));
    if (role === 'day1-lunch') camera.position.set(2.8, 7.46, 24.79);
    else camera.position.set(-4.45, 9.6, 23.96);
    camera.lookAt(0, 2.24, 0.51);
    camera.updateProjectionMatrix();
    return;
  }
  if (role === teamScene) {
    const height = 10.97 / Math.min(1, aspect);
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(height / 68));
    camera.position.set(0, 30.69, 18.51);
    camera.lookAt(0, 2.17, 0);
    camera.updateProjectionMatrix();
    return;
  }
  const size = role === 'flight' ? 7.95 : role === 'both' ? 7.6 : 5.44;
  const height = role === 'group' ? Math.max(6.3, 11.8 / aspect) : size / Math.min(1, aspect);
  camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(height / 50));
  if (role === fairMentor) camera.position.set(0, 7.45, 24.47);
  else camera.position.set(0, 4.085, 24.94);
  camera.lookAt(0, 2.34, 0);
  camera.updateProjectionMatrix();
}

function dayActors(pair) {
  return pair.children.map((actor, index) => {
    const apply = bindActor(actor);
    const scale = actor.scale.x;
    actor.traverse((node) => {
      if (node.userData.control === 'Backpack' || node.material?.name === 'knit lemon') {
        node.visible = false;
      }
    });
    return (id, time, phase) => {
      if (!actor.visible) return;
      actor.scale.setScalar(scale);
      if (id === fairMentor) return apply(listenAtDesk(actor, time));
      if (id === fairMentee) return apply(sitOnShoulder(actor, time));
      actor.position.z = 0;
      if (id === 'day2-sleep') return apply(wakeup(actor, time));
      if (id.startsWith('day2-whisper')) {
        actor.scale.setScalar(scale * 0.79);
        return apply(whisper(actor, time, id.endsWith('-right') ? 1 : -1));
      }
      const rise = id === 'day4-spirit' ? THREE.MathUtils.smoothstep(time, 0, 1.65) : 1;
      const turn = 0.19;
      const spacing = 1.61;
      const sign = index ? 1 : -1;
      const wave = Math.sin(phase + index * 0.87);
      actor.rotation.y = -sign * turn + 0.04 * wave;
      actor.position.x = sign * spacing;
      actor.position.y = 0.08 * wave + (index ? 0 : 0.31) + (rise - 1) * 1.1;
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
  const { float, flight } = createFloaters(stage);
  const playGroup = groupPlayers(stage);
  const arrival = arrivalPlayers(stage, groupMember);
  const circle = teamCircle(stage, groupMember);
  const meals = mealPlayers(stage);
  const actors = dayActors(pair);
  stage.add(pair);
  const desk = studyDesk(pair.children[1]);
  const view = await studio(image, stage);
  setupStage(view);
  const [mentee, mentor] = pair.children;
  const bubble = dreamBubble(mentee);
  const dressMentor = labCoat(mentor);

  const lights = addNightLights(pair);
  let sceneId;
  let role;

  function setScene(id) {
    if (!sceneMap.has(id)) throw new Error('Unknown spirit scene ' + id);
    sceneId = id;
    role = id.startsWith('day') ? 'both' : id.split('-')[0];
    const fair = id === fairMentor || id === fairMentee;
    if (fair || id === arrivalScene || id === teamScene || isMeal(id)) role = id;
    pair.visible = role === 'both' || fair;
    mentor.visible = id !== fairMentee;
    mentee.visible = id !== fairMentor;
    desk.visible = id === fairMentor;
    for (const light of lights) light.visible = id === 'day3-dreaming';
    dressMentor(0);
    frameCamera(view.camera, canvas, role);
  }

  function resize(width, height) {
    canvas.width = mask.canvas.width = width;
    canvas.height = mask.canvas.height = height;
    view.renderer.setSize(width, height, false);
    frameCamera(view.camera, canvas, role);
  }

  function renderAt(seconds, { clean = false } = {}) {
    const time = seconds % clipSeconds;
    const phase = (2 * Math.PI * time) / clipSeconds;
    float(role, phase);
    playGroup(sceneId, time);
    arrival(sceneId === arrivalScene, phase, !clean);
    circle(sceneId === teamScene, phase);
    meals(sceneId, time);
    if (pair.visible) {
      for (const animate of actors) animate(sceneId, time, phase);
      bubble(sceneId === 'day2-sleep' ? time : -1);
      if (sceneId === fairMentor) dressMentor(dressing(time));
    }
    const finishFlight = role === 'flight' && flight(sceneId, time);
    view.draw();
    if (finishFlight) {
      const subject = sceneId.split('-')[1];
      illuminate(pen, image, mask, subject === 'together' ? 'both' : subject);
      return finishFlight(pen, view.camera, clean);
    }
    if (sceneId === fairMentor || sceneId === fairMentee) {
      const seated = sceneId === fairMentor;
      illuminate(pen, image, mask, seated ? 'haemong' : 'mongmong');
      if (!seated && time < 0.6) {
        pen.save();
        pen.globalCompositeOperation = 'destination-in';
        pen.globalAlpha = THREE.MathUtils.smoothstep(time, 0.1, 0.6);
        pen.fillRect(0, 0, canvas.width, canvas.height);
        pen.restore();
      }
      fairLight(pen, time, seated);
      return;
    }
    if (sceneId === arrivalScene) return illuminate(pen, image, mask, 'group');
    if (isMeal(sceneId)) return illuminate(pen, image, mask, 'both');
    illuminate(pen, image, mask, sceneId === 'group-talk' ? 'mongmong' : role);
    if (sceneId.startsWith('day2-whisper')) return;
    if (pair.visible || sceneId.endsWith('-sparkles')) dust(pen, phase, pair.visible);
  }

  setScene(initialId);
  return { setScene, resize, renderAt };
}

export function getSpiritScene(id) {
  return sceneMap.get(id);
}
