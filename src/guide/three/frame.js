// The one camera. A "cell" is the square the guide is placed by (Guide.jsx): 3 world units across, with the ground at
// 0.875 of its height, the same convention as the old sprite sheets (sprites.json "feet"). setViewOffset then lets the
// canvas be any window onto the same picture: bigger for a jump or a letter, without the guide moving a pixel.
import { PerspectiveCamera } from "three";

export const VIEW = 3, GROUND = 0.875, FOV = 14;
const CY = VIEW * (GROUND - 0.5);

export function cellCamera() {
  const d = VIEW / 2 / Math.tan((FOV * Math.PI) / 360);
  const cam = new PerspectiveCamera(FOV, 1, 0.5, d + 30);
  cam.position.set(0, CY + d * 0.07, d);
  cam.lookAt(0, CY, 0);
  cam.updateMatrixWorld();
  return cam;
}
