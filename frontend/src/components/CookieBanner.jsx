import { useState } from 'react';
import { getCookieConsent, setCookieConsent, initAnalytics } from '../utils/analytics.js';

// Banner de consentimento de cookies (LGPD). Só aparece enquanto o usuário não decidiu.
export default function CookieBanner() {
  const [visible, setVisible] = useState(() => getCookieConsent() === null);

  // Se já havia consentimento salvo, apenas inicializa o analytics (sem exibir o banner)
  useState(() => {
    if (getCookieConsent() === true) initAnalytics();
    return null;
  });

  if (!visible) return null;

  function handleChoice(accepted) {
    setCookieConsent(accepted);
    if (accepted) initAnalytics();
    setVisible(false);
  }

  return (
    <div
      className="cookie-banner"
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-title"
      aria-describedby="cookie-desc"
    >
      <h2 id="cookie-title" className="cookie-banner__title">
        Cookies e privacidade
      </h2>
      <p id="cookie-desc" className="cookie-banner__text">
        Usamos cookies de análise para entender como o site é utilizado e melhorar
        sua experiência. Eles só são ativados com o seu consentimento. Saiba mais na{' '}
        <a href="#privacidade">política de privacidade</a>.
      </p>
      <div className="cookie-banner__actions">
        <button type="button" className="btn btn-primary" onClick={() => handleChoice(true)}>
          Aceitar
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => handleChoice(false)}>
          Recusar
        </button>
      </div>
    </div>
  );
}
