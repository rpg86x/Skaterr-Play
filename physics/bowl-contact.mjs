import RAPIER from './vendor/rapier/rapier.mjs';

export async function makeBowlContact(triangles, rim, base) {
  await RAPIER.init();
  const world = new RAPIER.World({x: 0, y: 0, z: 0});
  const indices = Uint32Array.from({length: triangles.length / 3}, (_, i) => i);
  const bowl = world.createCollider(RAPIER.ColliderDesc.trimesh(Float32Array.from(triangles), indices));
  const ray = new RAPIER.Ray({x: 0, y: rim + 1, z: 0}, {x: 0, y: -1, z: 0});
  const range = ray.origin.y - base;
  return {
    height(x, z) {
      ray.origin.x = x;
      ray.origin.z = z;
      const hit = bowl.castRay(ray, range, false);
      return hit >= 0 ? ray.origin.y - hit : undefined;
    },
    dispose() {
      world.free();
    },
  };
}
