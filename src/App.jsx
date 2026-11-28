import Home from './pages/Home.jsx';
import Gallery from './pages/Gallery/Gallery.jsx';
import ProjectDetail from './pages/ProjectDetail/ProjectDetail.jsx';
import Contact from './pages/Contact/Contact.jsx';
import { isContactPath, isGalleryPath, matchProjectSlug, useLocation } from './router.jsx';

export default function App() {
  const { pathname, search } = useLocation();

  if (isContactPath(pathname)) return <Contact />;

  // a galeria sincroniza filtro/vista com a query (?categoria=…&vista=…)
  if (isGalleryPath(pathname)) return <Gallery search={search} />;

  const slug = matchProjectSlug(pathname);
  // `key` remonta a página ao trocar de projeto, reiniciando as animações de entrada
  return slug ? <ProjectDetail key={slug} slug={slug} /> : <Home />;
}
