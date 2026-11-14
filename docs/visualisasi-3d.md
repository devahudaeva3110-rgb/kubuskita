# Visualisasi 3D (Three.js) — KubusKita

3D dipakai **hanya** bila membantu membayangkan ruang (T-02, T-11). Bukan hiasan.

## 1. Daftar adegan
| ID adegan | Modul | Tujuan belajar | Interaksi | Temuan |
|---|---|---|---|---|
| `cube_explorer` | M1, M3, latihan | Mengenal rusuk, sisi, titik sudut; melihat bahwa semua rusuk sama panjang | Putar 1 jari; ketuk "Sorot rusuk" → 12 rusuk menyala oranye satu per satu; label `s` menempel | T-02, T-09 |
| `unit_cube_stack` | M2 | Volume = banyak kubus satuan; `s × s × s` | Slider s (1–6). Tombol Lanjut: (1) 1 baris = s kubus, (2) 1 lapisan = s × s, (3) s lapisan = s × s × s. Penghitung tampil di samping | T-02, T-11 |
| `compare_s3` | M2, umpan balik MC-S3 | Membedakan `s × 3` dan `s³` | Kiri: 3 batang s kubus berjajar (s×3). Kanan: kubus penuh (s³). Angka di bawah masing-masing | T-02 |
| `edge_scaling` | M3 (pengayaan) | Rusuk ×2 → volume ×8 | Tombol "Rusuk ×2": kubus kecil diduplikasi menjadi 8 | T-15 |
| `water_tank` | M6 | Bak/akuarium kubus; terisi penuh atau sebagian | Slider tinggi air (pecahan 1/4, 1/2, 3/4, penuh); label rusuk & tinggi air | T-06, T-12 |
| `conversion_ladder` | M5 | Tangga satuan volume km³…mm³; tiap turun 1 anak tangga ×1000 | Ketuk anak tangga → panah dan "× 1.000" muncul; 1 dm³ = 1 liter disorot. Bisa 2D (SVG) — 3D hanya kubus 1 dm³ berisi 1.000 kubus 1 cm³ | T-10 |

## 2. Spesifikasi teknis
```js
// src/three/createStage.js — pola umum setiap adegan
export function createStage(canvas, { reducedMotion }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  // OrbitControls: enableZoom=false, enablePan=false, rotateSpeed=0.6
  // render on demand: panggil requestRender() hanya saat ada perubahan
  return { renderer, scene, camera, requestRender, dispose };
}
```
| Aturan | Nilai |
|---|---|
| Versi | `three@0.160.0` (dipin persis di package.json, tanpa `^`) |
| Pemuatan | `const { mountScene } = await import('./three/scenes/unitCubeStack.js')` |
| Material | `MeshStandardMaterial` warna dari token CSS; tepi via `EdgesGeometry` + `LineBasicMaterial` |
| Rusuk | warna `--edge` (#E8740C), tebal 2–3 px (garis) atau silinder tipis untuk sorotan |
| Kubus satuan | `InstancedMesh` + celah 4% agar tiap kubus terlihat terpisah |
| Cahaya | `HemisphereLight` + 1 `DirectionalLight`; tanpa bayangan (hemat GPU) |
| Teks label | elemen HTML di atas kanvas (CSS2D-like, diposisikan via proyeksi) — tajam & mudah dibaca |
| Render | on-demand; `setAnimationLoop(null)` saat tidak beranimasi; hentikan saat `visibilitychange` hidden |
| Dispose | wajib `geometry.dispose()`, `material.dispose()`, `renderer.dispose()` saat layar ditutup |
| Fallback | Jika `WebGLRenderingContext` tidak tersedia → `<img src="/fallback/{scene}.svg">` + teks yang sama |

## 3. Anggaran performa
- Maks. 1.000 instance kubus; maks. 1 kanvas aktif.
- Target ≥ 30 fps pada HP RAM 2 GB; ukuran chunk 3D ≤ 180 KB gzip.
- Uji di Chrome DevTools: *CPU throttling 4×* + *Fast 3G*.

## 4. Aksesibilitas 3D
- Setiap kanvas punya `aria-label` yang mendeskripsikan isi ("Kubus 3 × 3 × 3 tersusun dari 27 kubus satuan").
- Semua informasi penting di 3D juga ada sebagai teks di bawahnya.
- Tombol alternatif untuk memutar (← →) bagi yang kesulitan gestur.
