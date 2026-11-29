import ViewfinderButton from '../ViewfinderButton/ViewfinderButton.jsx';
import SplitText from '../SplitText/SplitText.jsx';
import Reveal from '../Reveal/Reveal.jsx';
import FrameCorners from '../FrameCorners/FrameCorners.jsx';
import useScrollParallax from '../../hooks/useScrollParallax.js';
import { hero, manifesto, links } from '../../data/content.js';
import './Hero.css';

/*
 * Sequência de carregamento (ágil, termina antes de ~1s):
 *   0ms    header desce (Header.css, 350ms)
 *   120ms  retrato escala até 100% (450ms)
 *   250ms  título sobe palavra por palavra (400ms, stagger 50ms)
 *   380ms  parágrafo em bloco de palavras (stagger 8ms)
 *   560ms  botão Contato
 */

/**
 * Foto do manifesto (estilos em Hero.css):
 *  - entrada: obturador (painel na cor do fundo que se recolhe) + a foto
 *    assenta de um zoom; depois o visor (cantoneiras + ● REC) acende;
 *  - contínuo: pan/zoom lento dentro do quadro (pausa fora da tela);
 *  - scroll: quadro e legenda em camadas de profundidade (`depth` px);
 *  - legenda entra palavra por palavra.
 */
function ManifestoFigure({ side, data, width, height, afterLoad, depth }) {
  const mediaRef = useScrollParallax({ amplitude: depth });
  const captionRef = useScrollParallax({ amplitude: Math.round(depth / 3) });

  return (
    <Reveal as="figure" className={`manifesto__figure manifesto__figure--${side}`} afterLoad={afterLoad}>
      <span ref={mediaRef} className="manifesto__media m-frame">
        <img
          className="media manifesto__img"
          src={data.src}
          alt={data.alt}
          width={width}
          height={height}
          loading="lazy"
        />
        <span className="manifesto__hud" aria-hidden="true">
          <FrameCorners />
          <span className="manifesto__rec">REC</span>
        </span>
      </span>
      <figcaption ref={captionRef}>
        <SplitText as="span" className="manifesto__caption" text={data.caption} delay={350} stagger={22} />
      </figcaption>
    </Reveal>
  );
}

export default function Hero() {
  // progresso do scroll em --scroll-p: cada palavra do título anda numa velocidade
  const titleParallaxRef = useScrollParallax({ cssVar: '--scroll-p' });

  return (
    <section className="hero" aria-labelledby="hero-title">
      {/* palco: no mobile ocupa a primeira tela inteira (abaixo do header) */}
      <div className="hero__stage">
        <img
          className="hero__portrait media"
          src={hero.portrait.src}
          alt={hero.portrait.alt}
          width="176"
          height="176"
        />

        <div className="hero__intro">
          {/* rootMargin 0: o texto fica colado no fim da primeira tela e precisa entrar já no load */}
          <SplitText as="h1" id="hero-title" className="hero__title" lines={hero.titleLines} delay={250} stagger={50} rootMargin="0px" />
          <div className="hero__aside">
            <SplitText as="p" className="hero__text" text={hero.text} delay={380} stagger={8} rootMargin="0px" />
            <Reveal className="hero__cta m-text" delay={560} rootMargin="0px">
              <ViewfinderButton href={links.contact}>{hero.cta}</ViewfinderButton>
            </Reveal>
          </div>
        </div>
      </div>

      <div className="manifesto">
        {/* parallax por palavra (Hero.css); o stab de entrada fica no SplitText */}
        <div ref={titleParallaxRef} className="manifesto__title-wrap">
          <SplitText
            as="h2"
            className="manifesto__title"
            text={manifesto.title}
            variant="stab"
            stagger={90}
            emphasis={manifesto.emphasis}
            afterLoad={900}
          />
        </div>

        <div className="manifesto__grid">
          <ManifestoFigure side="left" data={manifesto.left} width="166" height="87" afterLoad={1050} depth={14} />
          <ManifestoFigure side="right" data={manifesto.right} width="129" height="174" afterLoad={1150} depth={30} />
        </div>
      </div>
    </section>
  );
}
