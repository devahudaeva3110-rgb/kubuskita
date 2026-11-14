// Enam adegan 3D (docs/visualisasi-3d.md §1). Setiap adegan: build(stage, props) → { update(props) }.
import * as THREE from 'three';
import { COLORS, boxEdges, edgeTubes, labelSprite, solidBox, unitCubes } from './helpers.js';
import { formatId } from '../lib/number.js';

const matrix = new THREE.Matrix4();

/* ------------------------------------------------ cube_explorer (M1, M3) */
function cubeExplorer(stage, initial) {
  const SIZE = 2;
  let state = {};

  function draw(props) {
    stage.clear();
    const { root } = stage;
    root.add(solidBox(SIZE, SIZE, SIZE, COLORS.body, { opacity: props.highlight === 'faces' ? 0.9 : 0.55 }));
    const edges = edgeTubes(SIZE);
    root.add(edges.group);
    const mode = props.highlight || 'all';

    if (mode === 'all') {
      edges.tubes.forEach((_, i) => edges.setLit(i, false));
      // sorot 12 rusuk satu per satu, lalu tetap menyala
      let lit = 0;
      stage.tween(1800, (p) => {
        const n = Math.round(p * 12);
        while (lit < n) edges.setLit(lit++, true);
      });
    } else if (mode === 'one') {
      edges.setLit(0, true);
      edges.setLit(8, true);
      edges.setLit(1, true);
      if (props.s !== undefined) {
        let text;
        if (props.hideValue || props.s === '?') text = 's = ?';
        else if (typeof props.s === 'number') text = `s = ${formatId(props.s)} ${props.unit || ''}`.trim();
        else text = 's';
        const label = labelSprite(text, { color: '#B85A06' });
        label.position.set(0, -SIZE / 2 - 0.35, SIZE / 2 + 0.1);
        root.add(label);
      }
    } else if (mode === 'faces') {
      const colors = [0x7fa7e0, 0x9bb8e6, 0x5b88cc, 0xa7c2ec, 0x6f98d6, 0x8eb0e3];
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(SIZE * 1.002, SIZE * 1.002, SIZE * 1.002),
        colors.map((c) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: 0.85 })),
      );
      root.add(box);
    } else if (mode === 'vertices') {
      const geo = new THREE.SphereGeometry(0.11, 16, 12);
      const mat = new THREE.MeshStandardMaterial({ color: 0x1f5fbf });
      for (const c of edges.corners) {
        const dot = new THREE.Mesh(geo, mat);
        dot.position.copy(c);
        root.add(dot);
      }
    }
    stage.frameSize(SIZE);
  }

  draw(initial);
  state = initial;
  return {
    update(props) {
      if (JSON.stringify(props) !== JSON.stringify(state)) {
        state = props;
        draw(props);
      }
    },
  };
}

/* ------------------------------------------------ unit_cube_stack (M2, M5, M6) */
function unitCubeStack(stage, initial) {
  let s = 0;
  let mesh = null;
  let outline = null;
  let shown = 0;

  function positions(n) {
    const off = (n - 1) / 2;
    const list = [];
    // urutan: baris (x) → lapisan (z) → tumpukan (y)
    for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) list.push([x - off, y - off, z - off]);
    return list;
  }

  function rebuild(newS) {
    stage.clear();
    s = Math.max(1, Math.min(10, Math.round(newS)));
    mesh = unitCubes(s ** 3);
    stage.root.add(mesh);
    outline = boxEdges(s, s, s);
    outline.visible = false;
    stage.root.add(outline);
    shown = 0;
    stage.frameSize(s);
  }

  function target(stageNo) {
    if (stageNo <= 1) return s;
    if (stageNo === 2) return s * s;
    return s ** 3;
  }

  function show(count) {
    const list = positions(s);
    const from = shown;
    const to = count;
    if (to < from) {
      mesh.count = to;
      shown = to;
      outline.visible = to === s ** 3;
      stage.requestRender();
      return;
    }
    stage.tween(Math.min(900, 120 + (to - from) * 12), (p) => {
      const n = Math.round(from + (to - from) * p);
      for (let i = shown; i < n; i++) {
        matrix.makeTranslation(...list[i]);
        mesh.setMatrixAt(i, matrix);
      }
      mesh.count = n;
      shown = n;
      mesh.instanceMatrix.needsUpdate = true;
      outline.visible = n === s ** 3;
    });
  }

  rebuild(initial.s ?? 3);
  show(target(initial.stage ?? 3));
  return {
    update(props) {
      if ((props.s ?? 3) !== s) rebuild(props.s ?? 3);
      show(target(props.stage ?? 3));
    },
  };
}

