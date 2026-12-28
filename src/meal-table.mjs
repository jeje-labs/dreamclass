import { TorusGeometry, Mesh, MeshBasicMaterial } from 'three';
import {
  box,
  group,
  material,
  oval,
  palette,
  point,
  revolve,
  sides,
  stroke,
  turn,
} from './forms.mjs';

export const tableHeight = 1.59;
const wood = material('Maple', 0xe7ac6a);
const walnut = material('Walnut', 0x99522f);
const jade = material('Painted teal', 0x2d867c);
const coral = material('Coral', 0xe88059);
const herbs = material('Scallion', 0x43973c);
const carrot = material('Carrot', 0xf17128);
const grain = material('Rice', 0xffcf79);
const soup = material('Pumpkin soup', 0xf59b2d, 0.28);
const crockery = material('Glazed porcelain', 0xfffbef, 0.27);
const tomato = material('Cherry tomato', 0xe04124, 0.33);

function slab(parent, surface, center, size, radius) {
  return box(parent, surface, { center, size, radius });
}

function chair(scene, side) {
  const seat = group(scene, 'Dining chair', [1.45 * side, 0, -0.08]);
  seat.rotation.y = -side * 0.26;
  const y = side < 0 ? 1.03 : 0.91;
  slab(seat, wood, [0, y - 0.08, -0.12], [1.93, 0.16, 1.32], 0.078);
  slab(seat, jade, [0, y + 0.016, -0.12], [1.83, 0.13, 1.26], 0.063);
  slab(seat, wood, [0, 1.94, -0.79], [2.16, 0.72, 0.185], 0.091);
  slab(seat, jade, [0, 1.95, -0.696], [2.01, 0.52, 0.098], 0.048);
  for (const edge of sides) {
    slab(seat, jade, [edge * 0.8, 1.07, -0.73], [0.13, 2.14, 0.13], 0.055);
    slab(seat, jade, [edge * 0.8, y / 2, 0.37], [0.13, y, 0.13], 0.055);
  }
}

function diningTable(scene) {
  slab(scene, wood, [0, tableHeight - 0.085, 1.41], [6.14, 0.17, 1.88], 0.084);
  slab(scene, walnut, [0, tableHeight - 0.19, 1.41], [5.94, 0.07, 1.74], 0.034);
  for (const side of sides) {
    chair(scene, side);
    for (const z of [0.74, 2.04])
      slab(scene, walnut, [side * 2.7, 0.71, z], [0.18, 1.42, 0.18], 0.062);
  }
}

function cup(parent, side, dinner) {
  const mug = group(parent, 'Mug', [side * 2.53, tableHeight, 1.85]);
  const glaze = dinner ? coral : jade;
  revolve(mug, glaze, [
    [0, 0],
    [0.16, 0],
    [0.183, 0.055],
    [0.183, 0.37],
    [0.172, 0.385],
    [0.151, 0.37],
    [0.15, 0.06],
    [0, 0.06],
  ]);
  oval(mug, dinner ? walnut : palette.gold, [0, 0.325, 0], [0.157, 0.009, 0.157]);
  const handle = new Mesh(new TorusGeometry(0.104, 0.032, 12, 36), glaze);
  handle.position.set(side * 0.192, 0.188, 0);
  mug.add(handle);
}

function friedRice(parent) {
  revolve(parent, crockery, [
    [0, 0],
    [0.35, 0],
    [0.52, 0.054],
    [0.57, 0.11],
    [0.56, 0.132],
    [0.41, 0.077],
    [0, 0.075],
  ]);
  oval(parent, grain, [0, 0.09, 0], [0.39, 0.175, 0.39]);
  for (let index = 0; index < 46; index++) {
    const angle = 2.4 * index;
    const radius = 0.38 * Math.sqrt(index / 46);
    const y = 0.09 + 0.166 * Math.sqrt(1 - (radius / 0.39) ** 2);
    const color = [herbs, carrot, grain, palette.milk, grain][index % 5];
    oval(
      parent,
      color,
      [radius * Math.sin(angle), y, radius * Math.cos(angle)],
      [0.041, 0.036, 0.033],
    );
  }
  oval(parent, palette.milk, [0.062, 0.258, 0.09], [0.234, 0.037, 0.21]);
  oval(parent, palette.bag, [0.079, 0.297, 0.1], [0.106, 0.067, 0.106]);
}

