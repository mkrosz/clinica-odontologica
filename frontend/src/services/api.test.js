import { describe, it, expect, beforeEach } from 'vitest';
import { getAvailableSlots, createAppointment, cancelAppointment } from './api.js';

// Retorna a próxima segunda-feira daqui a pelo menos 7 dias (YYYY-MM-DD)
function nextMonday() {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  while (d.getDay() !== 1) d.setDate(d.getDate() + 1);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Retorna o próximo domingo (sem expediente)
function nextSunday() {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  while (d.getDay() !== 0) d.setDate(d.getDate() + 1);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

describe('API em modo demonstração', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('gera slots em dia útil', async () => {
    const slots = await getAvailableSlots(nextMonday());
    expect(slots.length).toBeGreaterThan(0);
    expect(slots[0]).toBe('08:00');
    expect(slots).toContain('17:00');
    expect(slots).not.toContain('18:00');
  });

  it('não gera slots em dia sem expediente ou data inválida', async () => {
    expect(await getAvailableSlots(nextSunday())).toEqual([]);
    expect(await getAvailableSlots('data-invalida')).toEqual([]);
  });

  it('remove da lista o slot reservado e gera protocolo', async () => {
    const date = nextMonday();
    const result = await createAppointment({
      serviceId: 'restauracao-resina',
      date,
      time: '09:00',
    });
    expect(result.protocol).toMatch(/^CLI-\d{8}-[0-9A-F]{6}$/);
    expect(result.demo).toBe(true);
    expect(result.date).toBe(date);
    expect(result.time).toBe('09:00');
    expect(result.serviceName).not.toBe('');
    expect(result.cancelToken).toHaveLength(32);

    const slots = await getAvailableSlots(date);
    expect(slots).not.toContain('09:00');
  });

  it('evita reserva duplicada do mesmo horário', async () => {
    const payload = { serviceId: 'restauracao-resina', date: nextMonday(), time: '10:00' };
    await createAppointment(payload);
    await expect(createAppointment(payload)).rejects.toThrow();
  });

  it('cancelamento libera o horário', async () => {
    const date = nextMonday();
    const { cancelToken } = await createAppointment({
      serviceId: 'troca-amalgama',
      date,
      time: '11:00',
    });
    const res = await cancelAppointment(cancelToken);
    expect(res.cancelled).toBe(true);
    expect(await getAvailableSlots(date)).toContain('11:00');
    await expect(cancelAppointment('inexistente')).rejects.toThrow();
  });
});
