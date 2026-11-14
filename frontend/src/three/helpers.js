import * as THREE from 'three';

// Sama dengan token di styles/tokens.css. Oranye hanya untuk rusuk.
export const COLORS = {
  edge: 0xe8740c,
  unit: 0x7fa7e0,
  unitDark: 0x5b88cc,
  body: 0xc9d3df,
  water: 0x4fb3c9,
  paper: 0xb9a6f5,
  ink: '#1C2430',
};

/** Label teks sebagai sprite (selalu menghadap kamera). */
export function labelSprite(text, { color = COLORS.ink, background = 'rgba(255,255,255,0.92)', scale = 0.6 } = {}) {
  const pad = 16;
  const fontSize = 44;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  ctx.font = `700 ${fontSize}px system-ui, sans-serif`;
  const w = Math.ceil(ctx.measureText(text).width) + pad * 2;
  const h = fontSize + pad * 2;
  canvas.width = w;
  canvas.height = h;
  ctx.font = `700 ${fontSize}px system-ui, sans-serif`;
  ctx.fillStyle = background;
  ctx.beginPath();
  ctx.roundRect?.(0, 0, w, h, 14);
  if (!ctx.roundRect) ctx.rect(0, 0, w, h);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, pad, h / 2 + 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, depthTest: false, transparent: true }));
  sprite.scale.set((w / h) * scale, scale, 1);
  sprite.renderOrder = 10;
  return sprite;
}

/** 12 rusuk kubus berukuran `size` sebagai silinder tipis agar bisa disorot satu per satu. */
export function edgeTubes(size, { radius = 0.035, color = COLORS.edge, baseColor = 0x5b6675 } = {}) {
  const h = size / 2;
  const corners = [
    [-h, -h, -h], [h, -h, -h], [h, -h, h], [-h, -h, h],
    [-h, h, -h], [h, h, -h], [h, h, h], [-h, h, h],
  ].map((c) => new THREE.Vector3(...c));
  const pairs = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
  const group = new THREE.Group();
  const geometry = new THREE.CylinderGeometry(radius, radius, size, 10);
  const tubes = pairs.map(([a, b]) => {
    const mat = new THREE.MeshStandardMaterial({ color: baseColor });
    const mesh = new THREE.Mesh(geometry, mat);
    const start = corners[a];
    const end = corners[b];
    mesh.position.copy(start).add(end).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(start).normalize());
    group.add(mesh);
    return mesh;
  });
  const setLit = (index, lit) => tubes[index].material.color.set(lit ? color : baseColor);
  return { group, tubes, corners, setLit };
}

/** Garis tepi oranye sebuah kotak (rusuk). */
export function boxEdges(w, h, d, color = COLORS.edge) {
  const geo = new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d));
  return new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color }));
}

export function solidBox(w, h, d, color, { opacity = 1 } = {}) {
  return new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color, transparent: opacity < 1, opacity, roughness: 0.6 }),
  );
}

/** Kumpulan kubus satuan memakai InstancedMesh (maks. 1.000). */
export function unitCubes(maxCount, { size = 1, gap = 0.04, color = COLORS.unit } = {}) {
  const s = size * (1 - gap);
  const mesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(s, s, s),
    new THREE.MeshStandardMaterial({ color, roughness: 0.55 }),
    maxCount,
  );
  mesh.count = 0;
  return mesh;
}
