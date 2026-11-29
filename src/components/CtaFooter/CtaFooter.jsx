import { useLayoutEffect, useRef, useState } from 'react';
import ViewfinderButton from '../ViewfinderButton/ViewfinderButton.jsx';
import SplitText from '../SplitText/SplitText.jsx';
import Reveal from '../Reveal/Reveal.jsx';
import useScrollParallax from '../../hooks/useScrollParallax.js';
import { Link } from '../../router.jsx';
import { brand, cta, links, socials } from '../../data/content.js';
import './CtaFooter.css';

/**
 * Chamada final: título em caixa alta, subtítulo, botão Contato e retrato.
 * `variant="project"` aplica os espaçamentos da página dedicada (Figma 552:261).
 */
export function Cta({ content = cta, variant }) {
  // manifesto final: título com parallax contido; retrato com parallax + micro-drift
  const titleRef = useScrollParallax({ amplitude: 14 });
  const portraitRef = useScrollParallax({ bleed: 1.06 });

  return (
    <section id="contato" className={`cta${variant ? ` cta--${variant}` : ''}`} aria-labelledby="cta-title">
      <div className="cta__copy">
        <div ref={titleRef}>
          <SplitText as="h2" id="cta-title" className="cta__title" text={content.title} stagger={35} />
        </div>
        <Reveal as="p" className="cta__subtitle m-text" delay={150}>
          {content.subtitle}
        </Reveal>
      </div>
      <div className="cta__row">
        <Reveal className="cta__button m-text" delay={200}>
          <ViewfinderButton href={links.contactCta}>{content.button}</ViewfinderButton>
        </Reveal>
        <Reveal className="cta__portrait m-frame m-sharpen">
          <img
            ref={portraitRef}
            className="media m-parallax-media m-drift"
            src={content.portrait.src}
            alt={content.portrait.alt}
            width="170"
            height="206"
            loading="lazy"
          />
        </Reveal>
      </div>
    </section>
  );
}

/** Linha divisória + SODRÉ (link para a home) + ícones sociais. */
/**
 * Decide o layout do rodapé pela largura real disponível:
 *  - cabe ("SODRÉ" + espaço mínimo + ícones): uma linha só;
 *  - não cabe: empilha — "SODRÉ" ganha a fonte que cobre a linha inteira e os
 *    ícones se distribuem pela linha de baixo.
 * A medida não depende do estado atual (usa a proporção largura/fonte do
 * nome), então não oscila entre os dois modos. Sem JS, o flex-wrap do CSS
 * já quebra a linha sem sobrepor.
 */
function useFooterFit() {
  const rowRef = useRef(null);
  const [fit, setFit] = useState({ stacked: false, fontSize: 0 });

  useLayoutEffect(() => {
    const row = rowRef.current;
    if (!row) return undefined;

    const measure = () => {
      const home = row.querySelector('.footer__home');
      const mark = row.querySelector('.footer__wordmark');
      const text = mark?.querySelector('[aria-hidden]');
      const socials = row.querySelector('.footer__socials');
      if (!home || !mark || !text || !socials) return;

      // largura do nome por px de fonte (constante para a fonte carregada)
      const ratio = text.getBoundingClientRect().width / parseFloat(getComputedStyle(mark).fontSize);
      if (!ratio) return;
      const baseFont = parseFloat(getComputedStyle(home).fontSize); // = --fs-wordmark

      const icons = [...socials.children];
      const iconGap = parseFloat(getComputedStyle(socials).columnGap) || 0;
      const socialsWidth =
        icons.reduce((sum, li) => sum + li.getBoundingClientRect().width, 0) + iconGap * (icons.length - 1);

      const minGap = parseFloat(getComputedStyle(row).columnGap) || 0;
      const available = row.clientWidth;
      const stacked = ratio * baseFont + minGap + socialsWidth > available;
      const fontSize = stacked ? Math.floor((available / ratio) * 100) / 100 : 0;

      setFit((cur) => (cur.stacked === stacked && cur.fontSize === fontSize ? cur : { stacked, fontSize }));
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(row);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, []);

  return [rowRef, fit];
}

export function Footer({ className = '' }) {
  const [rowRef, fit] = useFooterFit();

  return (
    // rootMargin 0: o rodapé fica no fim da página e não pode subir além da borda da viewport
    <Reveal as="footer" className={`footer ${className}`.trim()} rootMargin="0px">
      <div
        ref={rowRef}
        className={`footer__row${fit.stacked ? ' is-stacked' : ''}`}
        style={fit.stacked ? { '--fit-fs': `${fit.fontSize}px` } : undefined}
      >
        <Link to="/" className="footer__home" aria-label={`${brand} — página inicial`}>
          <SplitText as="span" className="footer__wordmark" text={brand} delay={100} rootMargin="0px" />
        </Link>
        <ul className="footer__socials">
          {socials.map((s, i) => (
            <li key={s.label} className="m-text" style={{ '--step': `${200 + i * 60}ms` }}>
              <a href={s.href} target="_blank" rel="noreferrer" aria-label={s.label} className="footer__social">
                <img src={s.icon} alt="" width="30" height="30" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </Reveal>
  );
}

/** Composição da home: CTA seguido do rodapé. */
export default function CtaFooter() {
  return (
    <>
      <Cta />
      <Footer />
    </>
  );
}
