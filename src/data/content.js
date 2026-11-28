import heroPortrait from '../assets/images/hero-portrait.png';
import manifestoLeft from '../assets/images/manifesto-left.png';
import manifestoRight from '../assets/images/manifesto-right.png';
import aboutPortrait from '../assets/images/about-portrait.png';
import aboutIntro1 from '../assets/images/about-intro-1.png';
import aboutIntro2 from '../assets/images/about-intro-2.png';
import thumb1 from '../assets/images/thumb-1.png';
import thumb2 from '../assets/images/thumb-2.png';
import thumb3 from '../assets/images/thumb-3.png';
import casamentos from '../assets/images/casamentos.png';
import corporativos from '../assets/images/corporativos.png';
import culturais from '../assets/images/culturais.png';
import ctaPortrait from '../assets/images/cta-portrait.png';
import contactTop1 from '../assets/images/contact/top-1.png';
import contactTop2 from '../assets/images/contact/top-2.png';
import contactTop3 from '../assets/images/contact/top-3.png';
import contactStep1 from '../assets/images/contact/step-1.png';
import contactStep2 from '../assets/images/contact/step-2.png';
import contactStep3 from '../assets/images/contact/step-3.png';

import instagramIcon from '../assets/icons/instagram.svg';
import vimeoIcon from '../assets/icons/vimeo.svg';
import behanceIcon from '../assets/icons/behance.svg';

export const brand = 'SODRÉ';

export const nav = [
  { label: 'Galeria', href: '/galeria' },
  { label: 'Contato', href: '/contato' },
];

/* Todos os botões "Contato" levam à página de contato. */
export const links = {
  contact: '/contato',
  contactCta: '/contato',
};

export const socials = [
  { label: 'Instagram', href: 'https://www.instagram.com/', icon: instagramIcon },
  { label: 'Vimeo', href: 'https://vimeo.com/', icon: vimeoIcon },
  { label: 'Behance', href: 'https://www.behance.net/', icon: behanceIcon },
];

export const hero = {
  portrait: { src: heroPortrait, alt: 'Retrato de Sodré' },
  titleLines: ['Filmaker', 'Diretor Criativo'],
  text: 'Direção e produção audiovisual em Patrocínio e região. Transformando marcas, histórias e eventos em filmes com estética cinematográfica.',
  cta: 'Contato',
};

export const manifesto = {
  title: 'CADA FRAME CARREGA UMA INTENÇÃO',
  /* palavras que recebem o "stab" de ênfase na entrada */
  emphasis: ['INTENÇÃO'],
  left: {
    src: manifestoLeft,
    alt: 'Cena em preto e branco iluminada por um foco de luz',
    caption:
      'Luz, sombra e enquadramento pensados para dar peso narrativo a cada cena.',
  },
  right: {
    src: manifestoRight,
    alt: 'Buquê de rosas vermelhas sobre vestido de noiva',
    caption:
      'Sensibilidade para capturar detalhes que passam rápido, mas permanecem na memória.',
  },
};

/*
 * Fotos extras do carrossel da bio: qualquer imagem colocada em
 * src/assets/images/about/ entra automaticamente no rodízio (ordem alfabética).
 */
const extraAboutThumbs = Object.entries(
  import.meta.glob('../assets/images/about/*.{png,jpg,jpeg,webp,avif}', { eager: true, import: 'default' })
)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([, src]) => ({ src, alt: 'Retrato de Sodré' }));

export const about = {
  portrait: { src: aboutPortrait, alt: 'Sodré fotografando seu reflexo no espelho, em preto e branco' },
  /* montagem que antecede o retrato (mesmo quadro): tocam em sequência e
     terminam no retrato com a câmera. `position` = object-position do recorte. */
  intro: [
    { src: aboutIntro1, position: '50% 20%' },
    { src: aboutIntro2, position: '35% 40%' },
  ],
  title: 'I am Sodré',
  text: 'Olhar autoral que une técnica de cinema e espontaneidade para dirigir histórias reais com identidade.',
  thumbs: [
    { src: thumb1, alt: 'Retrato com óculos em luz âmbar' },
    { src: thumb2, alt: 'Retrato com fundo laranja' },
    { src: thumb3, alt: 'Retrato com óculos escuros e garrafa' },
    ...extraAboutThumbs,
  ],
};

/*
 * `preview`: clipe curto e silencioso (≈5s, .mp4 H.264, sem áudio, ~1–2 MB)
 * em public/videos/previews/. Enquanto o arquivo não existir, fica a foto.
 */
