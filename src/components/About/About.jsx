import { useEffect, useRef, useState } from 'react';
import SplitText from '../SplitText/SplitText.jsx';
import Reveal from '../Reveal/Reveal.jsx';
import useInView from '../../hooks/useInView.js';
import usePageVisible from '../../hooks/usePageVisible.js';
import usePrefersReducedMotion from '../../hooks/usePrefersReducedMotion.js';
import useScrollParallax from '../../hooks/useScrollParallax.js';
import { about } from '../../data/content.js';
import './About.css';

const INTERVAL = 4000;
const SLOTS = 3;

/**
 * Tira de 3 miniaturas em loop contínuo. As posições percorrem o acervo de
 * fotos (`photos`, 3 ou mais — ver about.thumbs em data/content.js), sempre
 * deslocadas entre si para que as três mostrem fotos diferentes.
 * Troca por crossfade sobreposto: a próxima foto entra por cima (fade-in +
 * avanço de lente 0.98 → 1.02) enquanto a anterior permanece opaca por baixo
 * e só então sai — o fundo #17171C nunca aparece, sem corte seco.
 * Pausa fora da viewport, com a aba oculta e com prefers-reduced-motion.
 */
function ThumbCarousel({ photos }) {
  const [ref, inView] = useInView({ once: false, rootMargin: '0px' });
  const reduced = usePrefersReducedMotion();
  const pageVisible = usePageVisible();
  const [tick, setTick] = useState(0);
  const n = photos.length;
  const slots = Math.min(SLOTS, n);

  useEffect(() => {
    if (!inView || reduced || !pageVisible || n <= 1) return undefined;
    const id = setInterval(() => setTick((t) => t + 1), INTERVAL);
    return () => clearInterval(id);
  }, [inView, reduced, pageVisible, n]);

  return (
    <ul ref={ref} className="about__thumbs">
      {Array.from({ length: slots }, (_, slot) => {
        const active = (slot + tick) % n;
        const leaving = (slot + tick - 1 + n) % n;

        return (
          <li
            key={slot}
            className="about__thumb m-frame"
            style={{ '--step': `${slot * 70}ms`, '--swap-delay': `${slot * 140}ms` }}
          >
            {photos.map((photo, pi) => {
              const state = pi === active ? ' is-active' : tick > 0 && pi === leaving ? ' is-leaving' : '';
              return (
                <img
                  key={photo.src}
                  className={`about__thumb-img media${state}`}
                  src={photo.src}
                  alt={pi === active ? photo.alt : ''}
                  aria-hidden={pi === active ? undefined : 'true'}
                  width="85"
                  height="67"
                  loading="lazy"
                />
              );
            })}
          </li>
        );
      })}
    </ul>
  );
}

const SHOT_MS = 950;

/**
 * Montagem antes do retrato: as fotos de `intro` tocam em sequência no mesmo
 * quadro (push-in / pan, crossfade curto entre elas) e a montagem termina no
 * retrato com a câmera, que assenta e segue com parallax + micro-drift.
 * Começa quando o quadro está visível e as fotos carregaram; toca uma vez.
 * Com prefers-reduced-motion mostra direto o retrato.
 */
function PortraitSequence({ intro, portrait }) {
  const [ref, inView] = useInView({ rootMargin: '0px 0px -30% 0px' });
  const reduced = usePrefersReducedMotion();
  const portraitRef = useScrollParallax({ bleed: 1.06 });
  const introRefs = useRef([]);
  const total = intro.length;
  const [step, setStep] = useState(reduced ? total : 0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!inView || reduced || total === 0) return undefined;
    let cancelled = false;
    const timers = [];

    // só dispara com as fotos decodificadas — nada de quadro vazio no meio do corte
    const imgs = introRefs.current.filter(Boolean);
    Promise.all(imgs.map((img) => img.decode?.().catch(() => {}))).then(() => {
      if (cancelled) return;
      setPlaying(true);
      for (let i = 1; i <= total; i += 1) {
        timers.push(setTimeout(() => setStep(i), i * SHOT_MS));
      }
    });

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [inView, reduced, total]);

  const done = reduced || step >= total;

  return (
    <Reveal
      className={`about__portrait m-frame${playing ? ' is-playing' : ''}${done ? ' is-done' : ''}`}
    >
      <div ref={ref} className="about__seq">
        {intro.map((shot, i) => (
          <img
            key={shot.src}
            ref={(node) => {
              introRefs.current[i] = node;
            }}
            className={`about__seq-frame about__seq-frame--intro about__seq-frame--${i + 1} media${
              i <= step ? ' is-shown' : ''
            }`}
            style={{ objectPosition: shot.position }}
            src={shot.src}
            alt=""
            aria-hidden="true"
            width="334"
            height="418"
            loading="lazy"
          />
        ))}
        <img
          ref={portraitRef}
          className={`about__seq-frame about__seq-frame--final media m-parallax-media m-drift${done ? ' is-shown' : ''}`}
          src={portrait.src}
          alt={portrait.alt}
          width="334"
          height="418"
          loading="lazy"
        />
        {total > 0 && (
          <span className="about__seq-count" aria-hidden="true">
            <span key={step}>{String(Math.min(step, total) + 1).padStart(2, '0')}</span>
            {` / ${String(total + 1).padStart(2, '0')}`}
          </span>
        )}
      </div>
    </Reveal>
  );
}

export default function About() {
  const [bodyRef, bodyInView] = useInView();

  return (
    <section className="about" aria-labelledby="about-title">
      <div className="about__head">
        <PortraitSequence intro={about.intro ?? []} portrait={about.portrait} />
        <SplitText as="h2" id="about-title" className="about__title" text={about.title} stagger={60} />
      </div>

      {/* .rail: a linha guia vertical começa aqui e continua em <Categories /> */}
      <div ref={bodyRef} className={`about__body rail${bodyInView ? ' rail--in in-view' : ''}`}>
        <p className="about__text m-text">{about.text}</p>
        <ThumbCarousel photos={about.thumbs} />
      </div>
    </section>
  );
}
