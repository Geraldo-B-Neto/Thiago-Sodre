import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Header from '../../components/Header/Header.jsx';
import SplitText from '../../components/SplitText/SplitText.jsx';
import Reveal from '../../components/Reveal/Reveal.jsx';
import WorkCard from '../../components/WorkCard/WorkCard.jsx';
import { Cta, Footer } from '../../components/CtaFooter/CtaFooter.jsx';
import usePrefersReducedMotion from '../../hooks/usePrefersReducedMotion.js';
import { replaceQuery } from '../../router.jsx';
import { CATEGORIES, getProjectsByCategory } from '../../data/projects.js';
import { brand, galleryPage, projectCta } from '../../data/content.js';
import './Gallery.css';

const FILTERS = [{ id: null, label: 'Todos' }, ...CATEGORIES];
const VIEWS = [
  { id: 'editorial', label: 'Editorial' },
  { id: 'contact', label: 'Contact Sheet' },
];
const SWAP_MS = 260;

/** Lê ?categoria=…&vista=… validando contra as opções conhecidas. */
function parseQuery(search) {
  const params = new URLSearchParams(search);
  const cat = params.get('categoria');
  const view = params.get('vista');
  return {
    filter: CATEGORIES.some((c) => c.id === cat) ? cat : null,
    view: VIEWS.some((v) => v.id === view) ? view : 'editorial',
  };
}

