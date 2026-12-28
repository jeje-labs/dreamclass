import { Group } from 'three';
import { createFlight } from './spirit-flight.mjs';
import { createCharacter } from './characters.mjs';

function floatingCharacter(role) {
  const model = createCharacter(role, 'sleep');
  const pivot = new Group();
  pivot.add(model);
  const head = model.getObjectByName('Head');
  const limbs = ['R', 'L'].map((side, index) => ({
    arm: model.getObjectByName('Arm.' + side),
    leg: model.getObjectByName('Leg.' + side),
    sign: index ? 1 : -1,
  }));

  function animate(phase) {
    pivot.position.set(0, 0, 0);
    pivot.rotation.set(0, 0, 0, 'XYZ');
    pivot.scale.setScalar(1);
    head.rotation.y = 0;
    model.position.y = 0.08 * Math.sin(phase);
    model.rotation.y = -0.244 + 0.045 * Math.sin(phase);
    head.rotation.z = 0.09 + 0.026 * Math.sin(phase);
    head.rotation.x = 0.024 * Math.sin(phase * 2);
    for (const { arm, leg, sign } of limbs) {
      arm.rotation.z = sign * 0.07 * Math.sin(phase - 0.42);
      arm.rotation.y = sign * 0.043 * Math.sin(phase);
      leg.rotation.x = sign * (0.16 + 0.075 * Math.sin(phase - 0.74)) + 0.08;
    }
  }
  return { model, head, pivot, limbs, animate };
}

export function createFloaters(scene) {
  const actors = ['mongmong', 'haemong'].map(floatingCharacter);
  for (const { pivot } of actors) scene.add(pivot);
  function float(role, phase) {
    for (const { model, animate } of actors) {
      model.visible = model.name === role;
      if (model.visible) animate(phase);
    }
  }
  return { float, flight: createFlight(actors) };
}
