import { useEffect } from 'react';
import Header from '../../components/Header/Header.jsx';
import SplitText from '../../components/SplitText/SplitText.jsx';
import Reveal from '../../components/Reveal/Reveal.jsx';
import ContactForm from '../../components/ContactForm/ContactForm.jsx';
import { Footer } from '../../components/CtaFooter/CtaFooter.jsx';
import { brand, contactPage } from '../../data/content.js';
import './Contact.css';

/*
 * Página de contato (Figma 552:383):
 * header · tira de 3 fotos · título · formulário (no lugar do placeholder
 * "Formulário") · 3 etapas em P&B · rodapé.
 */
export default function Contact() {
  useEffect(() => {
    document.title = `Contato — ${brand}`;
  }, []);

  return (
    <div className="page contact-page">
      <Header />
      <main className="contact" aria-labelledby="contact-title">
        <ul className="contact__strip" aria-label="Trabalhos recentes">
          {contactPage.gallery.map((image, i) => (
            <Reveal as="li" key={image.src} className="contact__photo m-frame" delay={200 + i * 110}>
              <img className="media" src={image.src} alt={image.alt} width="85" height="67" />
            </Reveal>
          ))}
        </ul>

        <SplitText
          as="h1"
          id="contact-title"
          className="contact__title"
          text={contactPage.title}
          delay={450}
          stagger={55}
        />

        <Reveal className="contact__form" delay={800}>
          <ContactForm />
        </Reveal>

        <section className="contact__steps" aria-label="Como funciona">
          <ol className="contact__strip contact__strip--steps">
            {contactPage.steps.map((step, i) => (
              <Reveal as="li" key={step.caption} className="contact__step" delay={i * 110}>
                <span className="contact__photo m-frame">
                  <img
                    className="media"
                    src={step.src}
                    alt={step.alt}
                    width="85"
                    height="67"
                    loading="lazy"
                    style={step.position ? { objectPosition: step.position } : undefined}
                  />
                </span>
                <span className="contact__caption m-text" style={{ '--step': '100ms' }}>
                  {step.caption}
                </span>
              </Reveal>
            ))}
          </ol>
        </section>
      </main>
      <Footer className="footer--project footer--contact" />
    </div>
  );
}
