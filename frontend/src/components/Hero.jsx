import { clinic } from '../data/content.js';
import { trackEvent, EVENTS } from '../utils/analytics.js';

// Imagem de exemplo do hero (SVG inline como data URI, sem depender de arquivos externos)
const heroImage =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480">' +
      '<rect width="640" height="480" fill="#e6f4f1"/>' +
      '<circle cx="320" cy="240" r="190" fill="#cfeae5"/>' +
      '<path d="M200 150c45-35 90 0 120 0s75-35 120 0c35 35 10 130-12 195-12 35-35 35-46-12-9-35-24-58-62-58s-53 23-62 58c-11 47-34 47-46 12-22-65-57-160-32-195z" fill="#ffffff" stroke="#2a7f73" stroke-width="6"/>' +
      '</svg>'
  );

export default function Hero() {
  // Registra o clique no CTA e rola suavemente até o formulário de agendamento
  const handleCtaClick = () => {
    trackEvent(EVENTS.CTA_CLICK, { location: 'hero' });
    const target = document.getElementById('agendamento');
    if (target && typeof target.scrollIntoView === 'function') {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="hero" id="inicio">
      <div className="hero__content">
        <p className="hero__eyebrow">{clinic.name}</p>
        <h1 className="hero__title">
          Sua restauração dentária com cuidado e resultado natural
        </h1>
        <p className="hero__subtitle">
          Recupere a função e a beleza do seu sorriso com a {clinic.doctor}.
          Escolha um horário disponível e agende sua avaliação em poucos
          minutos.
        </p>
        <button
          type="button"
          className="btn btn--primary"
          onClick={handleCtaClick}
        >
          Agendar avaliação
        </button>
      </div>
      <div className="hero__media">
        <img
          className="hero__image"
          src={heroImage}
          alt="Ilustração de um dente saudável após restauração dentária"
          width="640"
          height="480"
        />
      </div>
    </header>
  );
}
