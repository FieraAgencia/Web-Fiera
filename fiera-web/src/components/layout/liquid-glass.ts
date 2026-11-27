/**
 * Mapa de desplazamiento para el efecto "Liquid Glass" del header.
 *
 * Se dibuja en un canvas del tamaño exacto de la cápsula. En el centro el
 * mapa es neutro (128, 128: no mueve nada); en una banda junto al borde,
 * cada píxel apunta hacia adentro y con más fuerza cuanto más cerca del
 * canto. `feDisplacementMap` usa ese mapa para tomar el fondo de un poco más
 * adentro, y así lo que pasa por detrás se curva en el borde como a través
 * de un vidrio grueso. R = desplazamiento horizontal, G = vertical.
 */
export function drawDisplacementMap(
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
  radius: number,
  band: number,
): string {
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  const image = ctx.createImageData(width, height);
  const data = image.data;
  const hx = width / 2;
  const hy = height / 2;
  const r = Math.min(radius, hx, hy);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const px = x + 0.5 - hx;
      const py = y + 0.5 - hy;
      // Distancia con signo a un rectángulo redondeado (negativa adentro).
      const qx = Math.abs(px) - (hx - r);
      const qy = Math.abs(py) - (hy - r);
      const ox = Math.max(qx, 0);
      const oy = Math.max(qy, 0);
      const outside = Math.hypot(ox, oy);
      const edge = -(outside + Math.min(Math.max(qx, qy), 0) - r);

      let dx = 0;
      let dy = 0;
      if (edge < band) {
        // Normal hacia afuera: radial en las puntas redondeadas, recta en los lados.
        let nx: number;
        let ny: number;
        if (qx > 0 && qy > 0 && outside > 0) {
          nx = ox / outside;
          ny = oy / outside;
        } else if (qx > qy) {
          nx = 1;
          ny = 0;
        } else {
          nx = 0;
          ny = 1;
        }
        const t = 1 - Math.max(0, edge) / band;
        const f = t * t;
        dx = -nx * Math.sign(px) * f;
        dy = -ny * Math.sign(py) * f;
      }

      const i = (y * width + x) * 4;
      data[i] = 128 + dx * 127;
      data[i + 1] = 128 + dy * 127;
      data[i + 2] = 128;
      data[i + 3] = 255;
    }
  }

  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL('image/png');
}

/** La refracción solo se ve en motores Chromium (backdrop-filter con url()). */
export function supportsRefraction(): boolean {
  const nav = navigator as Navigator & { userAgentData?: { brands?: { brand: string }[] } };
  const chromium = nav.userAgentData?.brands?.some((b) => b.brand === 'Chromium') ?? false;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduced = window.matchMedia('(prefers-reduced-transparency: reduce)').matches;
  return chromium && fine && !reduced;
}
