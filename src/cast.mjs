import { Scene } from 'three';
import { actor } from './rig.mjs';

export function cast(roles) {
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
