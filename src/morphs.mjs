import { Vector3 } from 'three';

export function blendShape(mesh, name, change) {
  const geometry = mesh.geometry;
  const positions = geometry.attributes.position;
  const result = positions.clone();
  const point = new Vector3();
  for (let i = 0; i < positions.count; i++) {
    point.fromBufferAttribute(positions, i);
    change(point, i);
    result.setXYZ(i, point.x, point.y, point.z);
  }
  const variant = geometry.clone();
  variant.setAttribute('position', result);
  variant.computeVertexNormals();
  for (const key of ['position', 'normal']) {
    geometry.morphAttributes[key] ??= [];
    const attr = variant.attributes[key];
    attr.name = name;
    geometry.morphAttributes[key].push(attr);
  }
  mesh.updateMorphTargets();
}
