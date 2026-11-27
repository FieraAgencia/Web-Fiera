'use client';

/**
 * Estado global del movimiento: la preferencia del sistema
 * (prefers-reduced-motion), con aviso a los suscriptores si cambia.
 */
type MotionState = { reduced: boolean };

const listeners = new Set<() => void>();
let state: MotionState = { reduced: false };
let initialized = false;

function init() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  state = { reduced: mq.matches };
  mq.addEventListener('change', (e) => {
    state = { reduced: e.matches };
    listeners.forEach((l) => l());
  });
}

/** true cuando no corresponde animar de forma autónoma. */
export function isStill() {
  init();
  return state.reduced;
}

export function subscribeMotion(listener: (s: MotionState) => void) {
  init();
  const l = () => listener(state);
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}