/* ------------------------------------------------ compare_s3 (M2, umpan balik MC-S3) */
function compareS3(stage, initial) {
  function draw({ s: rawS = 3 }) {
    stage.clear();
    const s = Math.max(2, Math.min(5, Math.round(rawS)));
    const gapX = s + 1.5;
    // kiri: s × 3 = tiga batang
    const left = unitCubes(3 * s, { color: COLORS.unitDark });
    let i = 0;
    for (let bar = 0; bar < 3; bar++) {
      for (let k = 0; k < s; k++) {
        matrix.makeTranslation(-gapX + k - (s - 1) / 2, -(s - 1) / 2, (bar - 1) * 1.6);
        left.setMatrixAt(i++, matrix);
      }
    }
    left.count = i;
    stage.root.add(left);
    // kanan: s × s × s
    const right = unitCubes(s ** 3);
    i = 0;
    const off = (s - 1) / 2;
    for (let y = 0; y < s; y++) for (let z = 0; z < s; z++) for (let x = 0; x < s; x++) {
      matrix.makeTranslation(gapX / 2 + x - off, y - off, z - off);
      right.setMatrixAt(i++, matrix);
    }
    right.count = i;
    stage.root.add(right);
    const edges = boxEdges(s, s, s);
    edges.position.set(gapX / 2, 0, 0);
    stage.root.add(edges);

    const l1 = labelSprite(`${s} × 3 = ${3 * s}`);
    l1.position.set(-gapX, -s / 2 - 0.9, 0);
    const l2 = labelSprite(`${s} × ${s} × ${s} = ${s ** 3}`);
    l2.position.set(gapX / 2, -s / 2 - 0.9, 0);
    stage.root.add(l1, l2);
    stage.frameSize(s * 1.7, new THREE.Vector3(-gapX / 4, 0, 0));
  }
  draw(initial);
  return { update: draw };
}

/* ------------------------------------------------ water_tank (M6) */
function waterTank(stage, initial) {
  const SIZE = 2.4;
  let water = null;
  let current = 0;

  function draw(props) {
    stage.clear();
    const glass = solidBox(SIZE, SIZE, SIZE, 0xdde7f2, { opacity: 0.25 });
    glass.material.depthWrite = false;
    stage.root.add(glass, boxEdges(SIZE, SIZE, SIZE));
    water = solidBox(SIZE * 0.98, 1, SIZE * 0.98, COLORS.water, { opacity: 0.75 });
    stage.root.add(water);
    const label = labelSprite(`rusuk ${formatId(props.s ?? 1)} ${props.unit || ''}`.trim(), { color: '#B85A06' });
    label.position.set(0, -SIZE / 2 - 0.4, SIZE / 2 + 0.1);
    stage.root.add(label);
    current = 0;
    setFill(props.fill ?? 1);
    stage.frameSize(SIZE * 1.1, new THREE.Vector3(0, -0.25, 0));
  }

  function setFill(fill) {
    const from = current;
    const to = Math.max(0.02, Math.min(1, fill));
    stage.tween(600, (p) => {
      const f = from + (to - from) * p;
      water.scale.y = SIZE * 0.98 * f;
      water.position.y = -SIZE / 2 + (SIZE * 0.98 * f) / 2;
      current = f;
    });
  }

  draw(initial);
  let last = initial;
  return {
    update(props) {
      if (props.s !== last.s || props.unit !== last.unit) draw(props);
      else setFill(props.fill ?? 1);
      last = props;
    },
  };
}

