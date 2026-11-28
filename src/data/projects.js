/*
 * Catálogo de projetos — alimenta a Galeria (/galeria), as páginas dedicadas
 * (/projetos/:slug) e "Outros Projetos".
 *
 * Campos:
 *   slug, title
 *   category   — 'Casamentos' | 'Corporativos' | 'Culturais' (filtro da galeria)
 *   subtitle   — linha exibida sob o título na página dedicada (ex.: "Evento Cultural")
 *   year, location, duration ("mm:ss") — ficha técnica
 *   featured   — destaque (card widescreen no modo Editorial)
 *   coverImage — { src, alt } usada nos cards
 *   previewVideo — (opcional) clipe silencioso de ~5s para o card da galeria,
 *                  ex.: '/videos/previews/capoeira.mp4' (public/videos/previews/).
 *                  Sem o arquivo, o card mostra a coverImage.
 *   description, extraDetails, credits, gallery
 *   video      — filme do projeto (abaixo de "Ver Mais"), com prévia silenciosa
 *                em loop: { vimeoId, vimeoIdMobile, format…, device…, title, poster }
 *
 * Para publicar um vídeo, preencha `vimeoId` (o número da URL vimeo.com/123456789)
 * e, se houver uma versão para celular, `vimeoIdMobile` (usado abaixo de 1024px).
 *
 * Mockup de cada vídeo (components/DeviceFrame):
 *   format / formatMobile — 'horizontal' (16:9) | 'vertical' (9:16)
 *   device / deviceMobile — 'phone' | 'tablet' | 'laptop' | 'desktop' | 'none'
 *   Sem `device`, vertical usa 'phone' e horizontal usa 'laptop'.
 *
 * TODO (conteúdo): exceto Capoeira, títulos, categorias, anos, locais e
 * durações são PROVISÓRIOS — montados a partir das imagens já existentes no
 * design para validar o layout. Substitua pelos dados reais de cada trabalho.
 */
import capoeiraHero from '../assets/images/projects/capoeira-hero.png';
import capoeiraVideo2 from '../assets/images/projects/capoeira-video-2.png';
import capoeiraGallery1 from '../assets/images/projects/capoeira-gallery-1.png';
import capoeiraGallery2 from '../assets/images/projects/capoeira-gallery-2.png';
import capoeiraGallery3 from '../assets/images/projects/capoeira-gallery-3.png';
import capoeiraGallery4 from '../assets/images/projects/capoeira-gallery-4.png';
import other1 from '../assets/images/projects/other-1.png';
import other2 from '../assets/images/projects/other-2.png';
import other3 from '../assets/images/projects/other-3.png';
import other4 from '../assets/images/projects/other-4.png';
import casamentos from '../assets/images/casamentos.png';
import corporativos from '../assets/images/corporativos.png';
import culturais from '../assets/images/culturais.png';
import manifestoRight from '../assets/images/manifesto-right.png';

export const CATEGORIES = [
  { id: 'casamentos', label: 'Casamentos' },
  { id: 'corporativos', label: 'Corporativos' },
  { id: 'culturais', label: 'Culturais' },
];

export function categoryId(label) {
  return CATEGORIES.find((c) => c.label === label)?.id ?? null;
}

/*
 * PLACEHOLDER — vídeos provisórios do Vimeo até cada projeto receber o seu.
 * Os dois pares se alternam entre os projetos (um em notebook, outro em
 * monitor no desktop; celular no mobile). Para trocar, preencha `video` no
 * projeto ou edite aqui.
 */
const PLACEHOLDER_VIDEOS = [
  {
    vimeoId: '1174577608', // DEIXA ROLAR — videoclipe oficial 4K (desktop, 16:9)
    format: 'horizontal',
    device: 'laptop',
    vimeoIdMobile: '1174900423', // UNGRIA (mobile, 9:16)
    formatMobile: 'vertical',
    deviceMobile: 'phone',
  },
  {
    vimeoId: '1174868082', // Sobre (desktop, 16:9)
    format: 'horizontal',
    device: 'desktop',
    vimeoIdMobile: '1175166493', // Sobre (mobile, 9:16)
    formatMobile: 'vertical',
    deviceMobile: 'phone',
  },
];
let placeholderTurn = 0;
const nextPlaceholderVideo = () => PLACEHOLDER_VIDEOS[placeholderTurn++ % PLACEHOLDER_VIDEOS.length];

const defaultDescription =
  'Direção e produção audiovisual em Patrocínio e região. Transformando marcas, histórias e eventos em filmes com estética cinematográfica.';

/** Projeto com página simples (sem galeria nem segundo vídeo preenchidos). */
function simpleProject({ slug, title, category, subtitle, year, location, duration, featured = false, cover }) {
  return {
    slug,
    title,
    category,
    subtitle: subtitle ?? category,
    year,
    location,
    duration,
    featured,
    coverImage: cover,
    description: defaultDescription,
    credits: [{ label: 'Direção', value: 'Sodré' }],
    gallery: [],
    video: { ...nextPlaceholderVideo(), title: `${title} — Filme`, poster: cover.src },
  };
}

