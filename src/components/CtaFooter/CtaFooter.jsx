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
export function Footer({ className = '' }) {
  return (
    // rootMargin 0: o rodapé fica no fim da página e não pode subir além da borda da viewport
    <Reveal as="footer" className={`footer ${className}`.trim()} rootMargin="0px">
      <div className="footer__row">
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
