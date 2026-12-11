import * as THREE from 'three';
import type { DecorId } from './sceneIds';

/**
 * Suasana adegan 3D agar misi terasa seperti tempat sungguhan. Warna pastel & tanpa animasi, sehingga busur
 * sudut tetap paling menonjol. Semua benda diletakkan di belakang/pinggir, tidak menutupi sudut.
 */

const mat = (color: number) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0 });

type P3 = [number, number, number];

function add(root: THREE.Group, geo: THREE.BufferGeometry, color: number, pos: P3, opts: { rot?: P3; scale?: P3 } = {}) {
  const m = new THREE.Mesh(geo, mat(color));
  m.position.set(...pos);
  if (opts.rot) m.rotation.set(...opts.rot);
  if (opts.scale) m.scale.set(...opts.scale);
  root.add(m);
}

const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const ball = (r: number) => new THREE.SphereGeometry(r, 14, 10);
const tube = (r: number, h: number, r2 = r) => new THREE.CylinderGeometry(r2, r, h, 12);

function ground(root: THREE.Group, y: number, color: number, r = 9) {
  add(root, new THREE.CircleGeometry(r, 40), color, [0, y, -2], { rot: [-Math.PI / 2, 0, 0] });
}

function tree(root: THREE.Group, x: number, y: number, z: number, s = 1) {
  add(root, tube(0.12 * s, 0.9 * s), 0xa1887f, [x, y + 0.45 * s, z]);
  add(root, ball(0.6 * s), 0xa5d6a7, [x, y + 1.25 * s, z]);
  add(root, ball(0.42 * s), 0xb9e0b4, [x + 0.35 * s, y + 1.0 * s, z + 0.15]);
}

function cloud(root: THREE.Group, x: number, y: number, z: number, s = 1) {
  add(root, ball(0.6 * s), 0xffffff, [x, y, z], { scale: [1.6, 0.7, 0.6] });
  add(root, ball(0.45 * s), 0xffffff, [x + 0.6 * s, y + 0.2 * s, z], { scale: [1.3, 0.8, 0.6] });
}

function sun(root: THREE.Group, x: number, y: number, z: number) {
  const m = new THREE.Mesh(ball(0.7), new THREE.MeshBasicMaterial({ color: 0xffe28a }));
  m.position.set(x, y, z);
  root.add(m);
}

function flower(root: THREE.Group, x: number, y: number, z: number, color: number) {
  add(root, tube(0.025, 0.25), 0x8bc34a, [x, y + 0.12, z]);
  add(root, ball(0.11), color, [x, y + 0.28, z]);
}

function railway(root: THREE.Group) {
  const y = -1.9;
  ground(root, y - 0.04, 0xcfe3b8);
  for (let x = -7; x <= 7; x += 0.7) add(root, box(0.25, 0.08, 1.5), 0xbcaaa4, [x, y + 0.02, -3.2]);
  for (const z of [-3.6, -2.8]) add(root, box(15, 0.1, 0.1), 0x90a4ae, [0, y + 0.1, z]);
  // lokomotif & gerbong
  const car = (x: number, color: number, h: number) => {
    add(root, box(2.3, h, 1.1), color, [x, y + 0.5 + h / 2, -3.2]);
    for (const dx of [-0.7, 0, 0.7]) add(root, box(0.45, 0.4, 0.04), 0xe1f5fe, [x + dx, y + 0.75 + h / 2, -2.63]);
    for (const dx of [-0.75, 0.75]) add(root, tube(0.28, 0.12), 0x616161, [x + dx, y + 0.38, -2.65], { rot: [Math.PI / 2, 0, 0] });
  };
  car(-2.4, 0xb3c7e6, 1.4);
  car(0.1, 0xb3c7e6, 1.4);
  car(2.6, 0xe6b8a8, 1.1);
  add(root, tube(0.16, 0.6, 0.22), 0x8d8d8d, [3.2, y + 1.9, -3.2]);
  tree(root, -4.2, y, -5.5, 1.5);
  tree(root, 4.4, y, -5.8, 1.7);
  cloud(root, -2.6, 3.0, -7);
  cloud(root, 2.8, 3.6, -7, 1.2);
}

function sky(root: THREE.Group) {
  for (const [x, r] of [[-4, 3.2], [1, 4], [5, 3]] as const) add(root, ball(r), 0xc5dfb0, [x, -5.6, -7], { scale: [1.4, 0.9, 0.5] });
  sun(root, 3.2, 2.6, -8);
  cloud(root, -3, 1.9, -6, 1.1);
  cloud(root, 2, 2.9, -7, 0.9);
  cloud(root, -0.6, -2.0, -6, 0.8);
  for (const [x, y, c] of [[-3.2, 3.0, 0xf6c8c8], [3.4, -1.0, 0xf7e3b0]] as const)
    add(root, new THREE.OctahedronGeometry(0.4), c, [x, y, -6], { scale: [0.8, 1.2, 0.1] });
}

function beach(root: THREE.Group, y: number) {
  ground(root, y - 0.03, 0xf3e3bd);
  add(root, new THREE.PlaneGeometry(40, 12), 0xa9d8ea, [0, y - 0.01, -11], { rot: [-Math.PI / 2, 0, 0] });
  sun(root, 3.4, 2.7, -10);
  cloud(root, -3.2, 2.9, -9);
  add(root, tube(0.05, 3), 0xd7ccc8, [-2.6, y + 1.5, -2]);
  add(root, new THREE.ConeGeometry(1.5, 0.7, 10), 0xf6b8b0, [-2.6, y + 3.0, -2]);
  add(root, ball(0.4), 0xf9e2a0, [2.3, y + 0.4, -1.2]);
  add(root, ball(0.41), 0xf6b8b0, [2.3, y + 0.4, -1.2], { scale: [0.4, 1, 1] });
}

