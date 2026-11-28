import { forwardRef, useCallback, useEffect, useRef, useState } from 'react';
import usePageVisible from '../../hooks/usePageVisible.js';
import usePrefersReducedMotion from '../../hooks/usePrefersReducedMotion.js';
import './VideoPreview.css';

/** Usuário pediu economia de dados (Chrome/Android). */
function prefersSaveData() {
  return typeof navigator !== 'undefined' && Boolean(navigator.connection?.saveData);
}

/**
 * Preview silencioso em loop (padrão: os 5 primeiros segundos do clipe).
 *
 * - A imagem estática (`fallbackImage` ou `poster`) é sempre renderizada e fica
 *   por baixo; o vídeo só aparece (fade) quando realmente começa a tocar. Se o
 *   arquivo não existir ou falhar, a imagem continua — nada quebra.
 * - O `src` só é atribuído quando o quadro chega perto da viewport (economia de
 *   banda). `.play()` ao entrar na viewport e `.pause()` imediato ao sair ou
 *   quando a aba fica oculta.
 * - Sem vídeo com prefers-reduced-motion ou Save-Data: fica só a imagem.
 *
 * O ref encaminhado aponta para o wrapper (usado pelo parallax / micro-drift).
 */
const VideoPreview = forwardRef(function VideoPreview(
  {
    previewSrc,
    fallbackImage,
    poster,
    alt = '',
    duration = 5,
    width,
    height,
    className = '',
    imgClassName = '',
    loading = 'lazy',
    ...rest
  },
  forwardedRef
) {
  const wrapperRef = useRef(null);
  const videoRef = useRef(null);
  const reduced = usePrefersReducedMotion();
  const pageVisible = usePageVisible();
  const [near, setNear] = useState(false);
  const [inView, setInView] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  const image = typeof fallbackImage === 'string' ? { src: fallbackImage } : fallbackImage ?? { src: poster };
  const imageAlt = image.alt ?? alt;
  const useVideo = Boolean(previewSrc) && !failed && !reduced && !prefersSaveData();

  const setRefs = useCallback(
    (node) => {
      wrapperRef.current = node;
      if (typeof forwardedRef === 'function') forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    },
    [forwardedRef]
  );

  // dois observadores: "perto" (carrega o src uma vez) e "visível" (play/pause)
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || !useVideo || typeof IntersectionObserver === 'undefined') return undefined;

    const nearObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          nearObserver.disconnect();
        }
      },
      { rootMargin: '200px 0px' }
    );
    const viewObserver = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.25,
    });

    nearObserver.observe(el);
    viewObserver.observe(el);
    return () => {
      nearObserver.disconnect();
      viewObserver.disconnect();
    };
  }, [useVideo]);

  // play só com o quadro visível e a aba ativa; pausa imediata no resto
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !near) return;
    video.muted = true; // o atributo `muted` do React não basta para a política de autoplay
    if (inView && pageVisible) {
      const promise = video.play();
      promise?.catch?.(() => {}); // autoplay bloqueado: fica a imagem
    } else {
      video.pause();
    }
  }, [near, inView, pageVisible]);

  // recorta o loop nos primeiros `duration` segundos
  const handleTimeUpdate = (event) => {
    const video = event.currentTarget;
    if (duration && video.currentTime >= duration) video.currentTime = 0;
  };

  return (
    <span ref={setRefs} className={`video-preview${ready ? ' is-ready' : ''} ${className}`.trim()} {...rest}>
      <img
        className={`video-preview__fallback media ${imgClassName}`.trim()}
        src={image.src}
        alt={imageAlt}
        width={width}
        height={height}
        loading={loading}
      />
      {useVideo && (
        <video
          ref={videoRef}
          className="video-preview__video media"
          src={near ? previewSrc : undefined}
          poster={image.src}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          tabIndex={-1}
          onPlaying={() => setReady(true)}
          onTimeUpdate={handleTimeUpdate}
          onError={() => setFailed(true)}
        />
      )}
    </span>
  );
});

export default VideoPreview;
