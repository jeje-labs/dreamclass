import * as THREE from 'three';

function lamp(scene, position, power, tint) {
  const light = new THREE.DirectionalLight(tint, power);
  light.position.set(...position);
  scene.add(light);
  return light;
}

function contactShadow(scene, position) {
  const size = 256;
  const pixels = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const x = (i % size) / size - 0.5;
    const y = Math.floor(i / size) / size - 0.5;
    pixels[4 * i + 3] = Math.round(155 * Math.exp(-25 * (x * x + y * y)));
  }
  const texture = new THREE.DataTexture(pixels, size, size);
  texture.needsUpdate = true;
  const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.1), material);
  shadow.position.copy(position);
  shadow.rotation.x = -Math.PI / 2;
  scene.add(shadow);
  return shadow;
}

function lighting(scene) {
  scene.add(new THREE.HemisphereLight(0xfffbfa, 0xffdfbe, 1.61));
  lamp(scene, [3, 4, -4], 2.09, 0xffe4bc);
  lamp(scene, [4, 3, 3], 0.87, 0xd2e6ff);
  const key = lamp(scene, [-3, 6, 4], 1.46, 0xfff3e4);
  lamp(scene, [-2, 2, 5], 0.47, 0xfff9f1);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.normalBias = 0.013;
  key.shadow.bias = -0.0002;
  key.shadow.radius = 4;
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(50, 50),
    new THREE.ShadowMaterial({ opacity: 0.057, depthWrite: false }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.005;
  floor.receiveShadow = true;
  scene.add(floor);
}

async function readGlb(base64) {
  const { GLTFLoader } = await import('loader');
  const raw = atob(base64);
  const binary = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) binary[i] = raw.charCodeAt(i);
  return new GLTFLoader().parseAsync(binary.buffer, '');
}

export async function studio(canvas, source) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  lighting(scene);
  const { scene: pair, animations } =
    typeof source === 'string' ? await readGlb(source) : { scene: source, animations: [] };
  pair.traverse((node) => {
    if (node.isMesh) {
      node.castShadow = true;
      node.receiveShadow = true;
    }
  });
  scene.add(pair);
  const shadows = pair.children.map((actor) => contactShadow(scene, actor.position));
  const camera = new THREE.PerspectiveCamera(25.2, 1.2, 0.05, 80);
  camera.position.set(0, 3.82, 12.6);
  camera.lookAt(0, 2.27, 0);
  const draw = () => renderer.render(scene, camera);
  return { renderer, scene, draw, pair, animations, shadows, camera };
}