export const categories = [
  {
    id: 'casamentos',
    title: 'Casamentos',
    src: casamentos,
    alt: 'Noivos ao lado de Sodré em uma igreja',
    preview: '/videos/previews/casamentos.mp4',
  },
  {
    id: 'corporativos',
    title: 'Corporativos',
    src: corporativos,
    alt: 'Retrato corporativo em luz quente',
    preview: '/videos/previews/corporativos.mp4',
  },
  {
    id: 'culturais',
    title: 'Culturais',
    src: culturais,
    alt: 'Homem acendendo uma vela no escuro',
    preview: '/videos/previews/culturais.mp4',
  },
];

export const categoriesOutro =
  'Do conceito inicial à colorização final, cada projeto é dirigido sob medida para destacar o que torna sua história única.';

/*
 * A primeira resposta vem do Figma. As respostas 2 e 3 não existem no
 * design (as perguntas aparecem fechadas) — TODO: revisar o texto com o cliente.
 */
export const faq = [
  {
    question: 'Quais tipos de projetos vocês realizam?',
    answer:
      'Atuamos na produção completa de filmes publicitários, vídeos institucionais, conteúdos para redes sociais (reels e campanhas), cobertura audiovisual de eventos e ensaios fotográficos corporativos ou autorais.',
  },
  {
    question: 'Vocês cuidam apenas da gravação ou de todo o processo?',
    answer:
      'Cuidamos de todo o processo: roteiro e direção criativa, captação, edição, color grading e finalização, entregando o filme pronto para cada canal.',
  },
  {
    question: 'Atendem apenas em Patrocínio ou também em outras cidades?',
    answer:
      'Estamos baseados em Patrocínio e atendemos toda a região, além de projetos em outras cidades e estados sob consulta.',
  },
];

export const cta = {
  title: 'CADA CLIQUE, OLHAR E MOVIMENTO REVELA O QUE TORNA VOCÊ ÚNICO.',
  subtitle: 'Fotografia e direção audiovisual para marcas que querem ser lembradas.',
  portrait: { src: ctaPortrait, alt: 'Sodré sorrindo em um evento, com crachá' },
  button: 'Contato',
};

/* CTA das páginas dedicadas de projeto (Figma 552:261) */
export const projectCta = {
  title: 'E AÍ, SENTIU O CLIQUE? VAMOS CONTAR A SUA HISTÓRIA',
  subtitle: 'Fotografia e direção audiovisual para marcas que querem ser lembradas.',
  portrait: { src: ctaPortrait, alt: 'Sodré sorrindo em um evento, com crachá' },
  button: 'Contato',
};

export const otherProjectsTitle = 'Outros Projetos';

/* ---------- Galeria (/galeria) ---------- */
export const galleryPage = {
  title: 'OBRAS SELECIONADAS',
  subtitle: 'Recortes de direção, luz e movimento entre Patrocínio, região e onde a história pedir.',
};

/* ---------- Página de contato (Figma 552:383) ---------- */
export const contactPage = {
  title: 'E AÍ, SENTIU O CLIQUE? VAMOS CONTAR A SUA HISTÓRIA',
  gallery: [
    { src: contactTop1, alt: 'Mãos segurando um prêmio dourado' },
    { src: contactTop2, alt: 'Lente de câmera em close, em preto e branco' },
    { src: contactTop3, alt: 'Sodré filmando um evento sob luzes coloridas' },
  ],
  steps: [
    { src: contactStep1, alt: 'Retrato de Sodré em preto e branco', caption: 'Fale Comigo', position: '80% 50%' },
    { src: contactStep2, alt: 'Pessoa escrevendo em um caderno, em preto e branco', caption: 'Resposta em 24 horas' },
    { src: contactStep3, alt: 'Duas pessoas conversando ao ar livre, em preto e branco', caption: 'Nós reunimos e alinhamos' },
  ],
};

export const contactForm = {
  projectTypes: ['Casamento', 'Corporativo', 'Cultural', 'Ensaio / Outro'],
  submit: 'Enviar Mensagem',
  sending: 'Enviando…',
  successTitle: 'Mensagem enviada.',
  successText: 'Obrigado pelo contato! Respondo em até 24 horas para alinharmos os próximos passos.',
  errorText: 'Não foi possível enviar agora. Tente novamente em instantes.',
  again: 'Enviar outra mensagem',
};
