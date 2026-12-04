// Serviço de API da landing page.
// Com VITE_API_URL configurada, usa fetch; sem URL ou em caso de falha,
// cai em modo demonstração (slots gerados localmente e reservas no localStorage).

import { clinic, services, workingHours } from '../data/content.js';

const STORAGE_KEY = 'clinica_demo_bookings';

// Lê a URL da API de forma segura (sem barra final)
function getApiUrl() {
  try {
    const value = import.meta.env && import.meta.env.VITE_API_URL;
    return typeof value === 'string' ? value.trim().replace(/\/+$/, '') : '';
  } catch {
    return '';
  }
}

// ---------- Armazenamento local (modo demonstração) ----------

function readBookings() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function writeBookings(list) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Armazenamento indisponível: a reserva só vale para a resposta atual
  }
}

// ---------- Utilitários ----------

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function isValidISODate(dateISO) {
  if (typeof dateISO !== 'string' || !ISO_DATE.test(dateISO)) return false;
  const [y, m, d] = dateISO.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

function toMinutes(time) {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

function pad(n) {
  return String(n).padStart(2, '0');
}

function fromMinutes(total) {
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
}

// Token aleatório de 32 caracteres hexadecimais
function randomToken() {
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (b) => pad(b.toString(16))).join('');
}

function randomProtocol() {
  const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const rand = randomToken().slice(0, 6).toUpperCase();
  return `CLI-${stamp}-${rand}`;
}

// Gera todos os horários do expediente para a data (vazio em dias sem expediente)
function generateSlots(dateISO) {
  if (!isValidISODate(dateISO)) return [];
  const [y, m, d] = dateISO.split('-').map(Number);
  const weekday = new Date(y, m - 1, d).getDay();
  if (!workingHours.weekdays.includes(weekday)) return [];

  const slots = [];
  const end = toMinutes(workingHours.endTime);
  const step = workingHours.slotMinutes;
  for (let t = toMinutes(workingHours.startTime); t + step <= end; t += step) {
    slots.push(fromMinutes(t));
  }

  // Remove horários passados quando a data é hoje
  const now = new Date();
  const todayISO = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  if (dateISO < todayISO) return [];
  if (dateISO === todayISO) {
    const nowMin = now.getHours() * 60 + now.getMinutes();
    return slots.filter((s) => toMinutes(s) > nowMin);
  }
  return slots;
}

function demoAvailableSlots(dateISO) {
  const reserved = readBookings()
    .filter((b) => b.date === dateISO && b.status !== 'cancelled')
    .map((b) => b.time);
  return generateSlots(dateISO).filter((s) => !reserved.includes(s));
}

// ---------- API pública ----------

/** Retorna a lista de horários ("HH:MM") livres para a data (YYYY-MM-DD). */
export async function getAvailableSlots(dateISO) {
  if (!isValidISODate(dateISO)) return [];
  const apiUrl = getApiUrl();
  if (apiUrl) {
    try {
      const res = await fetch(`${apiUrl}/slots?date=${encodeURIComponent(dateISO)}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.slots;
      if (Array.isArray(list)) {
        return list.map((s) => (typeof s === 'string' ? s : s.time)).filter(Boolean);
      }
      throw new Error('Resposta inválida');
    } catch {
      // Cai no modo demonstração
    }
  }
  return demoAvailableSlots(dateISO);
}

function demoCreate(payload) {
  const { date, time, serviceId } = payload || {};
  if (!isValidISODate(date) || typeof time !== 'string') {
    throw new Error('Data ou horário inválido.');
  }
  // Evita reserva duplicada do mesmo horário
  if (!demoAvailableSlots(date).includes(time)) {
    throw new Error('Este horário não está mais disponível. Escolha outro.');
  }
  const service = services.find((s) => s.id === serviceId);
  const protocol = randomProtocol();
  const token = randomToken();

  const list = readBookings();
  list.push({ protocol, token, date, time, serviceId, status: 'confirmed' });
  writeBookings(list);

  return {
    protocol,
    date,
    time,
    serviceName: service ? service.name : '',
    address: clinic.address,
    cancelToken: token,
    demo: true,
  };
}

/** Cria um agendamento. Devolve {protocol, date, time, serviceName, address, demo}. */
export async function createAppointment(payload) {
  const apiUrl = getApiUrl();
  if (apiUrl) {
    try {
      const res = await fetch(`${apiUrl}/appointments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.status === 409) {
        throw Object.assign(new Error('Este horário não está mais disponível.'), { fatal: true });
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const service = services.find((s) => s.id === payload.serviceId);
      return {
        protocol: data.protocol,
        date: data.date || payload.date,
        time: data.time || payload.time,
        serviceName: data.serviceName || (service ? service.name : ''),
        address: data.address || clinic.address,
        demo: false,
      };
    } catch (err) {
      if (err && err.fatal) throw err;
      // Cai no modo demonstração
    }
  }
  return demoCreate(payload);
}

/** Cancela um agendamento pelo token. Devolve {cancelled, demo}. */
export async function cancelAppointment(token) {
  if (typeof token !== 'string' || token.length === 0) {
    throw new Error('Token de cancelamento inválido.');
  }
  const apiUrl = getApiUrl();
  if (apiUrl) {
    try {
      const res = await fetch(`${apiUrl}/appointments/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return { cancelled: true, demo: false };
    } catch {
      // Cai no modo demonstração
    }
  }
  const list = readBookings();
  const found = list.find((b) => b.token === token && b.status !== 'cancelled');
  if (!found) throw new Error('Agendamento não encontrado.');
  found.status = 'cancelled';
  writeBookings(list);
  return { cancelled: true, demo: true };
}
