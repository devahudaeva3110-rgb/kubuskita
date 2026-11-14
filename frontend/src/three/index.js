// Titik masuk yang dimuat dengan import() dinamis — Three.js tidak ada di bundle awal.
import { createStage } from './createStage.js';
import { buildScene } from './scenes.js';

export function mountScene(name, canvas, props) {
  const stage = createStage(canvas);
  const scene = buildScene(name, stage, props);
  return {
    update: (next) => scene.update(next || {}),
    rotateBy: (angle) => stage.rotateBy(angle),
    dispose: () => stage.dispose(),
  };
}
