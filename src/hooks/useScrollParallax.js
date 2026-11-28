import { useEffect, useRef } from 'react';

/*
 * Parallax vertical contido, vinculado ao scroll.
 *
 * Um único listener de scroll + requestAnimationFrame atende todos os
 * elementos registrados. Cada quadro faz duas passadas — primeiro mede todos,
 * depois escreve todos — para não intercalar leitura e escrita de layout.
 *
 * O deslocamento usa a propriedade individual `translate` (GPU, não mexe no
 * layout) e por isso compõe com `transform` (entradas) e `scale` (micro-drift)
 * sem que um sobrescreva o outro.
 *
 * Modo `cssVar`: em vez de deslocar o elemento, escreve nele o progresso do
 * scroll (-1 … 1) numa variável CSS — o CSS decide quem se move e quanto
 * (ex.: palavras do manifesto em velocidades diferentes).
 *
 * Enquanto o elemento está perto da viewport ele recebe:
 *   will-change: translate  — só durante esse intervalo (removido ao sair)
 *   data-onscreen           — usado pelo CSS para rodar/pausar o micro-drift
 */
const items = new Map();
let frame = 0;
let observer = null;

function clamp(v, min, max) {
  return Math.min(max, Math.max(min, v));
}

function measureHeights() {
  items.forEach((item, el) => {
    item.height = el.offsetHeight;
  });
}

function update() {
  frame = 0;
  const vh = window.innerHeight;
  const writes = [];

  // 1) leitura
  items.forEach((item, el) => {
    if (!item.active) return;
    const rect = el.getBoundingClientRect();
    // centro "real", descontando o deslocamento já aplicado
    const center = rect.top + rect.height / 2 - item.y;
    const progress = clamp((center - vh / 2) / (vh / 2 + item.height / 2), -1, 1);
    // imagens: nunca deslocar mais do que a folga interna (scale de sangria)
    const max = item.bleed
      ? Math.min(item.amplitude, Math.max(0, ((item.bleed - 1) / 2) * item.height - 0.5))
      : item.amplitude;
    writes.push([el, item, -progress * max, progress]);
  });

  // 2) escrita
  writes.forEach(([el, item, y, progress]) => {
    if (item.cssVar) {
      el.style.setProperty(item.cssVar, progress.toFixed(3));
      return;
    }
    if (Math.abs(y - item.y) < 0.1) return;
    item.y = y;
    el.style.translate = `0 ${y.toFixed(2)}px`;
  });
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(update);
}

function onResize() {
  measureHeights();
  schedule();
}

function setActive(el, active) {
  const item = items.get(el);
  if (!item || item.active === active) return;
  item.active = active;
  if (!item.cssVar) el.style.willChange = active ? 'translate' : '';
  if (active) el.setAttribute('data-onscreen', '');
  else el.removeAttribute('data-onscreen');
  if (active) schedule();
}

function register(el, options) {
  if (items.size === 0) {
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => setActive(e.target, e.isIntersecting)),
      { rootMargin: '15% 0px 15% 0px' }
    );
  }
  items.set(el, { ...options, y: 0, height: el.offsetHeight, active: false });
  observer.observe(el);
}

function unregister(el) {
  observer?.unobserve(el);
  const { cssVar } = items.get(el) ?? {};
  if (cssVar) el.style.removeProperty(cssVar);
  el.style.translate = '';
  el.style.willChange = '';
  el.removeAttribute('data-onscreen');
  items.delete(el);
  if (items.size === 0) {
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', onResize);
    observer?.disconnect();
    observer = null;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  }
}

/**
 * @param {object}  options
 * @param {number}  options.amplitude  deslocamento máximo em px (±). Padrão 14;
 *                                     negativo inverte o sentido.
 * @param {string}  options.cssVar     escreve o progresso nesta variável CSS em
 *                                     vez de deslocar o elemento.
 * @param {number}  options.bleed      escala de sangria da imagem (ex.: 1.06). Se
 *                                     informada, o deslocamento é limitado à folga
 *                                     interna, para nunca expor as bordas.
 * @param {boolean} options.disabled   desliga o efeito.
 * @returns ref para o elemento deslocado.
 */
export default function useScrollParallax({ amplitude = 14, bleed = 0, cssVar = '', disabled = false } = {}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || disabled || typeof IntersectionObserver === 'undefined') return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    register(el, { amplitude, bleed, cssVar });
    return () => unregister(el);
  }, [amplitude, bleed, cssVar, disabled]);

  return ref;
}
