import { useEffect, useId, useState } from 'react';
import Header from '../../components/Header/Header.jsx';
import VideoShowcase from '../../components/VideoShowcase/VideoShowcase.jsx';
import ViewfinderButton from '../../components/ViewfinderButton/ViewfinderButton.jsx';
import SplitText from '../../components/SplitText/SplitText.jsx';
import Reveal from '../../components/Reveal/Reveal.jsx';
import OtherProjects from '../../components/OtherProjects/OtherProjects.jsx';
import { Cta, Footer } from '../../components/CtaFooter/CtaFooter.jsx';
import { Link, galleryPath, goBack } from '../../router.jsx';
import { categoryId, getProject, getProjectFacts } from '../../data/projects.js';
import { brand, projectCta } from '../../data/content.js';
import './ProjectDetail.css';

/*
 * Página dedicada:
 * 0. header + "Voltar" · 1. título + claquete (ficha técnica) + descrição
 * 2. galeria 2×2 + "Ver Mais" · 3. filme (prévia silenciosa em mockup)
 * 4. CTA · 5. Outros Projetos + rodapé
 */

/**
 * Volta para a página anterior do site (preserva filtro/vista da Galeria);
 * se a página foi aberta direto pelo link, leva à Galeria da categoria.
 */
function BackButton({ category }) {
  const fallback = galleryPath(categoryId(category));
  const handleClick = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    goBack(fallback);
  };

  return (
    <a href={fallback} className="project__back" onClick={handleClick}>
      <span className="project__back-arrow" aria-hidden="true" />
      Voltar
    </a>
  );
}

/**
 * Claquete: ficha técnica em grade, com a barra listrada que "bate" ao entrar
 * na tela (rotação curta e seca) — abre a página como o início de uma tomada.
 */
function Slate({ title, facts }) {
  return (
    <Reveal className="slate" aria-label={`Ficha técnica — ${title}`} role="group">
      <span className="slate__clapper" aria-hidden="true" />
      <span className="slate__rule m-line-x" aria-hidden="true" style={{ '--step': '260ms' }} />
      <dl className="slate__grid">
        {facts.map((fact, i) => (
          <div key={fact.id} className={`slate__cell slate__cell--${fact.id} m-text`} style={{ '--step': `${320 + i * 60}ms` }}>
            <dt>{fact.label}</dt>
            <dd>{fact.value}</dd>
          </div>
        ))}
      </dl>
    </Reveal>
  );
}
export default function ProjectDetail({ slug }) {
  const project = getProject(slug);
  const [open, setOpen] = useState(false);
  const detailsId = useId();

  useEffect(() => {
    document.title = project ? `${project.title} — ${brand}` : `Projeto não encontrado — ${brand}`;
  }, [project]);

  if (!project) {
    return (
      <div className="page project-page">
        <Header />
        <main className="project-missing">
          <h1 className="project__title">Projeto não encontrado</h1>
          <Link to="/" className="project-missing__link">
            Voltar para a página inicial
          </Link>
        </main>
      </div>
    );
  }

  const { title, subtitle, category, description, extraDetails, credits = [], gallery = [] } = project;
  const facts = getProjectFacts(project);
  const hasMore = Boolean(extraDetails) || credits.length > 0;

  return (
    <div className="page project-page">
      <Header />
      <main>
        <article className="project" aria-labelledby="project-title">
          <Reveal className="project__nav m-text" delay={150}>
            <BackButton category={category} />
          </Reveal>

          {/* Bloco 1 — cabeçalho editorial + claquete */}
          <header className="project__intro">
            <SplitText as="h1" id="project-title" className="project__title" text={title} delay={250} />
            <Reveal as="p" className="project__category m-text" delay={360}>
              {subtitle ?? category}
            </Reveal>
            <Slate title={title} facts={facts} />
            <Reveal as="p" className="project__description m-text" delay={450}>
              {description}
            </Reveal>
          </header>

          {gallery.length > 0 && (
            <ul className="project__gallery">
              {gallery.map((image, i) => (
                <Reveal
                  as="li"
                  key={image.src}
                  className="project__gallery-item m-frame m-sharpen"
                  delay={(i % 2) * 90 + Math.floor(i / 2) * 60}
                >
                  <img className="media" src={image.src} alt={image.alt} width="200" height="160" loading="lazy" />
                </Reveal>
              ))}
            </ul>
          )}

          {hasMore && (
            <div className="project__more">
              <Reveal className="project__more-action m-text">
                <ViewfinderButton aria-expanded={open} aria-controls={detailsId} onClick={() => setOpen((v) => !v)}>
                  {open ? 'Ver Menos' : 'Ver Mais'}
                </ViewfinderButton>
              </Reveal>

              <div id={detailsId} className={`project__details${open ? ' is-open' : ''}`} inert={open ? undefined : ''}>
                <div className="project__details-inner">
                  {extraDetails && <p className="project__details-text">{extraDetails}</p>}
                  {credits.length > 0 && (
                    <dl className="project__credits">
                      {credits.map((item) => (
                        <div key={item.label} className="project__credit">
                          <dt>{item.label}</dt>
                          <dd>{item.value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Bloco 3 — filme: prévia silenciosa (5s iniciais + 5s finais) em mockup;
              tocar abre o vídeo completo com som */}
          {project.video && (
            <Reveal className="project__video m-frame">
              <VideoShowcase video={project.video} preview />
            </Reveal>
          )}
        </article>

        {/* Bloco 4 — CTA */}
        <Cta content={projectCta} variant="project" />

        {/* Bloco 5 — Outros Projetos */}
        <OtherProjects currentSlug={slug} />
      </main>
      <Footer className="footer--project" />
    </div>
  );
}
