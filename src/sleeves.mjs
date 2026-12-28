import { QuadraticBezierCurve3, TubeGeometry, Mesh } from 'three';
import { palette as color, point, revolve } from './forms.mjs';

function jacketSleeve(arm, curve, fabric) {
  const segments = 66;
  const radial = 48;
  const geometry = new TubeGeometry(curve, segments, 1, radial, false);
  const vertices = geometry.attributes.position;
  for (let ring = 0; ring <= segments; ring++) {
    const t = ring / segments;
    const center = curve.getPointAt(t);
    for (let j = 0; j <= radial; j++) {
      const index = ring * (radial + 1) + j;
      const normal = point().fromBufferAttribute(geometry.attributes.normal, index);
      const radius = profile(t, (Math.PI * 2 * j) / radial);
      const value = center.clone().addScaledVector(normal, radius);
      vertices.setXYZ(index, value.x, value.y, value.z);
    }
  }
  geometry.computeVertexNormals();
  arm.add(new Mesh(geometry, fabric));
}

function profile(t, angle) {
  const shoulder = Math.sqrt(Math.max(0, 1 - Math.max(0, 1 - t / 0.32) ** 2));
  const fold = t - 0.842 + 0.043 * Math.sin(angle + 1.2);
  const wrinkle =
    2.5 * Math.exp(-((fold / 0.046) ** 2)) - 2 * Math.exp(-(((fold - 0.053) / 0.032) ** 2));
  return Math.max(0.002, shoulder) * (57 - 7 * t + wrinkle - 7 * Math.max(0, (t - 0.926) / 0.074));
}

export function sleeve(arm, mentor, targets) {
  const [elbow, wrist] = targets.map((coords) => point(...coords));
  const axis = wrist.clone().sub(elbow).normalize();
  const start = elbow.clone().normalize().multiplyScalar(-54);
  const end = wrist.clone().addScaledVector(axis, -18);
  const cloth = mentor ? color.indigo : color.orange;
  jacketSleeve(arm, new QuadraticBezierCurve3(start, elbow, end), cloth);
  const cuff = revolve(arm, mentor ? color.navy : color.seam, [
    [0, -23],
    [40, -23],
    [47, -21],
    [48, -15],
    [47, 4],
    [44, 9],
    [38, 10],
    [0, 7],
  ]);
  cuff.position.copy(wrist).addScaledVector(axis, -3);
  cuff.quaternion.setFromUnitVectors(point(0, 1, 0), axis);
  return { axis, wrist };
}
