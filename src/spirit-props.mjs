import * as THREE from 'three';
import { createCanvas } from './browser-canvas.mjs';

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

export const popTime = 2.84;

export function dreamBubble(pair, mentor) {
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
  pair.add(bubble);
  let wrist;
  mentor.traverse((node) => {
    if (node.userData.control === 'WristR') wrist = node;
  });
  const start = new THREE.Vector3(-1.13, 2.83, 1.04);
  const target = new THREE.Vector3();
  return (time) => {
    bubble.visible = time > 0.85 && time < popTime + 0.12;
    if (!bubble.visible) return;
    wrist.getWorldPosition(target);
    target.x -= 0.25;
    target.z += 0.14;
    const reach = THREE.MathUtils.smoothstep(time, 1.28, popTime);
    bubble.position.lerpVectors(start, target, reach);
    bubble.position.y += Math.sin(reach * Math.PI) * 0.14;
    const pop = THREE.MathUtils.smoothstep(time, popTime, popTime + 0.12);
    const inflate = THREE.MathUtils.smoothstep(time, 0.85, 2.5);
    bubble.scale.setScalar(inflate * (1 + pop * 0.7));
    glass.opacity = (1 - pop) * 0.54;
    shine.visible = !pop;
  };
}
