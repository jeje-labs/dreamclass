import * as THREE from 'three';
import { createCanvas } from './browser-canvas.mjs';
import { wakeTime } from './spirit-acting.mjs';

function labBadge() {
  const canvas = createCanvas(640, 400);
  const pen = canvas.getContext('2d');
  pen.fillStyle = '#a6c7d3';
  pen.fillRect(315, 0, 8, 400);
  pen.fillRect(385, 205, 218, 8);
  pen.fillStyle = '#13978b';
  pen.fillRect(455, 20, 60, 160);
  pen.fillRect(405, 70, 160, 60);
  pen.fillStyle = '#d2e0e9';
  for (const y of [48, 183, 320]) {
    pen.beginPath();
    pen.arc(277, y, 18, 0, Math.PI * 2);
    pen.fill();
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map, alphaTest: 0.4 });
}

export function labCoat(actor) {
  const fabric = new THREE.MeshStandardMaterial({ color: 0xf6fcff });
  const badge = labBadge();
  const parts = [];
  actor.traverse((node) => {
    if (!node.isMesh) return;
    const regular = node.material;
    const print = regular.name === 'DREAM CLASS';
    const garment =
      regular.name.startsWith('knit') &&
      !node.isSkinnedMesh &&
      node.parent.userData.control !== 'Head';
    if (print || garment) parts.push({ node, regular, coat: print ? badge : fabric });
  });
  return (active) => {
    for (const { node, regular, coat } of parts) node.material = active ? coat : regular;
  };
}

export function dreamBubble(mentee) {
  const bubble = new THREE.Group();
  const glass = new THREE.MeshPhongMaterial({
    color: 0xa1e9ff,
    transparent: true,
    opacity: 0.54,
    shininess: 95,
  });
  const shell = new THREE.Mesh(new THREE.SphereGeometry(0.26, 32, 24), glass);
  const shine = new THREE.Mesh(
    new THREE.SphereGeometry(0.043, 14, 12),
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
  );
  shine.position.set(-0.116, 0.134, 0.19);
  bubble.add(shell, shine);
  let head;
  mentee.traverse((node) => {
    if (node.userData.control === 'Head') head = node;
  });
  const nose = head.children.find((node) => node.material?.name === 'chocolate');
  head.add(bubble);
  return (time) => {
    bubble.visible = time >= 0 && time < wakeTime + 0.08;
    if (!bubble.visible) return;
    const breath = 0.71 + 0.23 * Math.sin(time * 4 - 0.82);
    const vanish = THREE.MathUtils.smoothstep(time, wakeTime - 0.025, wakeTime + 0.08);
    const size = breath * (1 - vanish);
    bubble.scale.setScalar(size * 250);
    bubble.position.copy(nose.position);
    bubble.position.x += 15 + size * 46;
    bubble.position.y -= 9 + size * 34;
    bubble.position.z += 15 + size * 35;
  };
}
