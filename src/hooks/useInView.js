import useReveal from './useReveal.js';

/**
 * Alias histórico de useReveal no modo 'enter' (mesma assinatura:
 * { rootMargin, threshold, once, afterLoad } → [ref, inView, extraDelay]).
 * Mantido para os componentes que já o usam (Reveal, SplitText, About…).
 */
export default function useInView(options = {}) {
  return useReveal({ ...options, mode: 'enter' });
}
