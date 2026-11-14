// Dasar setiap adegan 3D (docs/visualisasi-3d.md §2): render on-demand, tanpa zoom/pan, dispose wajib.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export function hasWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')));
  } catch {
    return false;
  }
}

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 200);
  const root = new THREE.Group();
  scene.add(root);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 1.4);
  sun.position.set(5, 8, 6);
  scene.add(sun);

  const controls = new OrbitControls(camera, canvas);
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.rotateSpeed = 0.6;
  controls.minPolarAngle = 0.2;
  controls.maxPolarAngle = Math.PI / 2;

  let frame = null;
  let disposed = false;
  const animators = new Set();

  function tick(time) {
    frame = null;
    let more = false;
    for (const fn of animators) {
      if (fn(time)) more = true;
      else animators.delete(fn);
    }
    renderer.render(scene, camera);
    if (more) requestRender();
  }

  function requestRender() {
    if (disposed || frame !== null) return;
    frame = requestAnimationFrame(tick);
  }

  /** fn(time) dipanggil tiap frame selama mengembalikan true. */
  function animate(fn) {
    animators.add(fn);
    requestRender();
  }

  /** Tween sederhana 0→1. */
  function tween(durationMs, onUpdate, onDone) {
    if (prefersReducedMotion()) {
      onUpdate(1);
      onDone?.();
      requestRender();
      return;
    }
    let start = null;
    animate((t) => {
      if (start === null) start = t;
      const p = Math.min(1, (t - start) / durationMs);
      onUpdate(1 - (1 - p) ** 3);
      if (p >= 1) onDone?.();
      return p < 1;
    });
  }

  /** Posisikan kamera isometrik agar objek berukuran `size` muat. */
  function frameSize(size, target = new THREE.Vector3(0, 0, 0)) {
    const dist = size * 2.6 + 1;
    const az = THREE.MathUtils.degToRad(35);
    const el = THREE.MathUtils.degToRad(25);
    camera.position.set(
      target.x + dist * Math.cos(el) * Math.sin(az),
      target.y + dist * Math.sin(el),
      target.z + dist * Math.cos(el) * Math.cos(az),
    );
    controls.target.copy(target);
    controls.update();
    requestRender();
  }

  /** Putar objek dengan tombol (alternatif gestur, aksesibilitas). */
  function rotateBy(angle) {
    const from = root.rotation.y;
    tween(300, (p) => {
      root.rotation.y = from + angle * p;
    });
  }

  function resize() {
    const w = canvas.clientWidth || 300;
    const h = canvas.clientHeight || 220;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    requestRender();
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  controls.addEventListener('change', requestRender);

  const onVisibility = () => {
    if (document.hidden && frame !== null) {
      cancelAnimationFrame(frame);
      frame = null;
    } else if (!document.hidden) requestRender();
  };
  document.addEventListener('visibilitychange', onVisibility);

  function clear() {
    animators.clear();
    disposeTree(root);
    root.clear();
    root.rotation.set(0, 0, 0);
  }

  function dispose() {
    disposed = true;
    if (frame !== null) cancelAnimationFrame(frame);
    document.removeEventListener('visibilitychange', onVisibility);
    ro.disconnect();
    controls.dispose();
    clear();
    renderer.dispose();
  }

  return { THREE, scene, root, camera, renderer, requestRender, animate, tween, frameSize, rotateBy, clear, dispose };
}

export function disposeTree(object) {
  object.traverse((child) => {
    child.geometry?.dispose?.();
    const mats = Array.isArray(child.material) ? child.material : child.material ? [child.material] : [];
    for (const m of mats) {
      m.map?.dispose?.();
      m.dispose?.();
    }
  });
}
