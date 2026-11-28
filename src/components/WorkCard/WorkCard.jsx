import Reveal from '../Reveal/Reveal.jsx';
import VideoPreview from '../VideoPreview/VideoPreview.jsx';
import useReveal from '../../hooks/useReveal.js';
import useScrollParallax from '../../hooks/useScrollParallax.js';
import { Link, projectPath } from '../../router.jsx';
import './WorkCard.css';

/**
 * Card de projeto com a assinatura SODRÉ:
 *  - capa com preview silencioso de 5s (`project.previewVideo`, cai para a
 *    foto se não existir) e micro-zoom (scale 1.03) no hover/foco;
 *  - cantoneiras de viewfinder nos 4 cantos que se fecham sobre o quadro —
 *    no hover/teclado ou, no mobile, quando o card cruza o centro da tela
 *    (data-in-focus="true");
 *  - destaque widescreen ('cinema'): parallax contido + micro-drift;
 *  - ficha: número do frame, título, timecode, categoria · local · ano.
 * `shape` define a proporção: 'wide' | 'cinema' | 'portrait' | 'tall' | 'sheet'.
 */
export default function WorkCard({ project, index, shape = 'sheet', delay = 0, className = '' }) {
  const { slug, title, category, location, year, duration, coverImage, previewVideo } = project;
  const frameNumber = String(index + 1).padStart(2, '0');
  const featured = shape === 'cinema';
  const [focusRef, inFocus] = useReveal({ mode: 'focus' });
  const mediaRef = useScrollParallax({ bleed: 1.06, disabled: !featured });

  return (
    <Reveal
      as="li"
      className={`work-card work-card--${shape} ${className}`.trim()}
      delay={delay}
      data-in-focus={inFocus ? 'true' : undefined}
    >
      <Link to={projectPath(slug)} className="work-card__link" aria-label={`${title} — ${category}, ${location}, ${year}`}>
        <span ref={focusRef} className="work-card__frame m-frame m-sharpen">
          <VideoPreview
            ref={mediaRef}
            className={featured ? 'm-parallax-media m-drift' : ''}
            previewSrc={previewVideo}
            fallbackImage={coverImage}
          />
          <span className="work-card__corner work-card__corner--tl" aria-hidden="true" />
          <span className="work-card__corner work-card__corner--tr" aria-hidden="true" />
          <span className="work-card__corner work-card__corner--bl" aria-hidden="true" />
          <span className="work-card__corner work-card__corner--br" aria-hidden="true" />
        </span>

        <span className="work-card__meta m-text" style={{ '--step': '80ms' }} aria-hidden="true">
          <span className="work-card__head">
            <span className="work-card__index">{frameNumber}</span>
            <span className="work-card__title">{title}</span>
            {duration && <span className="work-card__time">{duration}</span>}
          </span>
          <span className="work-card__sub">
            {[category, location, year].filter(Boolean).join(' · ')}
          </span>
        </span>
      </Link>
    </Reveal>
  );
}
