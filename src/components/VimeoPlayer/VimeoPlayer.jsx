import { useEffect, useRef, useState } from 'react';
import cornerIcon from '../../assets/icons/corner-left.svg';
import useInView from '../../hooks/useInView.js';
import usePageVisible from '../../hooks/usePageVisible.js';
import usePrefersReducedMotion from '../../hooks/usePrefersReducedMotion.js';
import './VimeoPlayer.css';

const VIMEO_ORIGIN = 'https://player.vimeo.com';

function embedUrl(id, params) {
  return `${VIMEO_ORIGIN}/video/${encodeURIComponent(id)}?${new URLSearchParams(params)}`;
}

/**
 * Prévia silenciosa: toca em loop os primeiros `seconds` e os últimos
 * `seconds` do vídeo (ex.: 0–5s → (fim−5s)–fim → 0…), sem som e sem controles.
 * Controlada pela API de postMessage do player do Vimeo (sem dependências).
 * Pausa fora da viewport e com a aba oculta.
 */
function usePreviewLoop(iframeRef, { enabled, active, seconds }) {
  const [playing, setPlaying] = useState(false);
  const readyRef = useRef(false);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!enabled || !iframe) return undefined;
    let lastSeek = 0;

    const post = (method, value) => {
      const msg = value === undefined ? { method } : { method, value };
      iframe.contentWindow?.postMessage(JSON.stringify(msg), VIMEO_ORIGIN);
    };

    const seek = (to) => {
      lastSeek = performance.now();
      post('setCurrentTime', to);
    };

    // assina os eventos (idempotente: chamado no "ready" e no load do iframe)
    const init = () => {
      readyRef.current = true;
      post('addEventListener', 'timeupdate');
      post('addEventListener', 'play');
      post('setVolume', 0);
      post(active.current ? 'play' : 'pause');
    };

    const onMessage = (event) => {
      if (event.origin !== VIMEO_ORIGIN || event.source !== iframe.contentWindow) return;
      let data = event.data;
      if (typeof data === 'string') {
        try {
          data = JSON.parse(data);
        } catch {
          return;
        }
      }

      if (data?.event === 'ready') {
        init();
      } else if (data?.event === 'play') {
        setPlaying(true);
      } else if (data?.event === 'playProgress' || data?.event === 'timeupdate') {
        // o player entrega a assinatura "timeupdate" como evento "playProgress"
        const { seconds: t, duration } = data.data ?? {};
        if (!duration || performance.now() - lastSeek < 700) return;
        // vídeo curto demais para dois trechos: deixa o loop nativo
        if (duration <= seconds * 2 + 1) return;
        const tailStart = duration - seconds;
        if (t >= seconds && t < tailStart - 0.25) seek(tailStart); // fim do 1º trecho → último trecho
        else if (t >= duration - 0.35) seek(0); // fim do vídeo → recomeça
      }
    };

    window.addEventListener('message', onMessage);
    iframe.addEventListener('load', init);
    return () => {
      window.removeEventListener('message', onMessage);
      iframe.removeEventListener('load', init);
      readyRef.current = false;
    };
  }, [iframeRef, enabled, seconds, active]);

  // play/pause conforme visibilidade (depois que o player avisou "ready")
  const isActive = active.current;
  useEffect(() => {
    const iframe = iframeRef.current;
    if (!enabled || !iframe || !readyRef.current) return;
    iframe.contentWindow?.postMessage(JSON.stringify({ method: isActive ? 'play' : 'pause' }), VIMEO_ORIGIN);
  });

  return playing;
}

/**
 * Player do Vimeo. O container (ex.: DeviceFrame) define o tamanho; o player preenche 100%.
 *  - sem `vimeoId`: estado vazio limpo (cantoneiras + título);
 *  - padrão: capa (`poster`) com botão play; o iframe só carrega no clique;
 *  - `preview`: prévia silenciosa em autoplay (loop dos 5s iniciais + 5s finais)
 *    que começa ao entrar na tela; tocar/clicar abre o vídeo completo com som.
 *    Com prefers-reduced-motion volta ao modo capa + play.
 */
export default function VimeoPlayer({ vimeoId, title, poster, preview = false, previewSeconds = 5, className = '' }) {
  const [full, setFull] = useState(false);
  const reduced = usePrefersReducedMotion();
  const pageVisible = usePageVisible();
  const [viewRef, inView] = useInView({ once: false, rootMargin: '0px', threshold: 0.2 });
  const [nearRef, near] = useInView({ rootMargin: '300px 0px' });
  const iframeRef = useRef(null);
  const activeRef = useRef(false);

  const isPreview = preview && !reduced && !full && Boolean(vimeoId);
  activeRef.current = inView && pageVisible;
  const previewPlaying = usePreviewLoop(iframeRef, { enabled: isPreview && near, active: activeRef, seconds: previewSeconds });

  if (!vimeoId) {
    return (
      <div className={`vimeo vimeo--empty ${className}`.trim()} role="img" aria-label={`${title} — vídeo em breve`}>
        {['tl', 'tr', 'bl', 'br'].map((pos) => (
          <img key={pos} src={cornerIcon} alt="" aria-hidden="true" className={`vimeo__corner vimeo__corner--${pos}`} />
        ))}
        <span className="vimeo__label" aria-hidden="true">
          {title}
        </span>
      </div>
    );
  }

  if (full) {
    return (
      <div className={`vimeo ${className}`.trim()}>
        <iframe
          className="vimeo__frame"
          src={embedUrl(vimeoId, { autoplay: 1, dnt: 1, title: 0, byline: 0, portrait: 0, playsinline: 1 })}
          title={title}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  const setRefs = (node) => {
    viewRef.current = node;
    nearRef.current = node;
  };

  return (
    <div ref={setRefs} className={`vimeo${isPreview ? ' vimeo--preview' : ''}${previewPlaying ? ' is-playing' : ''} ${className}`.trim()}>
      {isPreview && near && (
        <iframe
          ref={iframeRef}
          className="vimeo__frame vimeo__frame--preview"
          src={embedUrl(vimeoId, {
            api: 1,
            background: 1, // sem controles, sem som, autoplay + loop
            autoplay: 1,
            muted: 1,
            loop: 1,
            autopause: 0,
            dnt: 1,
            playsinline: 1,
          })}
          title={`${title} — prévia`}
          allow="autoplay; fullscreen; picture-in-picture"
          tabIndex={-1}
          aria-hidden="true"
        />
      )}
      <button type="button" className="vimeo__cover" onClick={() => setFull(true)} aria-label={`Assistir: ${title}`}>
        {poster ? <img className="vimeo__poster media" src={poster} alt="" loading="lazy" /> : null}
        <span className="vimeo__play" aria-hidden="true" />
        {isPreview && (
          <span className="vimeo__hud" aria-hidden="true">
            <span className="vimeo__tag">Prévia</span>
            <span className="vimeo__cta">Assistir com som</span>
          </span>
        )}
      </button>
    </div>
  );
}
