/**
 * Cortina de entrada: las tres barras del isotipo entran y la pantalla se
 * levanta. Dura ~1,3 s, solo en la primera visita de la sesión y nunca con
 * movimiento reducido (lo decide el script inline de layout.tsx con la
 * clase `intro`). No bloquea clics: tiene pointer-events: none.
 */
export default function IntroWipe() {
  return (
    <div className="intro-wipe" aria-hidden="true">
      <svg viewBox="0 0 90.69 100.97" xmlns="http://www.w3.org/2000/svg">
        <path d="M0 0H90.69L74.61 19.21H0V0Z" fill="#ffc20e" />
        <path d="M64.33 37.53 49.37 57.41H0V37.53H64.33Z" fill="#ffc20e" />
        <path d="M25.41 75.28 9.77 100.97H.84V75.28H25.41Z" fill="#ffc20e" />
      </svg>
    </div>
  );
}
