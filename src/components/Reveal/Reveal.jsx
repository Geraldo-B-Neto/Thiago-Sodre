import useInView from '../../hooks/useInView.js';

/**
 * Gatilho de entrada no scroll. Renderiza o próprio elemento (via `as`) e
 * adiciona `.in-view` quando ele chega à viewport. A animação em si vem das
 * classes de família em styles/motion.css, aplicadas nele ou nos filhos:
 *   .m-text  · Família Texto Editorial (sobe + opacidade)
 *   .m-frame · Família Imagem / Frame (sobe 28px + opacidade)
 *   .m-sharpen · ganho de nitidez/escala na <img> filha (galerias, retrato CTA)
 *   .m-line-x / .m-line-y · Família Estrutura / Linhas (scaleX / scaleY)
 * `delay` (ms) alimenta --delay; `afterLoad` adia a entrada se o elemento já
 * estiver visível durante a abertura do Hero (ver useInView).
 */
export default function Reveal({
  as: Tag = 'div',
  className = '',
  delay,
  afterLoad = 0,
  rootMargin,
  style,
  children,
  ...rest
}) {
  const [ref, inView, extraDelay] = useInView({ afterLoad, ...(rootMargin ? { rootMargin } : {}) });
  const total = (delay ?? 0) + extraDelay;
  const mergedStyle = delay != null || extraDelay ? { ...style, '--delay': `${total}ms` } : style;

  return (
    <Tag ref={ref} className={`${className}${inView ? ' in-view' : ''}`} style={mergedStyle} {...rest}>
      {children}
    </Tag>
  );
}
