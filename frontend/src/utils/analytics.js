// Utilitários de analytics: consentimento de cookies, Google Analytics (gtag),
// Meta Pixel e captura de parâmetros UTM. Nada é carregado sem consentimento.

const CONSENT_KEY = 'clinica_cookie_consent';
const UTM_KEY = 'clinica_utm';

// Eventos suportados pela landing page
export const EVENTS = {
  PAGE_VIEW: 'page_view',
  CTA_CLICK: 'cta_click',
  FORM_START: 'form_start',
  FORM_SUBMIT: 'form_submit',
  WHATSAPP_CLICK: 'whatsapp_click',
};

let initialized = false;

// Lê uma variável de ambiente do Vite com segurança
function getEnv(name) {
  try {
    const value = import.meta.env && import.meta.env[name];
    return typeof value === 'string' ? value.trim() : '';
  } catch {
    return '';
  }
}

function safeStorageGet(storage, key) {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function safeStorageSet(storage, key, value) {
  try {
    storage.setItem(key, value);
  } catch {
    // Armazenamento indisponível (modo privado, etc.): ignora
  }
}

/**
 * Retorna o consentimento salvo: true (aceito), false (recusado)
 * ou null (ainda não respondeu).
 */
export function getCookieConsent() {
  if (typeof window === 'undefined') return null;
  const value = safeStorageGet(window.localStorage, CONSENT_KEY);
  if (value === 'accepted') return true;
  if (value === 'declined') return false;
  return null;
}

/** Salva a decisão do usuário sobre cookies de analytics. */
export function setCookieConsent(accepted) {
  if (typeof window === 'undefined') return;
  safeStorageSet(window.localStorage, CONSENT_KEY, accepted ? 'accepted' : 'declined');
}

function loadScript(src) {
  const script = document.createElement('script');
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

function initGtag(gaId) {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', gaId, { anonymize_ip: true });
  loadScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`);
}

function initMetaPixel(pixelId) {
  if (window.fbq) return;
  const fbq = function fbq() {
    if (fbq.callMethod) {
      fbq.callMethod.apply(fbq, arguments);
    } else {
      fbq.queue.push(arguments);
    }
  };
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = '2.0';
  fbq.queue = [];
  window.fbq = fbq;
  loadScript('https://connect.facebook.net/en_US/fbevents.js');
  window.fbq('init', pixelId);
  window.fbq('track', 'PageView');
}

/**
 * Carrega gtag e Meta Pixel de forma assíncrona, somente se houver
 * consentimento e os ids estiverem configurados.
 */
export function initAnalytics() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (initialized) return true;
  if (getCookieConsent() !== true) return false;

  const gaId = getEnv('VITE_GA_ID');
  const pixelId = getEnv('VITE_META_PIXEL_ID');
  if (!gaId && !pixelId) return false;

  if (gaId) initGtag(gaId);
  if (pixelId) initMetaPixel(pixelId);
  initialized = true;
  return true;
}

/** Dispara um evento nas ferramentas ativas; sem consentimento, não faz nada. */
export function trackEvent(name, params = {}) {
  if (typeof window === 'undefined' || !name) return;
  if (getCookieConsent() !== true) return;
  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', name, params);
    }
    if (typeof window.fbq === 'function') {
      if (name === EVENTS.PAGE_VIEW) return;
      window.fbq('trackCustom', name, params);
    }
  } catch {
    // Falhas de analytics nunca devem quebrar a página
  }
}

/**
 * Lê utm_source e utm_campaign da URL, guarda na sessão e devolve.
 * Sem parâmetros na URL, devolve os valores guardados anteriormente.
 */
export function captureUtm() {
  const empty = { utm_source: '', utm_campaign: '' };
  if (typeof window === 'undefined') return empty;

  let stored = empty;
  const raw = safeStorageGet(window.sessionStorage, UTM_KEY);
  if (raw) {
    try {
      stored = { ...empty, ...JSON.parse(raw) };
    } catch {
      stored = empty;
    }
  }

  const search = new URLSearchParams(window.location.search);
  const source = (search.get('utm_source') || '').slice(0, 100);
  const campaign = (search.get('utm_campaign') || '').slice(0, 100);

  if (source || campaign) {
    stored = {
      utm_source: source || stored.utm_source,
      utm_campaign: campaign || stored.utm_campaign,
    };
    safeStorageSet(window.sessionStorage, UTM_KEY, JSON.stringify(stored));
  }
  return stored;
}
