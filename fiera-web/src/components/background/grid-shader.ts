/**
 * Shaders de la malla de fondo.
 *
 * La cuadrícula se dibuja por píxel sobre un plano a pantalla completa.
 * Cada punto se desplaza con tres capas de movimiento:
 *   1. Flujo ambiental: senos de baja frecuencia, muy lentos.
 *   2. Ondas: anillos que nacen en el cursor (o el toque) y se disipan.
 *   3. Scroll: una curvatura con resorte según la velocidad, más un leve
 *      acercamiento a medida que se avanza en la página.
 * Las líneas se antialiasan con derivadas, así que el grosor es constante
 * aunque la superficie se deforme.
 */

export const MAX_RIPPLES = 10;

export const vertexShader = /* glsl */ `
attribute vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

export const fragmentShader = /* glsl */ `
#extension GL_OES_standard_derivatives : enable
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

#define MAX_RIPPLES ${MAX_RIPPLES}

uniform vec2 uResolution;
uniform float uDpr;
uniform float uTime;
uniform float uCell;
uniform float uScroll;
uniform float uBend;
uniform float uZoom;
uniform vec2 uPointer;
uniform float uPointerAmt;
uniform float uIntensity;
uniform float uAmbient;
uniform vec4 uRipples[MAX_RIPPLES];
uniform vec3 uBase;
uniform vec3 uLine;

void main() {
  vec2 size = uResolution / uDpr;
  vec2 p = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y) / uDpr;
  vec2 uv = p / size;
  float t = uTime;

  // 1. Flujo ambiental
  vec2 flow = vec2(
    sin(p.y * 0.0042 + t * 0.42 + sin(p.x * 0.0016 + t * 0.19)),
    sin(p.x * 0.0037 - t * 0.33 + sin(p.y * 0.0021 - t * 0.16))
  );
  vec2 disp = flow * uAmbient;
  float crest = (flow.x + flow.y) * 0.25;

  // 2. Ondas
  float wave = 0.0;
  for (int i = 0; i < MAX_RIPPLES; i++) {
    vec4 r = uRipples[i];
    float age = t - r.z;
    if (r.w > 0.0 && age > 0.0 && age < 3.4) {
      vec2 d = p - r.xy;
      float dist = length(d);
      float x = dist - age * 290.0;
      float env = exp(-x * x / 8200.0) * exp(-age * 1.3) * r.w;
      float w = sin(x * 0.052) * env;
      disp += d / max(dist, 1.0) * w * 15.0;
      wave += w;
    }
  }

  // Lente suave alrededor del cursor
  vec2 dp = p - uPointer;
  float lens = exp(-dot(dp, dp) / 72000.0) * uPointerAmt;
  disp += dp * lens * 0.075;

  // 3. Scroll: la superficie se curva y vuelve con un pequeño rebote
  float across = uv.x * 2.0 - 1.0;
  disp.y += uBend * (1.0 - across * across) * 42.0;

  vec2 center = size * vec2(0.62, 0.42);
  vec2 q = (p + disp - center) / uZoom + center;
  q.y += uScroll;

  // Líneas antialiasadas
  vec2 g = q / uCell;
  vec2 fw = max(fwidth(g), vec2(0.0001));
  vec2 a = abs(fract(g - 0.5) - 0.5) / fw;
  float hw = 0.5 * uDpr;
  float lx = 1.0 - smoothstep(hw - 0.5, hw + 0.6, a.x);
  float ly = 1.0 - smoothstep(hw - 0.5, hw + 0.6, a.y);
  float line = max(lx, ly);
  float node = lx * ly;

  // Composición: más presencia arriba a la derecha, nunca desaparece
  float focus = 1.0 - clamp(length((uv - vec2(0.84, 0.16)) * vec2(0.85, 1.15)), 0.0, 1.0);
  float mask = 0.38 + 0.62 * smoothstep(0.0, 1.0, focus);

  float alpha = line * (0.1 + 0.11 * mask) * (0.8 + 0.4 * crest);
  alpha += line * (abs(wave) * 0.42 + lens * 0.14);
  alpha += node * 0.06 * mask;
  alpha *= uIntensity;

  // Profundidad: viñeta muy suave del fondo
  float vig = smoothstep(1.3, 0.15, length((uv - vec2(0.6, 0.4)) * vec2(1.0, 1.25)));
  vec3 base = uBase * (0.8 + 0.2 * vig);

  gl_FragColor = vec4(mix(base, uLine, clamp(alpha, 0.0, 0.55)), 1.0);
}
`;
