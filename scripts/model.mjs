// Original non-inventory design study. No external models, photographs or textures.
import {
  Scene,
  Mesh,
  MeshPhysicalMaterial,
  TorusGeometry,
  CylinderGeometry,
  SphereGeometry,
  BufferGeometry,
  Float32BufferAttribute,
  Group,
} from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { mkdirSync, writeFileSync } from "node:fs";
// GLTFExporter uses browser FileReader; only this build-time Blob adapter is needed in Node.
globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = buffer;
      this.onloadend?.();
    });
  }
  readAsDataURL(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = `data:${blob.type};base64,${Buffer.from(buffer).toString("base64")}`;
      this.onloadend?.();
    });
  }
};
const scene = new Scene(),
  ring = new Group();
scene.add(ring);
const gold = new MeshPhysicalMaterial({
  color: 0xd7ad59,
  metalness: 1,
  roughness: 0.18,
  clearcoat: 0.25,
});
const gem = new MeshPhysicalMaterial({
  color: 0xf3f5ff,
  metalness: 0,
  roughness: 0.06,
  transmission: 0.95,
  thickness: 0.4,
  ior: 2.417,
});
const band = new Mesh(new TorusGeometry(1.05, 0.095, 12, 80), gold);
band.name = "polished-gold-band";
ring.add(band);
// A closed, low-poly brilliant-inspired cut: table, crown, girdle, pavilion.
const levels = [
  [0.2, 1.55],
  [0.43, 1.38],
  [0.44, 1.34],
  [0, 0.99],
];
const vertices = [];
const sides = 16;
function point(level, i) {
  const [r, y] = levels[level],
    theta = (i / sides) * Math.PI * 2;
  return [Math.cos(theta) * r, y, Math.sin(theta) * r];
}
function tri(a, b, c) {
  vertices.push(...a, ...b, ...c);
}
for (let l = 0; l < levels.length - 1; l++)
  for (let i = 0; i < sides; i++) {
    const a = point(l, i),
      b = point(l, i + 1),
      c = point(l + 1, i),
      d = point(l + 1, i + 1);
    tri(a, c, b);
    tri(b, c, d);
  }
for (let i = 0; i < sides; i++)
  tri([0, levels[0][1], 0], point(0, i + 1), point(0, i));
const geometry = new BufferGeometry();
geometry.setAttribute("position", new Float32BufferAttribute(vertices, 3));
geometry.computeVertexNormals();
const stone = new Mesh(geometry, gem);
stone.name = "faceted-design-study-stone";
ring.add(stone);
const prongGeometry = new CylinderGeometry(0.027, 0.036, 0.37, 6);
const tipGeometry = new SphereGeometry(0.04, 8, 6);
for (let i = 0; i < 6; i++) {
  const a = (i / 6) * Math.PI * 2;
  const prong = new Mesh(prongGeometry, gold);
  prong.position.set(Math.cos(a) * 0.38, 1.23, Math.sin(a) * 0.38);
  ring.add(prong);
  const tip = new Mesh(tipGeometry, gold);
  tip.position.set(Math.cos(a) * 0.38, 1.42, Math.sin(a) * 0.38);
  ring.add(tip);
}
ring.rotation.set(0.18, -0.3, -0.3);
scene.userData = {
  title: "Atelier ring — conceptual design study",
  inventory: false,
  license: "CC0-1.0",
  author: "Super Jewellers website migration contributors",
};
const result = await new GLTFExporter().parseAsync(scene, {
  binary: true,
  onlyVisible: true,
});
mkdirSync("app/public/showcase", { recursive: true });
writeFileSync("app/public/showcase/atelier-ring.glb", Buffer.from(result));
writeFileSync(
  "app/public/showcase/LICENSE.txt",
  "Original procedural geometry created for this website. CC0-1.0.\nDecorative design study only; not a product, stock item, price or availability representation.\nNo textures, external model data or customer photographs are included.\nSource: scripts/model.mjs\n",
);
console.log(
  `Generated texture-free GLB design study: ${result.byteLength} bytes.`,
);
