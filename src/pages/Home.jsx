import { useEffect } from 'react';
import Header from '../components/Header/Header.jsx';
import Hero from '../components/Hero/Hero.jsx';
import About from '../components/About/About.jsx';
import Categories from '../components/Categories/Categories.jsx';
import Faq from '../components/Faq/Faq.jsx';
import CtaFooter from '../components/CtaFooter/CtaFooter.jsx';

export default function Home() {
  useEffect(() => {
    document.title = 'Sodré — Filmmaker / Diretor Criativo';
  }, []);

  return (
    <div className="page">
      <Header />
      <main>
        <Hero />
        <About />
        <Categories />
        <Faq />
      </main>
      <CtaFooter />
    </div>
  );
}
