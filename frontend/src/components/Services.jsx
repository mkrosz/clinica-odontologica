import { services } from '../data/content.js';
import { trackEvent } from '../utils/analytics.js';

// Seção de serviços de restauração dentária.
// Ao clicar em "Agendar este serviço", pré-seleciona o serviço e rola até o formulário.
export default function Services({ onSelectService }) {
  const handleSelect = (service) => {
    if (typeof onSelectService === 'function') {
      onSelectService(service.id);
    }
    trackEvent('cta_click', { location: 'services', service_id: service.id });

    // Rola suavemente até a seção de agendamento
    const target = document.getElementById('agendamento');
    if (target && typeof target.scrollIntoView === 'function') {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section id="servicos" className="section services" aria-labelledby="servicos-titulo">
      <div className="container">
        <h2 id="servicos-titulo" className="section-title">
          Serviços de restauração dentária
        </h2>
        <p className="section-subtitle">
          Tratamentos pensados para recuperar a saúde, a função e a estética do seu sorriso.
        </p>

        <ul className="services-grid">
          {services.map((service) => (
            <li key={service.id} className="service-card">
              <h3 className="service-name">{service.name}</h3>
              <p className="service-description">{service.description}</p>
              <p className="service-indication">
                <strong>Indicação:</strong> {service.indication}
              </p>
              <p className="service-duration">
                <strong>Duração média:</strong> {service.durationMinutes} minutos
              </p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => handleSelect(service)}
                aria-label={`Agendar ${service.name}`}
              >
                Agendar este serviço
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
