import useReveal from '../../hooks/useReveal.js';
import { Link, isInternalHref } from '../../router.jsx';
import './ViewfinderButton.css';

/**
 * Botão "visor": rótulo enquadrado por cantoneiras — em repouso, inferior
 * esquerda e superior direita (como no Figma). No :hover / :focus-visible, ou
 * no mobile quando o botão cruza a faixa central da tela, as outras duas
 * fecham o quadro e as 4 "travam" em âmbar (#E87A35) para guiar o clique.
 * Com `href` renderiza um link (rotas internas como "/contato" navegam sem
 * recarregar); sem `href`, um <button> (ex.: "Ver Mais", "Enviar Mensagem").
 */
export default function ViewfinderButton({ href, children, className = '', ...rest }) {
  // o ref vai no rótulo: <Link> não encaminha refs
  const [focusRef, inFocus] = useReveal({ mode: 'focus' });

  let Tag = 'button';
  let tagProps = { type: 'button' };
  if (isInternalHref(href)) {
    Tag = Link;
    tagProps = { to: href };
  } else if (href) {
    Tag = 'a';
    tagProps = { href };
  }

  return (
    <Tag
      className={`viewfinder ${className}`.trim()}
      data-in-focus={inFocus ? 'true' : undefined}
      {...tagProps}
      {...rest}
    >
      <span className="viewfinder__corner viewfinder__corner--bl" aria-hidden="true" />
      <span className="viewfinder__corner viewfinder__corner--tl viewfinder__corner--lock" aria-hidden="true" />
      <span ref={focusRef} className="viewfinder__label">
        {children}
      </span>
      <span className="viewfinder__corner viewfinder__corner--tr" aria-hidden="true" />
      <span className="viewfinder__corner viewfinder__corner--br viewfinder__corner--lock" aria-hidden="true" />
    </Tag>
  );
}
