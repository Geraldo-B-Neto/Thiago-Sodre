import { useId, useState } from 'react';
import Reveal from '../Reveal/Reveal.jsx';
import { faq } from '../../data/content.js';
import './Faq.css';

export default function Faq() {
  const [openIndex, setOpenIndex] = useState(0);
  const baseId = useId();

  return (
    <section className="faq" aria-label="Perguntas frequentes">
      <ul className="faq__list">
        {faq.map((item, index) => {
          const isOpen = openIndex === index;
          const buttonId = `${baseId}-q${index}`;
          const panelId = `${baseId}-a${index}`;

          return (
            <Reveal as="li" key={item.question} className={`faq__item${isOpen ? ' is-open' : ''}`}>
              <h3 className="m-text">
                <button
                  id={buttonId}
                  type="button"
                  className="faq__question"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex(isOpen ? -1 : index)}
                >
                  {item.question}
                </button>
              </h3>
              <span className="faq__line m-line-x" aria-hidden="true" style={{ '--step': '150ms' }} />
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className="faq__panel"
                inert={isOpen ? undefined : ''}
              >
                <div className="faq__panel-inner">
                  <p className="faq__answer">{item.answer}</p>
                </div>
              </div>
            </Reveal>
          );
        })}
      </ul>
    </section>
  );
}
