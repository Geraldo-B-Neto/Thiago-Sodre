import { useEffect, useState } from 'react';

/*
 * Roteador mínimo baseado na History API (sem dependências).
 * Rotas: "/" · "/galeria" (?categoria=…&vista=…) · "/projetos/:slug" · "/contato".
 * Aceita âncoras ("/#galeria"): troca de página e rola até a seção.
 * Em produção o servidor precisa devolver index.html para qualquer rota
 * (fallback de SPA) — o `vite dev` e o `vite preview` já fazem isso.
 */
const listeners = new Set();

/** Rola até o id da âncora; tenta por alguns frames enquanto a nova página monta. */
function scrollToHash(hash, attempts = 20) {
  const el = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else if (attempts > 0) {
    requestAnimationFrame(() => scrollToHash(hash, attempts - 1));
  }
}

/** true se a página anterior no histórico é deste site (veio por navegação interna). */
export function canGoBack() {
  return (window.history.state?.idx ?? 0) > 0;
}

/** Volta uma página se ela for do site; senão navega para `fallback`. */
export function goBack(fallback = '/') {
  if (canGoBack()) window.history.back();
  else navigate(fallback);
}

export function navigate(to) {
  const url = new URL(to, window.location.origin);
  const sameView = url.pathname === window.location.pathname && url.search === window.location.search;

  if (sameView) {
    if (url.hash) {
      window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
      scrollToHash(url.hash);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    return;
  }

  // idx conta as páginas internas empilhadas (ver canGoBack)
  const idx = (window.history.state?.idx ?? 0) + 1;
  window.history.pushState({ idx }, '', url.pathname + url.search + url.hash);
  listeners.forEach((fn) => fn());
  window.scrollTo({ top: 0, behavior: 'instant' });
  if (url.hash) scrollToHash(url.hash);
}

/** Troca só a query da URL atual (sem novo item no histórico), avisando os ouvintes. */
export function replaceQuery(search) {
  const next = window.location.pathname + search;
  if (next === window.location.pathname + window.location.search) return;
  window.history.replaceState(window.history.state, '', next);
  listeners.forEach((fn) => fn());
}

const readLocation = () => ({ pathname: window.location.pathname, search: window.location.search });

/** { pathname, search } atuais; re-renderiza a cada navegação. */
export function useLocation() {
  const [location, setLocation] = useState(readLocation);

  useEffect(() => {
    const update = () => setLocation(readLocation());
    listeners.add(update);
    window.addEventListener('popstate', update);
    // âncora na URL ao abrir a página diretamente (ex.: /#galeria)
    if (window.location.hash) scrollToHash(window.location.hash);
    return () => {
      listeners.delete(update);
      window.removeEventListener('popstate', update);
    };
  }, []);

  return location;
}

export function usePathname() {
  return useLocation().pathname;
}

export function matchProjectSlug(pathname) {
  const match = pathname.match(/^\/projetos\/([^/]+)\/?$/);
  return match ? decodeURIComponent(match[1]) : null;
}

export function isContactPath(pathname) {
  return /^\/contato\/?$/.test(pathname);
}

export function isGalleryPath(pathname) {
  return /^\/galeria\/?$/.test(pathname);
}

export function projectPath(slug) {
  return `/projetos/${slug}`;
}

export function galleryPath(categoryId) {
  return categoryId ? `/galeria?categoria=${categoryId}` : '/galeria';
}

/** Links internos começam com "/"; o resto (mailto:, https:, #) segue nativo. */
export function isInternalHref(href) {
  return typeof href === 'string' && href.startsWith('/') && !href.startsWith('//');
}

/** <a> que navega sem recarregar; mantém ctrl/cmd+clique abrindo em nova aba. */
export function Link({ to, onClick, ...rest }) {
  const handleClick = (event) => {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    navigate(to);
  };

  return <a href={to} onClick={handleClick} {...rest} />;
}
