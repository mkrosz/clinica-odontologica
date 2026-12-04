import { clinic } from '../data/content.js';
import { trackEvent, EVENTS } from '../utils/analytics.js';

// Remove tudo que não for dígito (para links tel: e wa.me)
const onlyDigits = (value) => String(value || '').replace(/\D/g, '');

// Mensagem pré-preenchida enviada ao abrir o WhatsApp
const WHATSAPP_MESSAGE = `Olá! Gostaria de agendar uma avaliação com a ${clinic.doctor}.`;

/** Botão flutuante de WhatsApp com mensagem pré-preenchida. */
export function WhatsAppButton() {
  const href = `https://wa.me/${onlyDigits(clinic.whatsappNumber)}?text=${encodeURIComponent(
    WHATSAPP_MESSAGE
  )}`;

  const handleClick = () => {
    trackEvent(EVENTS.WHATSAPP_CLICK, { location: 'floating_button' });
  };

  return (
    <a
      className="whatsapp-button"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      aria-label="Falar pelo WhatsApp (abre em nova aba)"
    >
      <span aria-hidden="true">💬</span> WhatsApp
    </a>
  );
}

/** Seção de contato: telefone, horários, endereço, mapa e rota. */
export default function Contact() {
  const query = encodeURIComponent(clinic.mapQuery);
  const mapSrc = `https://www.google.com/maps?q=${query}&output=embed`;
  const routeHref = `https://www.google.com/maps/dir/?api=1&destination=${query}`;

  return (
    <section id="contato" className="section contact" aria-labelledby="contato-titulo">
      <div className="container">
        <h2 id="contato-titulo">Contato e localização</h2>
        <div className="contact-grid">
          <div className="contact-info">
            <p>
              <strong>Telefone:</strong>{' '}
              <a href={`tel:+55${onlyDigits(clinic.phone)}`}>{clinic.phone}</a>
            </p>
            <div>
              <strong>Horários de atendimento:</strong>
              <ul>
                {clinic.hours.map((hour) => (
                  <li key={hour}>{hour}</li>
                ))}
              </ul>
            </div>
            <address>
              <strong>Endereço:</strong>
              <br />
              {clinic.address}
            </address>
            <a
              className="button"
              href={routeHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              Como chegar (abre em nova aba)
            </a>
          </div>
          <div className="contact-map">
            <iframe
              title={`Mapa com a localização da ${clinic.name}`}
              src={mapSrc}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </section>
  );
}