function park(root: THREE.Group, y: number) {
  ground(root, y - 0.03, 0xcfe3b8);
  tree(root, -3.4, y, -3.5, 1.5);
  tree(root, 3.3, y, -4.2, 1.8);
  sun(root, 0.6, 3.1, -9);
  cloud(root, -2.2, 2.8, -8);
  add(root, box(0.8, 0.5, 0.5), 0xd7b899, [2.2, y + 0.25, -0.8]);
  for (const [x, z, c] of [[-2, 0.4, 0xf6c8c8], [-1.6, -0.9, 0xfff1b8], [2.7, 0.5, 0xf6c8c8]] as const) flower(root, x, y, z, c);
}

function garden(root: THREE.Group) {
  ground(root, -0.02, 0xd8e8c4, 10);
  tree(root, -1.4, 0, -3.6, 1.1);
  tree(root, 4.4, 0, 1.0, 1.1);
  tree(root, -1.6, 0, 0.8, 0.9);
  add(root, new THREE.CircleGeometry(0.5, 24), 0xa9d8ea, [3.7, 0.02, -0.75], { rot: [-Math.PI / 2, 0, 0] });
  const colors = [0xf6c8c8, 0xfff1b8, 0xe3cff0];
  ([[0.6, -2.6], [0.9, -3.4], [1.4, -3.9], [0.5, -3.7], [3.0, -0.4], [2.5, -0.5], [3.9, -3.9], [1.0, 0.7], [2.2, 0.9]] as const).forEach(([x, z], i) =>
    flower(root, x, 0, z, colors[i % 3]!),
  );
}

function bedroom(root: THREE.Group) {
  add(root, new THREE.CircleGeometry(0.55, 28), 0xf6d5d0, [2.2, 0.01, -2.2], { rot: [-Math.PI / 2, 0, 0] });
  add(root, box(1.1, 0.35, 1.7), 0xd7b899, [-2.4, 0.18, -2.3]);
  add(root, box(1.0, 0.15, 1.2), 0xc7d7ef, [-2.4, 0.42, -2.05]);
  add(root, box(0.8, 0.16, 0.32), 0xffffff, [-2.4, 0.42, -2.9]);
  add(root, tube(0.2, 0.35, 0.26), 0xd9a98c, [2.8, 0.18, -0.6]);
  add(root, ball(0.35), 0xa5d6a7, [2.8, 0.55, -0.6]);
  add(root, ball(0.17), 0xf9e2a0, [2.1, 0.17, -2.1]);
}

function school(root: THREE.Group) {
  ground(root, -0.02, 0xcfe3b8, 10);
  add(root, box(6, 1.4, 0.8), 0xf0e0c8, [0, 0.7, -4.4]);
  add(root, box(6.4, 0.2, 1.2), 0xd9a98c, [0, 1.5, -4.4]);
  for (const x of [-2.2, -1.1, 1.1, 2.2]) add(root, box(0.6, 0.5, 0.05), 0xc5e3f2, [x, 0.8, -3.98]);
  add(root, box(0.7, 1.0, 0.05), 0xa1887f, [0, 0.5, -3.98]);
  add(root, tube(0.04, 2.2), 0xb0bec5, [2.7, 1.1, -2.8]);
  add(root, box(0.6, 0.18, 0.03), 0xf2a3a3, [2.4, 2.1, -2.8]);
  add(root, box(0.6, 0.18, 0.03), 0xffffff, [2.4, 1.92, -2.8]);
  tree(root, -3.2, 0, -2.6, 0.8);
}

function workshop(root: THREE.Group) {
  add(root, new THREE.PlaneGeometry(14, 10), 0xd2b48c, [1, 0.8, -0.2]);
  for (let y = -4; y <= 5; y += 1.3) add(root, box(14, 0.03, 0.01), 0xbf9f75, [1, y, -0.19]);
  // palu & serutan kayu
  add(root, box(0.16, 1.2, 0.1), 0xa1887f, [-1.6, 0.6, 0]);
  add(root, box(0.7, 0.26, 0.2), 0x90a4ae, [-1.6, 1.25, 0]);
  for (const [x, y] of [[3.6, -0.3], [3.75, 0.1], [-1.2, -0.5], [0.2, 2.75]] as const) add(root, new THREE.TorusGeometry(0.12, 0.04, 6, 14), 0xf0dcb4, [x, y, 0.02]);
}

const DECOR: Record<DecorId, (root: THREE.Group, floorY: number) => void> = { railway, sky, beach, park, garden, bedroom, school, workshop };

/** Warna langit (latar CSS) tiap suasana. */
export const SKY: Record<DecorId, string> = {
  railway: '#bfe0f2',
  sky: '#bfe0f2',
  beach: '#bfe6f2',
  park: '#cbe8f5',
  garden: '#d8e8c4',
  bedroom: '#efe9df',
  school: '#cfe3b8',
  workshop: '#d2b48c',
};

export function buildDecor(id: DecorId, floorY: number): THREE.Group {
  const root = new THREE.Group();
  DECOR[id](root, floorY);
  return root;
}