function pumpkinSoup(parent) {
  revolve(parent, coral, [
    [0, 0],
    [0.22, 0],
    [0.37, 0.107],
    [0.48, 0.32],
    [0.49, 0.36],
    [0.465, 0.37],
    [0.39, 0.2],
    [0, 0.09],
  ]);
  oval(parent, soup, [0, 0.316, 0], [0.461, 0.022, 0.461]);
  stroke(parent, palette.milk, {
    path: (t) =>
      point(0.305 * t * Math.sin(turn * 2 * t), 0.343, 0.305 * t * Math.cos(turn * 2 * t)),
    radius: 0.014,
  });
  for (const sign of sides)
    oval(parent, herbs, [sign * 0.04, 0.36, 0.014], [0.069, 0.018, 0.032]).rotation.y = sign * 0.63;
}

function sideDish(parent, side, dinner) {
  const plate = group(parent, 'Side dish', [side * 0.54, tableHeight + 0.033, 1.75]);
  oval(plate, crockery, [0, 0.036, 0], [0.32, 0.055, 0.31]);
  if (dinner) {
    for (const sign of sides) {
      const roll = oval(plate, wood, [sign * 0.105, 0.153, 0], [0.113, 0.113, 0.206]);
      roll.rotation.y = -0.47;
      for (const z of [-0.08, 0.03])
        oval(plate, grain, [sign * 0.105, 0.253, z], [0.06, 0.014, 0.018]);
    }
  } else {
    for (let i = 0; i < 3; i++) {
      const angle = (turn * i) / 3;
      const x = 0.13 * Math.cos(angle),
        z = 0.13 * Math.sin(angle);
      oval(plate, tomato, [x, 0.17, z], [0.115, 0.11, 0.115]);
      oval(plate, herbs, [x, 0.278, z], [0.06, 0.017, 0.036]);
    }
  }
}

function steamAbove(parent) {
  const wisps = sides.map((side) => {
    const vapor = new MeshBasicMaterial({ color: 0xfff8da, transparent: true, depthWrite: false });
    const wisp = stroke(parent, vapor, {
      path: (t) => point(0.05 * Math.sin(t * 5.5), t * 0.37, 0),
      radius: 0.012,
    });
    return { side, wisp, vapor };
  });
  return (time) => {
    for (const { side, wisp, vapor } of wisps) {
      const age = (time * 0.72 + (side + 1) * 0.25) % 1;
      wisp.position.set(0.205 * side + 0.045 * Math.sin(age * turn), 0.38 + age * 0.35, 0.08);
      vapor.opacity = 0.6 * Math.sin(Math.PI * age);
    }
  };
}

export function tableSetting(scene) {
  diningTable(scene);
  const lunch = group(scene, 'Lunch');
  const dinner = group(scene, 'Dinner');
  const steam = [];
  for (const side of sides) {
    for (const menu of [lunch, dinner]) {
      const evening = menu === dinner;
      const mat = slab(
        menu,
        evening ? jade : coral,
        [side * 1.41, tableHeight + 0.012, 1.43],
        [2.31, 0.024, 1.51],
        0.012,
      );
      mat.scale.x = 1.06;
      const dish = group(menu, 'Main dish', [side * 1.37, tableHeight + 0.026, 1.31]);
      if (evening) {
        pumpkinSoup(dish);
        steam.push(steamAbove(dish));
      } else friedRice(dish);
      cup(menu, side, evening);
      sideDish(menu, side, evening);
    }
  }
  return (evening, time) => {
    lunch.visible = !evening;
    dinner.visible = evening;
    if (evening) for (const animate of steam) animate(time);
  };
}

export function spoonful(parent) {
  const bite = group(parent, 'Bite');
  const food = oval(bite, grain, [0, 0.046, 0], [0.11, 0.068, 0.086]);
  const vegetables = group(bite, 'Vegetables');
  oval(vegetables, herbs, [0, 0.095, 0.02], [0.032, 0.03, 0.035]);
  oval(vegetables, carrot, [0.051, 0.078, 0.029], [0.031, 0.027, 0.03]);
  return (evening, amount) => {
    food.material = evening ? soup : grain;
    vegetables.visible = !evening;
    bite.scale.setScalar(amount);
    bite.visible = amount > 0.005;
  };
}
