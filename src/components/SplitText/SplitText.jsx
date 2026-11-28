import { Fragment } from 'react';
import useInView from '../../hooks/useInView.js';
import './SplitText.css';

/**
 * Divide o texto em palavras, cada uma dentro de uma máscara com overflow: hidden.
 *
 * variant="rise" — Família Texto Editorial ("estilo Apple"): cada palavra sobe
 *   de translateY(110%) com opacidade 0.15 → 1, em stagger.
 * variant="stab" — corte de montagem: avanço curto e seco, sem mola; as palavras
 *   em `emphasis` recebem o "stab" extra (letter-spacing que fecha no tempo certo).
 *
 * Use `text` (uma string) ou `lines` (array, uma linha por item, como "Filmaker / Diretor Criativo").
 * O texto completo fica disponível para leitores de tela; as palavras animadas são aria-hidden.
 */
export default function SplitText({
  as: Tag = 'p',
  text,
  lines,
  variant = 'rise',
  delay = 0,
  stagger = 60,
  emphasis = [],
  afterLoad = 0,
  rootMargin,
  className = '',
  ...rest
}) {
  const [ref, inView, extraDelay] = useInView({ afterLoad, ...(rootMargin ? { rootMargin } : {}) });
  const lineList = lines ?? [text];
  const fullText = lineList.join(' ');
  let index = 0;

  return (
    <Tag
      ref={ref}
      className={`split split--${variant}${inView ? ' in-view' : ''} ${className}`.trim()}
      style={{ '--delay': `${delay + extraDelay}ms`, '--stagger': `${stagger}ms` }}
      {...rest}
    >
      <span className="sr-only">{fullText}</span>
      <span aria-hidden="true">
        {lineList.map((line, li) => {
          const words = line.split(' ');
          const content = words.map((word, wi) => {
            const i = index++;
            const isKey = emphasis.includes(word);
            return (
              <Fragment key={`${li}-${wi}`}>
                <span className="split__mask">
                  <span className={`split__word${isKey ? ' split__word--key' : ''}`} style={{ '--i': i }}>
                    {word}
                  </span>
                </span>
                {wi < words.length - 1 ? ' ' : null}
              </Fragment>
            );
          });

          return lines ? (
            <span key={li} className="split__line">
              {content}
            </span>
          ) : (
            <Fragment key={li}>{content}</Fragment>
          );
        })}
      </span>
    </Tag>
  );
}