export const PROJECTS = [
  {
    slug: 'capoeira',
    title: 'Capoeira',
    category: 'Culturais',
    subtitle: 'Evento Cultural',
    year: 2025, // TODO: confirmar
    location: 'Patrocínio, MG', // TODO: confirmar
    duration: '02:45', // TODO: confirmar
    featured: true,
    coverImage: { src: capoeiraHero, alt: 'Capoeirista em movimento durante a roda' },
    previewVideo: '/videos/previews/capoeira.mp4',
    description: defaultDescription,
    extraDetails:
      'Registro audiovisual focado no ritmo, na ginga, na percussão e na identidade cultural da roda.',
    credits: [{ label: 'Direção', value: 'Sodré' }],
    gallery: [
      { src: capoeiraGallery1, alt: 'Capoeiristas reunidos junto a uma cachoeira' },
      { src: capoeiraGallery2, alt: 'Mãos segurando a verga de um berimbau' },
      { src: capoeiraGallery3, alt: 'Mãos trançando uma corda em close' },
      { src: capoeiraGallery4, alt: 'Capoeirista segurando um caxixi colorido' },
    ],
    video: {
      ...nextPlaceholderVideo(), // TODO: trocar pelo vídeo do projeto
      title: 'Capoeira — Filme',
      poster: capoeiraVideo2,
    },
  },
  simpleProject({
    slug: 'casamento-na-igreja',
    title: 'Casamento na Igreja',
    category: 'Casamentos',
    year: 2025,
    location: 'Patrocínio, MG',
    duration: '04:12',
    featured: true,
    cover: { src: casamentos, alt: 'Noivos ao lado de Sodré em uma igreja' },
  }),
  simpleProject({
    slug: 'queijos',
    title: 'Queijos',
    category: 'Corporativos',
    subtitle: 'Filme Institucional',
    year: 2025,
    location: 'Patrocínio, MG',
    duration: '01:30',
    cover: { src: other1, alt: 'Queijo artesanal sendo cortado' },
  }),
  simpleProject({
    slug: 'reflexo',
    title: 'Reflexo',
    category: 'Culturais',
    subtitle: 'Curta Autoral',
    year: 2024,
    location: 'Uberlândia, MG',
    duration: '03:05',
    cover: { src: other2, alt: 'Dois perfis espelhados de um homem ruivo' },
  }),
  simpleProject({
    slug: 'detalhes-do-sim',
    title: 'Detalhes do Sim',
    category: 'Casamentos',
    year: 2024,
    location: 'Patrocínio, MG',
    duration: '02:20',
    cover: { src: manifestoRight, alt: 'Buquê de rosas vermelhas sobre vestido de noiva' },
  }),
  simpleProject({
    slug: 'retrato-executivo',
    title: 'Retrato Executivo',
    category: 'Corporativos',
    subtitle: 'Campanha Institucional',
    year: 2025,
    location: 'Patrocínio, MG',
    duration: '00:45',
    featured: true,
    cover: { src: corporativos, alt: 'Retrato corporativo em luz quente' },
  }),
  simpleProject({
    slug: 'retrato',
    title: 'Retrato',
    category: 'Corporativos',
    subtitle: 'Ensaio de Marca',
    year: 2024,
    location: 'Patrocínio, MG',
    duration: '01:10',
    cover: { src: other3, alt: 'Mulher sorrindo segurando um coelho branco' },
  }),
  simpleProject({
    slug: 'tatuagem',
    title: 'Tatuagem',
    category: 'Corporativos',
    subtitle: 'Conteúdo para Redes',
    year: 2024,
    location: 'Patrocínio, MG',
    duration: '00:58',
    cover: { src: other4, alt: 'Tatuador trabalhando concentrado' },
  }),
  simpleProject({
    slug: 'luz-de-vela',
    title: 'Luz de Vela',
    category: 'Culturais',
    subtitle: 'Manifestação Cultural',
    year: 2024,
    location: 'Patrocínio, MG',
    duration: '02:02',
    cover: { src: culturais, alt: 'Homem acendendo uma vela no escuro' },
  }),
];

export function getProject(slug) {
  return PROJECTS.find((p) => p.slug === slug) ?? null;
}

/** Até `limit` projetos, excluindo o atual — alimenta "Outros Projetos". */
export function getOtherProjects(currentSlug, limit = 4) {
  return PROJECTS.filter((p) => p.slug !== currentSlug).slice(0, limit);
}

/** Projetos de uma categoria (`id` de CATEGORIES); sem id, todos. */
export function getProjectsByCategory(id) {
  if (!id) return PROJECTS;
  const label = CATEGORIES.find((c) => c.id === id)?.label;
  return PROJECTS.filter((p) => p.category === label);
}

/** Linha da ficha técnica: Categoria · Local · Ano · Duração (+ créditos). */
/** Ficha técnica exibida na claquete da página dedicada. */
export function getProjectFacts(project) {
  return [
    { id: 'category', label: 'Categoria', value: project.category },
    { id: 'location', label: 'Local', value: project.location },
    { id: 'year', label: 'Ano', value: project.year },
    { id: 'duration', label: 'Duração', value: project.duration },
  ].filter((f) => f.value);
}
