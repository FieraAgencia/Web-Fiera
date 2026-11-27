'use client';

/**
 * Fondo de malla con ondulaciones (WebGL).
 *
 * Modos:
 *  - full:   escritorio con buen rendimiento. 60 fps, ondas al mover el cursor.
 *  - lite:   táctil o equipos modestos. 30 fps, resolución menor, ondas al tocar.
 *  - static: movimiento reducido o rendimiento insuficiente.
 *            Se dibuja un único cuadro.
 * Si WebGL no está disponible queda visible la cuadrícula CSS de respaldo.
 *
 * Las secciones pueden ajustar la intensidad con `data-grid-intensity="0.6"`.
 * Si un elemento con `data-grid-cover` tapa toda la pantalla, se deja de dibujar.
 */
import { useEffect, useRef } from 'react';
import { MAX_RIPPLES, fragmentShader, vertexShader } from './grid-shader';
import { isStill, subscribeMotion } from '@/lib/motion-store';
import styles from './AnimatedGrid.module.css';

type Mode = 'full' | 'lite';

const BASE = [21 / 255, 21 / 255, 21 / 255];
const LINE = [1, 194 / 255, 14 / 255];

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn('[malla] Error de shader:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function detectMode(): Mode {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const fewCores = (nav.hardwareConcurrency ?? 8) <= 4;
  const lowMemory = typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4;
  const saveData = nav.connection?.saveData === true;
  return coarse || fewCores || lowMemory || saveData ? 'lite' : 'full';
}

