import SplitText from '../SplitText/SplitText.jsx';
import Reveal from '../Reveal/Reveal.jsx';
import VideoPreview from '../VideoPreview/VideoPreview.jsx';
import FrameCorners from '../FrameCorners/FrameCorners.jsx';
import useInView from '../../hooks/useInView.js';
import useReveal from '../../hooks/useReveal.js';
import useScrollParallax from '../../hooks/useScrollParallax.js';
import { Link, galleryPath } from '../../router.jsx';
import { categories, categoriesOutro } from '../../data/content.js';
import './Categories.css';

/**
 * Categoria: preview silencioso de 5s (cai para a foto se o clipe não existir),
 * parallax contido + micro-drift, e foco por scroll no mobile — ao cruzar o
 * centro da tela o item recebe data-in-focus="true" (cantoneiras + título).
 */
function CategoryItem({ cat }) {
  const [focusRef, inFocus] = useReveal({ mode: 'focus' });
  const mediaRef = useScrollParallax({ bleed: 1.06 });

  return (
    <Reveal as="li" className="category" data-in-focus={inFocus ? 'true' : undefined}>
      {/* cada categoria abre a Galeria já filtrada */}
      <Link to={galleryPath(cat.id)} className="category__link">
        <span ref={focusRef} className="category__frame m-frame m-sharpen">
          <VideoPreview
            ref={mediaRef}
            className="m-parallax-media m-drift"
            previewSrc={cat.preview}
            fallbackImage={{ src: cat.src, alt: cat.alt }}
            width="300"
            height="300"
          />
          <FrameCorners />
        </span>
        <SplitText as="h3" className="category__title" text={cat.title} delay={100} />
        <span className="category__line m-line-x" aria-hidden="true" style={{ '--step': '200ms' }} />
      </Link>
    </Reveal>
  );
}

export default function Categories() {
  // a linha guia continua aqui (classe .rail, estilos em About.css)
  const [railRef, railIn] = useInView();

  return (
    <section
      ref={railRef}
      id="galeria"
      className={`categories rail${railIn ? ' rail--in' : ''}`}
      aria-label="Galeria de projetos"
    >
      <ul className="categories__list">
        {categories.map((cat) => (
          <CategoryItem key={cat.id} cat={cat} />
        ))}
      </ul>
      <Reveal as="p" className="categories__outro m-text">
        {categoriesOutro}
      </Reveal>
    </section>
  );
}
