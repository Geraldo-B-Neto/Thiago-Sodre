import { Link, usePathname } from '../../router.jsx';
import { brand, nav } from '../../data/content.js';
import './Header.css';

/**
 * Item ativo: a rota atual começa pelo href do item (ex.: /galeria, /contato).
 * As páginas dedicadas (/projetos/…) fazem parte da Galeria.
 */
function isActive(pathname, href) {
  if (href === '/galeria' && pathname.startsWith('/projetos/')) return true;
  return href !== '/' && (pathname === href || pathname.startsWith(`${href}/`));
}

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="header" id="top">
      <Link to="/" className="header__logo" aria-label={`${brand} — página inicial`}>
        {brand}
      </Link>
      <nav className="header__nav" aria-label="Principal">
        <ul>
          {nav.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  to={item.href}
                  className={`header__link${active ? ' is-active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
