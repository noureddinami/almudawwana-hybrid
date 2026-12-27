import { useEffect, useState } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { App as NativeApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import Navbar from './components/Navbar';
import BottomNav from './components/BottomNav';
import Footer from './components/Footer';
import UpdateGate from './components/UpdateGate';
import Home from './pages/Home';
import Codes from './pages/Codes';
import CodePage from './pages/Code';
import ArticlePage from './pages/Article';
import Jurisprudence from './pages/Jurisprudence';
import DecisionPage from './pages/Decision';
import Saved from './pages/Saved';
import About from './pages/About';
import Privacy from './pages/Privacy';
import Search from './pages/Search';
import Contact from './pages/Contact';
import RequestCode from './pages/RequestCode';
import { syncIfDue } from './data/sync';

export default function App() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [dataVersion, setDataVersion] = useState(0);

  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => { syncIfDue().then((changed) => changed && setDataVersion((v) => v + 1)); }, []);
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    // Bouton retour Android : page précédente, puis sortie depuis l'accueil
    const sub = NativeApp.addListener('backButton', ({ canGoBack }) => (canGoBack ? navigate(-1) : NativeApp.exitApp()));
    return () => { sub.then((s) => s.remove()); };
  }, [navigate]);

  return (
    <div className="min-h-screen flex flex-col pt-[env(safe-area-inset-top,0px)]">
      <UpdateGate />
      <Navbar />
      <main className="flex-1" key={dataVersion}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/codes" element={<Codes />} />
          <Route path="/codes/:slug" element={<CodePage />} />
          <Route path="/codes/:slug/:articleSlug" element={<ArticlePage />} />
          <Route path="/jurisprudence" element={<Jurisprudence />} />
          <Route path="/jurisprudence/:id" element={<DecisionPage />} />
          <Route path="/search" element={<Search />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/request-code" element={<RequestCode />} />
          <Route path="/saved" element={<Saved />} />
          <Route path="/about" element={<About />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="*" element={<p className="p-10 text-center">الصفحة غير موجودة</p>} />
        </Routes>
      </main>
      <Footer />
      <BottomNav />
    </div>
  );
}
