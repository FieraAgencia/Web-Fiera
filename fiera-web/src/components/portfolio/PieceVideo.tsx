'use client';

/**
 * Video de una pieza del portfolio, con dos reglas de reproducción:
 *
 * 1. Suena uno solo a la vez: si se le da play a otro, el que estaba
 *    reproduciéndose se pausa.
 * 2. Al irse de la página, se pausa. Next no desmonta la página que se deja:
 *    la guarda oculta (con display: none) para volver rápido y en el mismo
 *    punto, y un video oculto sigue sonando. Al ocultarla, React ejecuta la
 *    limpieza de este efecto, que lo pausa sin perder por dónde iba.
 *    También se pausa si la pestaña del navegador deja de estar a la vista.
 */
import { useLayoutEffect, useRef } from 'react';

// El video que está sonando ahora, compartido por todos los de la página.
let playing: HTMLVideoElement | null = null;

type Props = { src: string; poster: string; width: number; height: number; label: string };

export default function PieceVideo({ src, poster, width, height, label }: Props) {
  const ref = useRef<HTMLVideoElement>(null);

  useLayoutEffect(() => {
    const video = ref.current;
    if (!video) return;
    const onPlay = () => {
      if (playing && playing !== video) playing.pause();
      playing = video;
    };
    const onPause = () => {
      if (playing === video) playing = null;
    };
    // Al cambiar de pestaña, minimizar o abrir un enlace en otra pestaña.
    // Si está en ventana flotante (picture-in-picture), sigue: se dejó a la vista a propósito.
    const onHidden = () => {
      if (document.hidden && document.pictureInPictureElement !== video) video.pause();
    };
    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    document.addEventListener('visibilitychange', onHidden);
    return () => {
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
      document.removeEventListener('visibilitychange', onHidden);
      video.pause();
      if (playing === video) playing = null;
    };
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      width={width}
      height={height}
      controls
      playsInline
      preload="none"
      aria-label={label}
    />
  );
}
