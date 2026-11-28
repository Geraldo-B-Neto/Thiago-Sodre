import { useEffect, useRef, useState } from 'react';

/** Faixa central da tela usada pelo modo "focus" (10% da altura no centro). */
export const FOCUS_BAND = '-45% 0px -45% 0px';
/** Onde o foco por scroll faz sentido: telas de toque ou layout mobile. */
const FOCUS_MEDIA = '(hover: none), (max-width: 1023px)';

/**
 * Observa um elemento com IntersectionObserver. Dois modos:
 *
 * mode: 'enter' (padrão) — gatilho de entrada.
 *   `once: true`  dispara uma única vez (animações de entrada).
 *   `once: false` acompanha entrada e saída (pausar loops fora da tela).
 *   `afterLoad` (ms desde o carregamento): se o elemento já estiver visível
 *     durante a abertura do Hero, `extraDelay` empurra a entrada para depois dela.
 *
 * mode: 'focus' — foco contínuo: `active` é true enquanto o elemento cruza a
 *   faixa central da tela. Só liga em telas de toque / layout mobile (no
 *   desktop o foco vem de :hover / :focus-visible). Usado pelas cantoneiras
 *   do ViewfinderButton e pelos cards da Galeria / Categorias.
 *
 * Retorna [ref, active, extraDelay].
 */
export default function useReveal({
  mode = 'enter',
  rootMargin = '0px 0px -8% 0px',
  threshold = 0,
  once = true,
  afterLoad = 0,
} = {}) {
  const ref = useRef(null);
  const [state, setState] = useState({ active: false, extraDelay: 0 });
  const isFocus = mode === 'focus';

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      if (!isFocus) setState({ active: true, extraDelay: 0 });
      return undefined;
    }

    let observer = null;
    const disconnect = () => {
      observer?.disconnect();
      observer = null;
    };

    const connect = () => {
      disconnect();
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            const extraDelay = !isFocus && afterLoad ? Math.max(0, afterLoad - performance.now()) : 0;
            setState({ active: true, extraDelay });
            if (!isFocus && once) disconnect();
          } else if (isFocus || !once) {
            setState({ active: false, extraDelay: 0 });
          }
        },
        { rootMargin: isFocus ? FOCUS_BAND : rootMargin, threshold }
      );
      observer.observe(el);
    };

    if (!isFocus) {
      connect();
      return disconnect;
    }

    // foco: liga/desliga conforme o tipo de tela (ex.: girar o tablet, redimensionar)
    const mql = window.matchMedia(FOCUS_MEDIA);
    const sync = () => {
      if (mql.matches) {
        connect();
      } else {
        disconnect();
        setState({ active: false, extraDelay: 0 });
      }
    };
    sync();
    mql.addEventListener('change', sync);
    return () => {
      mql.removeEventListener('change', sync);
      disconnect();
    };
  }, [isFocus, rootMargin, threshold, once, afterLoad]);

  return [ref, state.active, state.extraDelay];
}
