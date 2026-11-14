import { useEffect, useRef, useState } from 'react';
import ConversionLadder from './ConversionLadder.jsx';
import CubeFallback from './CubeFallback.jsx';

let webglChecked = null;
function webglAvailable() {
  if (webglChecked === null) {
    try {
      const c = document.createElement('canvas');
      webglChecked = !!(c.getContext('webgl2') || c.getContext('webgl'));
    } catch {
      webglChecked = false;
    }
  }
  return webglChecked;
}

/**
 * Area visual di atas teks (P-04 spatial contiguity). Three.js dimuat lazy.
 * scene: nama adegan · props: parameter · label: deskripsi untuk pembaca layar.
 */
export default function SceneView({ scene, props = {}, label = 'Ilustrasi kubus 3D', compact = false }) {
  const canvasRef = useRef(null);
  const ctrlRef = useRef(null);
  const propsRef = useRef(props);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const propsKey = JSON.stringify(props);
  propsRef.current = props;

  const is3D = scene && scene !== 'conversion_ladder';
  const useFallback = is3D && (failed || !webglAvailable());

  useEffect(() => {
    if (!is3D || useFallback) return undefined;
    let cancelled = false;
    setReady(false);
    import('../three/index.js')
      .then(({ mountScene }) => {
        if (cancelled || !canvasRef.current) return;
        try {
          ctrlRef.current = mountScene(scene, canvasRef.current, propsRef.current);
          setReady(true);
        } catch (e) {
          console.warn('3D gagal dimuat', e);
          setFailed(true);
        }
      })
      .catch(() => setFailed(true));
    return () => {
      cancelled = true;
      ctrlRef.current?.dispose();
      ctrlRef.current = null;
    };
  }, [scene, is3D, useFallback]);

  useEffect(() => {
    ctrlRef.current?.update(propsRef.current);
  }, [propsKey]);

  if (!scene) return null;
  if (scene === 'conversion_ladder') return <ConversionLadder {...props} />;
  if (useFallback) return <CubeFallback label={label} props={props} />;

  return (
    <figure className={`scene ${compact ? 'scene-compact' : ''}`} aria-label={label}>
      <canvas ref={canvasRef} className="scene-canvas" role="img" aria-label={label} />
      {!ready && <div className="scene-loading muted small">Menyiapkan gambar 3D…</div>}
      <div className="scene-controls">
        <button type="button" className="icon-btn" aria-label="Putar ke kiri" onClick={() => ctrlRef.current?.rotateBy(-Math.PI / 4)}>
          ⟲
        </button>
        <span className="muted small">Geser untuk memutar</span>
        <button type="button" className="icon-btn" aria-label="Putar ke kanan" onClick={() => ctrlRef.current?.rotateBy(Math.PI / 4)}>
          ⟳
        </button>
      </div>
    </figure>
  );
}