/* ------------------------------------------------ edge_scaling (M6) */
function edgeScaling(stage, initial) {
  function draw({ factor = 2 }) {
    stage.clear();
    const f = factor === 1 ? 1 : 2;
    const small = new THREE.Group();
    small.add(solidBox(0.96, 0.96, 0.96, COLORS.unitDark), boxEdges(1, 1, 1));
    small.position.set(-2.4, -0.5, 0);
    stage.root.add(small);
    const l1 = labelSprite('rusuk s');
    l1.position.set(-2.4, -1.4, 0);
    stage.root.add(l1);

    const big = unitCubes(8);
    stage.root.add(big);
    const spots = [];
    for (let y = 0; y < 2; y++) for (let z = 0; z < 2; z++) for (let x = 0; x < 2; x++) spots.push([x - 0.5, y - 0.5, z - 0.5]);
    big.count = f === 1 ? 1 : 8;
    const edges = boxEdges(2, 2, 2);
    edges.position.set(1.6, 0, 0);
    edges.visible = f === 2;
    stage.root.add(edges);
    stage.tween(900, (p) => {
      const k = f === 2 ? p : 0;
      spots.forEach(([x, y, z], i) => {
        matrix.makeTranslation(1.6 + x * k, y * k, z * k);
        big.setMatrixAt(i, matrix);
      });
      big.instanceMatrix.needsUpdate = true;
    });
    const l2 = labelSprite(f === 2 ? 'rusuk 2s → 8 kubus' : 'rusuk s');
    l2.position.set(1.6, -1.5, 0);
    stage.root.add(l2);
    stage.frameSize(2.6, new THREE.Vector3(0, 0, 0));
  }
  draw(initial);
  return { update: draw };
}

/* ------------------------------------------------ fill_or_wrap (T-19) */
function fillOrWrap(stage, initial) {
  function draw({ mode = 'both' }) {
    stage.clear();
    const S = 1.6;
    const showFill = mode !== 'wrap';
    const showWrap = mode !== 'fill';
    if (showFill) {
      const g = new THREE.Group();
      const glass = solidBox(S, S, S, 0xdde7f2, { opacity: 0.2 });
      glass.material.depthWrite = false;
      const water = solidBox(S * 0.96, S * 0.96, S * 0.96, COLORS.water, { opacity: 0.8 });
      g.add(glass, water, boxEdges(S, S, S));
      g.position.x = mode === 'both' ? -1.5 : 0;
      const label = labelSprite('Isi → Volume', { scale: 0.42 });
      label.position.set(g.position.x, -S / 2 - 0.75, S / 2);
      stage.root.add(g, label);
    }
    if (showWrap) {
      const g = new THREE.Group();
      const body = solidBox(S, S, S, COLORS.body, { opacity: 0.35 });
      const faces = new THREE.Mesh(
        new THREE.BoxGeometry(S * 1.04, S * 1.04, S * 1.04),
        new THREE.MeshStandardMaterial({ color: COLORS.paper, transparent: true, opacity: 0.85, side: THREE.DoubleSide }),
      );
      g.add(body, faces, boxEdges(S * 1.04, S * 1.04, S * 1.04));
      g.position.x = mode === 'both' ? 1.5 : 0;
      const label = labelSprite('Bungkus → Luas permukaan', { scale: 0.42 });
      label.position.set(g.position.x, -S / 2 - 0.75, S / 2);
      stage.root.add(g, label);
      faces.scale.setScalar(0.6);
      stage.tween(700, (p) => faces.scale.setScalar(0.6 + 0.4 * p));
    }
    stage.frameSize(mode === 'both' ? 2.9 : 2.3, new THREE.Vector3(0, -0.3, 0));
  }
  draw(initial);
  return { update: draw };
}

const SCENES = {
  cube_explorer: cubeExplorer,
  unit_cube_stack: unitCubeStack,
  compare_s3: compareS3,
  water_tank: waterTank,
  edge_scaling: edgeScaling,
  fill_or_wrap: fillOrWrap,
};

export function isThreeScene(name) {
  return name in SCENES;
}

export function buildScene(name, stage, props) {
  const builder = SCENES[name];
  if (!builder) throw new Error(`Adegan tidak dikenal: ${name}`);
  return builder(stage, props || {});
}
