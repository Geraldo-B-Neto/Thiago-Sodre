import SplitText from '../SplitText/SplitText.jsx';
import Reveal from '../Reveal/Reveal.jsx';
import { Link, projectPath } from '../../router.jsx';
import { getOtherProjects } from '../../data/projects.js';
import { otherProjectsTitle } from '../../data/content.js';
import './OtherProjects.css';

/** Grade 2×2 (4 colunas no desktop) com miniaturas que levam a cada página dedicada. */
export default function OtherProjects({ currentSlug }) {
  const projects = getOtherProjects(currentSlug);
  if (projects.length === 0) return null;

  return (
    <section className="others" aria-labelledby="others-title">
      <SplitText as="h2" id="others-title" className="others__title" text={otherProjectsTitle} stagger={70} />
      <ul className="others__grid">
        {projects.map((project, i) => (
          <Reveal as="li" key={project.slug} className="others__item" delay={(i % 2) * 90 + Math.floor(i / 2) * 60}>
            <Link to={projectPath(project.slug)} className="others__link">
              <span className="others__frame m-frame m-sharpen">
                <img className="media" src={project.coverImage.src} alt="" width="157" height="145" loading="lazy" />
              </span>
              <span className="others__caption m-text" style={{ '--step': '100ms' }}>
                {project.title}
              </span>
            </Link>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