function buildQuery({ filter, view }) {
  const params = new URLSearchParams();
  if (filter) params.set('categoria', filter);
  if (view !== 'editorial') params.set('vista', view);
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

/**
 * Ritmo Editorial: destaques ocupam a largura toda (widescreen); os demais
 * formam duplas verticais assimétricas que alternam de lado; um item que
 * sobra fica sozinho, deslocado à direita. A ordem do catálogo é mantida.
 */
function buildEditorialRows(items) {
  const rows = [];
  let pending = null;
  let pairCount = 0;

  const flushSolo = () => {
    if (pending) rows.push({ type: 'solo', items: [pending] });
    pending = null;
  };

  items.forEach((item) => {
    if (item.featured) {
      flushSolo();
      rows.push({ type: 'wide', items: [item] });
    } else if (pending) {
      rows.push({ type: 'pair', items: [pending, item], flip: pairCount % 2 === 1 });
      pairCount += 1;
      pending = null;
    } else {
      pending = item;
    }
  });
  flushSolo();
  return rows;
}

function formatCount(n, filter) {
  const label = filter ? CATEGORIES.find((c) => c.id === filter).label.toUpperCase() : 'ARQUIVO';
  return `${String(n).padStart(2, '0')} ${n === 1 ? 'PROJETO' : 'PROJETOS'} — ${label}`;
}

/** Barra de filtros com indicador âmbar que desliza até o item ativo. */
function FilterBar({ value, onChange }) {
  const barRef = useRef(null);
  const [indicator, setIndicator] = useState({ x: 0, w: 0, ready: false });

  useLayoutEffect(() => {
    const bar = barRef.current;
    if (!bar) return undefined;

    const measure = () => {
      const active = bar.querySelector('[aria-pressed="true"]');
      if (active) setIndicator({ x: active.offsetLeft, w: active.offsetWidth, ready: true });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(bar);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [value]);

  return (
    <div ref={barRef} className="gallery__filters" role="group" aria-label="Filtrar por categoria">
      {FILTERS.map((f) => (
        <button
          key={f.label}
          type="button"
          className="gallery__filter"
          aria-pressed={value === f.id}
          onClick={() => onChange(f.id)}
        >
          {f.label}
        </button>
      ))}
      <span
        className={`gallery__indicator${indicator.ready ? ' is-ready' : ''}`}
        style={{ '--x': `${indicator.x}px`, '--w': `${indicator.w}px` }}
        aria-hidden="true"
      />
    </div>
  );
}

function ViewToggle({ value, onChange }) {
  return (
    <div className="gallery__views" role="group" aria-label="Modo de visualização">
      {VIEWS.map((v) => (
        <button
          key={v.id}
          type="button"
          className={`gallery__view gallery__view--${v.id}`}
          aria-pressed={value === v.id}
          onClick={() => onChange(v.id)}
        >
          <span className="gallery__view-icon" aria-hidden="true" />
          {v.label}
        </button>
      ))}
    </div>
  );
}

export default function Gallery({ search = '' }) {
  const reduced = usePrefersReducedMotion();
  const [selection, setSelection] = useState(() => parseQuery(search));
  const [shown, setShown] = useState(selection); // o que o grid exibe (troca após o fade-out)
  const [leaving, setLeaving] = useState(false);
  const timer = useRef(null);

  useEffect(() => {
    document.title = `Galeria — ${brand}`;
  }, []);

  // query alterada por fora (link "Galeria" do header, botão voltar…) → aplica a seleção
  useEffect(() => {
    const next = parseQuery(search);
    setSelection((cur) => (cur.filter === next.filter && cur.view === next.view ? cur : next));
  }, [search]);

  // seleção → URL compartilhável + transição limpa do grid (fade-out, troca, entrada escalonada)
  useEffect(() => {
    replaceQuery(buildQuery(selection));
    if (selection.filter === shown.filter && selection.view === shown.view) {
      // voltou à opção exibida antes do fim do fade: cancela a troca
      clearTimeout(timer.current);
      setLeaving(false);
      return undefined;
    }

    if (reduced) {
      setShown(selection);
      return undefined;
    }
    setLeaving(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setShown(selection);
      setLeaving(false);
    }, SWAP_MS);
    return () => clearTimeout(timer.current);
  }, [selection, reduced]); // `shown` é lido de propósito sem ser dependência

  const counted = useMemo(() => getProjectsByCategory(selection.filter), [selection.filter]);
  const items = useMemo(() => getProjectsByCategory(shown.filter), [shown.filter]);
  const rows = useMemo(() => buildEditorialRows(items), [items]);

  const setFilter = (filter) => setSelection((s) => ({ ...s, filter }));
  const setView = (view) => setSelection((s) => ({ ...s, view }));

  let cardIndex = 0;
  const gridKey = `${shown.filter ?? 'todos'}-${shown.view}`;

  return (
    <div className="page gallery-page">
      <Header />
      <main className="gallery" aria-labelledby="gallery-title">
        {/* Cabeçalho editorial */}
        <header className="gallery__intro">
          <SplitText as="h1" id="gallery-title" className="gallery__title" text={galleryPage.title} delay={350} stagger={80} />
          <Reveal as="p" className="gallery__subtitle m-text" delay={650}>
            {galleryPage.subtitle}
          </Reveal>
        </header>

        {/* Ficha técnica: linha + contador + modo de visualização */}
        <Reveal className="gallery__ledger" delay={800}>
          <span className="gallery__rule m-line-x" aria-hidden="true" />
          <div className="gallery__ledger-row m-text" style={{ '--step': '200ms' }}>
            <p className="gallery__count" aria-live="polite">
              <span key={formatCount(counted.length, selection.filter)} className="gallery__count-value">
                {formatCount(counted.length, selection.filter)}
              </span>
            </p>
            <ViewToggle value={selection.view} onChange={setView} />
          </div>
          <div className="m-text" style={{ '--step': '300ms' }}>
            <FilterBar value={selection.filter} onChange={setFilter} />
          </div>
        </Reveal>

        {/* Grid */}
        <div className={`gallery__stage${leaving ? ' is-leaving' : ''}`}>
          {items.length === 0 ? (
            <p className="gallery__empty">Nenhum projeto nesta categoria por enquanto.</p>
          ) : shown.view === 'contact' ? (
            <ul key={gridKey} className="gallery__sheet">
              {items.map((project, i) => (
                <WorkCard key={project.slug} project={project} index={i} shape="sheet" delay={(i % 4) * 70} />
              ))}
            </ul>
          ) : (
            <div key={gridKey} className="gallery__editorial">
              {rows.map((row) => {
                const rowKey = row.items.map((p) => p.slug).join('+');
                if (row.type === 'wide') {
                  const index = cardIndex++;
                  return (
                    <ul key={rowKey} className="gallery__row gallery__row--wide">
                      <WorkCard project={row.items[0]} index={index} shape="cinema" />
                    </ul>
                  );
                }
                if (row.type === 'solo') {
                  const index = cardIndex++;
                  return (
                    <ul key={rowKey} className="gallery__row gallery__row--solo">
                      <WorkCard project={row.items[0]} index={index} shape="portrait" />
                    </ul>
                  );
                }
                const [a, b] = row.items;
                const ia = cardIndex++;
                const ib = cardIndex++;
                return (
                  <ul key={rowKey} className={`gallery__row gallery__row--pair${row.flip ? ' is-flipped' : ''}`}>
                    <WorkCard project={a} index={ia} shape={row.flip ? 'tall' : 'portrait'} />
                    <WorkCard project={b} index={ib} shape={row.flip ? 'portrait' : 'tall'} delay={110} />
                  </ul>
                );
              })}
            </div>
          )}
        </div>

        <Cta content={projectCta} variant="project" />
      </main>
      <Footer className="footer--project" />
    </div>
  );
}
