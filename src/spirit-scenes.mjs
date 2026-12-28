import * as THREE from 'three';
import { cast } from './cast.mjs';
import { studio } from './studio.mjs';
import { bindActor, sample } from './motion.mjs';

export const spiritDays = [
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
      ['day1-team', '드림팀 만들기 · 으쌰으쌰', '둘이 같은 박자로 팔을 올리며 팀이 되는 순간입니다.'],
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
      ['day2-whisper', '첫 인터뷰 · 귓속말 응원', '해몽이가 몽몽이의 귀 가까이에서 짧게 응원합니다.'],
      [
        'day2-pharmacy',
        '전공 박람회 · 약학과 해몽이',
        '해몽이가 하얀 약사 가운을 입고 몽몽이에게 꿈의 직업을 보여 줍니다.',
      ],
      ['day2-study', '자기주도 학습 · 마주 보는 대화', '둘이 같은 눈높이에서 계획을 함께 세웁니다.'],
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

function spiritMaterial(material, tint, opacity = 0.64) {
  const clone = material.clone();
  clone.transparent = true;
  clone.opacity = opacity;
  clone.depthWrite = false;
  clone.color.lerp(tint, 0.24);
  if ('emissive' in clone) {
    clone.emissive = tint.clone().multiplyScalar(0.18);
    clone.emissiveIntensity = 0.62;
  }
  return clone;
}

function styleSpirit(root, role, sceneId) {
  const tint = new THREE.Color(role === 'haemong' ? 0x81e5ff : 0xffc96d);
  const opacity = sceneId === 'day4-spirit' ? 0.48 : 0.66;
  root.traverse((node) => {
    if (!node.isMesh) return;
    if (Array.isArray(node.material)) {
      node.material = node.material.map((material) => spiritMaterial(material, tint, opacity));
    } else {
      node.material = spiritMaterial(node.material, tint, opacity);
    }
  });
}

function addStars(scene) {
  const positions = [];
  let seed = 17;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = 0; i < 160; i++) {
    positions.push((random() - 0.5) * 9, 0.3 + random() * 4.8, (random() - 0.5) * 3.4 - 0.8);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({
    color: 0xffefb0,
    size: 0.035,
    transparent: true,
    opacity: 0.76,
    sizeAttenuation: true,
  });
  const points = new THREE.Points(geometry, material);
  points.name = 'spirit-stars';
  scene.add(points);
  return points;
}

function addHalo(scene, actor, role) {
  const tint = role === 'haemong' ? 0x7fe4ff : 0xffc767;
  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.66, 0.018, 8, 64),
    new THREE.MeshBasicMaterial({ color: tint, transparent: true, opacity: 0.7 }),
  );
  halo.position.set(actor.position.x, 1.76, 0.06);
  halo.rotation.x = Math.PI / 2;
  scene.add(halo);
  return halo;
}

function addBubble(scene) {
  const bubble = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 24, 16),
    new THREE.MeshBasicMaterial({ color: 0xc9f7ff, transparent: true, opacity: 0.3 }),
  );
  bubble.position.set(-1.18, 3.35, 0.2);
  scene.add(bubble);
  return bubble;
}

function addPharmacyCoat(scene) {
  const material = new THREE.MeshBasicMaterial({ color: 0xf8ffff, transparent: true, opacity: 0.7 });
  const coat = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.44, 0.24), material);
  coat.position.set(1.21, 1.45, 0.34);
  scene.add(coat);
  const cross = new THREE.Mesh(
    new THREE.BoxGeometry(0.13, 0.42, 0.012),
    new THREE.MeshBasicMaterial({ color: 0xe45c62, transparent: true, opacity: 0.85 }),
  );
  cross.position.set(1.21, 1.82, 0.47);
  scene.add(cross);
  return { coat, cross };
}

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
  const sign = mentor ? 1 : -1;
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
      pose.blink = 1;
      pose.nod = 0.09 * Math.sin(time * 2);
      pose.roll = 0.08;
      pose.bob = -0.08;
    } else {
      pose.armR = 0.5;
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

export async function createSpiritScene(canvas, initialId = 'day1-registration') {
  const pair = cast(['mongmong', 'haemong']);
  const view = await studio(canvas, pair);
  const { scene, draw, shadows, camera } = view;
  camera.position.set(0, 3.82, 16.4);
  camera.lookAt(0, 2.25, 0);
  // Keep the WebGL clear color transparent so rendered spirits can be composited over footage.
  scene.background = null;
  view.renderer.setClearColor(0x000000, 0);
  shadows.forEach((shadow) => {
    shadow.visible = false;
  });
  scene.traverse((node) => {
    if (node.material?.isShadowMaterial) node.visible = false;
  });
  pair.children.forEach((actor, index) => {
    actor.position.y = 0.16;
    styleSpirit(actor, index === 1 ? 'haemong' : 'mongmong', initialId);
  });
  const stars = addStars(scene);
  const halos = pair.children.map((actor, index) =>
    addHalo(scene, actor, index ? 'haemong' : 'mongmong'),
  );
  const bubble = addBubble(scene);
  const pharmacy = addPharmacyCoat(scene);
  const nightLights = addNightLights(scene);
  let sceneId = initialId;
  let start = performance.now();
  const actors = pair.children.map((actor) => ({ role: actor.name, apply: bindActor(actor) }));
  const accents = [bubble, pharmacy.coat, pharmacy.cross];
  function updateAccents(time) {
    bubble.visible = sceneId === 'day2-sleep';
    pharmacy.coat.visible = pharmacy.cross.visible = sceneId === 'day2-pharmacy';
    const night = sceneId === 'day3-dreaming';
    nightLights.forEach((light) => {
      light.visible = night;
    });
    stars.material.opacity = night || sceneId === 'day4-spirit' ? 1 : 0.72;
    halos.forEach((halo, index) => {
      halo.position.x = pair.children[index].position.x;
      halo.position.y = 1.75 + 0.09 * Math.sin(time * 2 + index);
      halo.rotation.z = time * 0.25 * (index ? -1 : 1);
      halo.material.opacity = sceneId === 'day4-spirit' ? 0.95 : 0.62;
    });
    accents.forEach((item) => {
      if (item) item.renderOrder = 2;
    });
  }
  function setScene(nextId) {
    if (!sceneMap.has(nextId)) return;
    sceneId = nextId;
    styleSpirit(pair.children[0], 'mongmong', sceneId);
    styleSpirit(pair.children[1], 'haemong', sceneId);
    start = performance.now();
  }
  function renderAt(time) {
    for (const { role, apply } of actors) {
      apply(spiritPose(sceneId, role, time));
    }
    updateAccents(time);
    draw();
  }
  function loop(now) {
    if (document.hidden) {
      requestAnimationFrame(loop);
      return;
    }
    const time = (now - start) / 1000;
    renderAt(time);
    requestAnimationFrame(loop);
  }
  function resize() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    view.renderer.setSize(width, height, false);
  }
  new ResizeObserver(resize).observe(canvas.parentElement);
  resize();
  requestAnimationFrame(loop);
  return { setScene, renderAt, renderer: view.renderer, pair, scene };
}

export function getSpiritScene(id) {
  return sceneMap.get(id);
}