export default function AnimatedGrid() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
      preserveDrawingBuffer: false,
    });
    if (!gl || !gl.getExtension('OES_standard_derivatives')) return;

    const vs = compile(gl, gl.VERTEX_SHADER, vertexShader);
    const fs = compile(gl, gl.FRAGMENT_SHADER, fragmentShader);
    if (!vs || !fs) return;
    const program = gl.createProgram()!;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPosition = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(aPosition);
    gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);

    const u = (name: string) => gl.getUniformLocation(program, name);
    const uni = {
      resolution: u('uResolution'),
      dpr: u('uDpr'),
      time: u('uTime'),
      cell: u('uCell'),
      scroll: u('uScroll'),
      bend: u('uBend'),
      zoom: u('uZoom'),
      pointer: u('uPointer'),
      pointerAmt: u('uPointerAmt'),
      intensity: u('uIntensity'),
      ambient: u('uAmbient'),
      ripples: u('uRipples'),
      base: u('uBase'),
      line: u('uLine'),
    };
    gl.uniform3fv(uni.base, BASE);
    gl.uniform3fv(uni.line, LINE);

    let mode: Mode = detectMode();
    let dprCap = mode === 'full' ? 1.5 : 1.25;
    let frameInterval = mode === 'full' ? 0 : 1000 / 30;

    // Estado de la simulación
    let width = 0;
    let height = 0;
    let dpr = 1;
    let time = 0;
    let last = 0;
    let lastDraw = 0;
    let raf = 0;
    let running = false;
    let covered = false;
    let disposed = false;

    const ripples = new Float32Array(MAX_RIPPLES * 4);
    let rippleIndex = 0;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, amt: 0, tAmt: 0, lastX: -999, lastY: -999, lastSpawn: 0, lastMove: 0 };
    const scroll = { y: window.scrollY, prevY: window.scrollY, smooth: window.scrollY, bend: 0, bendVel: 0, zoom: 1, intensity: 1, tIntensity: 1 };

    const cellSize = () => (width < 640 ? 62 : width < 1100 ? 74 : 86);

    function resize() {
      const rect = root!.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, dprCap);
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      gl!.viewport(0, 0, canvas!.width, canvas!.height);
      if (!pointer.tx) {
        pointer.x = pointer.tx = width * 0.72;
        pointer.y = pointer.ty = height * 0.32;
      }
      draw();
    }

    function spawnRipple(x: number, y: number, amp: number) {
      const i = rippleIndex * 4;
      ripples[i] = x;
      ripples[i + 1] = y;
      ripples[i + 2] = time;
      ripples[i + 3] = amp;
      rippleIndex = (rippleIndex + 1) % MAX_RIPPLES;
      if (!running && !isStill()) start();
    }

    function sampleSections() {
      const mid = height * 0.5;
      let target = 1;
      let cover = false;
      document.querySelectorAll<HTMLElement>('[data-grid-intensity], [data-grid-cover]').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (el.hasAttribute('data-grid-cover') && r.top <= 0 && r.bottom >= window.innerHeight) cover = true;
        if (el.dataset.gridIntensity && r.top <= mid && r.bottom >= mid) target = Number(el.dataset.gridIntensity);
      });
      scroll.tIntensity = target;
      covered = cover;
    }

    function draw() {
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docH > 0 ? Math.min(1, Math.max(0, scroll.smooth / docH)) : 0;
      gl!.uniform2f(uni.resolution, canvas!.width, canvas!.height);
      gl!.uniform1f(uni.dpr, dpr);
      gl!.uniform1f(uni.time, time);
      gl!.uniform1f(uni.cell, cellSize());
      gl!.uniform1f(uni.scroll, isStill() ? 0 : scroll.smooth * 0.32);
      gl!.uniform1f(uni.bend, scroll.bend);
      gl!.uniform1f(uni.zoom, isStill() ? 1 : 1 + progress * 0.12);
      gl!.uniform2f(uni.pointer, pointer.x, pointer.y);
      gl!.uniform1f(uni.pointerAmt, pointer.amt);
      gl!.uniform1f(uni.intensity, scroll.intensity);
      gl!.uniform1f(uni.ambient, mode === 'full' ? 7 : 5);
      gl!.uniform4fv(uni.ripples, ripples);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    }

    // Calidad adaptativa: si el equipo no llega, se baja la exigencia.
    let perfSamples = 0;
    let perfTotal = 0;
    let warmup = 60;
    function adapt(dt: number) {
      if (warmup > 0) {
        warmup--;
        return;
      }
      perfSamples++;
      perfTotal += dt;
      if (perfSamples < 90) return;
      const avg = perfTotal / perfSamples;
      perfSamples = 0;
      perfTotal = 0;
      const budget = frameInterval || 1000 / 60;
      if (avg > budget * 1.45) {
        if (dprCap > 1) {
          dprCap = 1;
          resize();
        } else if (frameInterval === 0) {
          frameInterval = 1000 / 30;
          mode = 'lite';
        } else {
          // Último recurso: un único cuadro estático.
          stop();
          disposed = true;
          draw();
        }
        warmup = 30;
      }
    }

    function frame(now: number) {
      raf = 0;
      if (!running) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min(now - last, 64);
      if (frameInterval && now - lastDraw < frameInterval - 1) return;
      last = now;
      lastDraw = now;
      if (covered || document.hidden) return;

      time += dt / 1000;
      const k = Math.min(1, dt / 16.67);

      // Cursor suavizado
      pointer.x += (pointer.tx - pointer.x) * 0.08 * k;
      pointer.y += (pointer.ty - pointer.y) * 0.08 * k;
      if (now - pointer.lastMove > 1800) pointer.tAmt = Math.min(pointer.tAmt, 0.35);
      pointer.amt += (pointer.tAmt - pointer.amt) * 0.05 * k;

      // Scroll: velocidad con resorte para la curvatura
      const vel = (scroll.y - scroll.prevY) / Math.max(dt, 1);
      scroll.prevY = scroll.y;
      const target = Math.max(-1, Math.min(1, vel * 0.42));
      scroll.bendVel += (target - scroll.bend) * 0.06 * k;
      scroll.bendVel *= Math.pow(0.84, k);
      scroll.bend += scroll.bendVel * k;
      scroll.smooth += (scroll.y - scroll.smooth) * 0.12 * k;
      scroll.intensity += (scroll.tIntensity - scroll.intensity) * 0.05 * k;

      draw();
      adapt(dt);
    }

    function start() {
      if (running || disposed || isStill()) return;
      running = true;
      last = lastDraw = performance.now();
      raf = requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }

    function applyMotion() {
      if (isStill()) {
        stop();
        scroll.bend = scroll.bendVel = 0;
        pointer.amt = 0;
        ripples.fill(0);
        if (time === 0) time = 8;
        draw();
      } else {
        start();
      }
    }

    // Eventos
    const onPointerMove = (e: PointerEvent) => {
      if (isStill() || e.pointerType === 'touch') return;
      const now = performance.now();
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      pointer.tAmt = 1;
      pointer.lastMove = now;
      const dx = e.clientX - pointer.lastX;
      const dy = e.clientY - pointer.lastY;
      const dist = Math.hypot(dx, dy);
      if (mode === 'full' && dist > 110 && now - pointer.lastSpawn > 120) {
        const speed = dist / Math.max(now - pointer.lastSpawn, 16);
        spawnRipple(e.clientX, e.clientY, Math.min(0.75, Math.max(0.22, speed * 0.32)));
        pointer.lastX = e.clientX;
        pointer.lastY = e.clientY;
        pointer.lastSpawn = now;
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (isStill()) return;
      spawnRipple(e.clientX, e.clientY, e.pointerType === 'touch' ? 0.8 : 1);
    };
    const onPointerLeave = () => {
      pointer.tAmt = 0;
    };
    let scrollQueued = false;
    const onScroll = () => {
      scroll.y = window.scrollY;
      if (scrollQueued) return;
      scrollQueued = true;
      requestAnimationFrame(() => {
        scrollQueued = false;
        sampleSections();
      });
    };
    const onVisibility = () => {
      if (document.hidden) stop();
      else applyMotion();
    };
    const onContextLost = (e: Event) => {
      e.preventDefault();
      stop();
      disposed = true;
      root.dataset.state = 'fallback';
    };

    const ro = new ResizeObserver(resize);
    ro.observe(root);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    canvas.addEventListener('webglcontextlost', onContextLost);
    const unsubscribe = subscribeMotion(applyMotion);

    resize();
    sampleSections();
    scroll.intensity = scroll.tIntensity;
    if (isStill()) time = 8;
    applyMotion();
    root.dataset.state = 'ready';

    return () => {
      disposed = true;
      stop();
      ro.disconnect();
      unsubscribe();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buffer);
    };
  }, []);

  return (
    <div ref={rootRef} className={styles.root} aria-hidden="true" data-state="fallback">
      <div className={styles.fallback} />
      <canvas ref={canvasRef} className={styles.canvas} />
    </div>
  );
}
