import { useEffect, useState } from 'react';
import Hero from './components/Hero.jsx';
import Services from './components/Services.jsx';
import BookingForm from './components/BookingForm.jsx';
import Gallery from './components/Gallery.jsx';
import Contact, { WhatsAppButton } from './components/Contact.jsx';
import Footer from './components/Footer.jsx';
import CookieBanner from './components/CookieBanner.jsx';
import { trackEvent, captureUtm, EVENTS } from './utils/analytics.js';

// Componente raiz: compõe as seções da landing page em página única
export default function App() {
  // Serviço escolhido nos cards, repassado ao formulário de agendamento
  const [selectedServiceId, setSelectedServiceId] = useState('');

  // Ao montar: guarda UTMs e registra a visualização da página
  useEffect(() => {
    captureUtm();
    trackEvent(EVENTS.PAGE_VIEW, { page_path: window.location.pathname });
  }, []);

  return (
    <>
      <a className="skip-link" href="#agendamento">
        Ir para o agendamento
      </a>
      <Hero />
      <main>
        <Services onSelectService={setSelectedServiceId} />
        <BookingForm selectedServiceId={selectedServiceId} />
        <Gallery />
        <Contact />
      </main>
      <WhatsAppButton />
      <Footer />
      <CookieBanner />
    </>
  );
}
