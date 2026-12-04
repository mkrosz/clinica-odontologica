import { describe, it, expect } from 'vitest';
import {
  isValidBrazilianPhone,
  isValidEmail,
  formatPhone,
  validateBookingForm,
} from './validation.js';

// Valores válidos usados como base nos testes do formulário
const validValues = {
  name: 'Maria da Silva',
  phone: '(11) 91234-5678',
  email: 'maria@exemplo.com.br',
  serviceId: 'restauracao-resina',
  date: '2030-01-15',
  time: '09:00',
  consent: true,
};

describe('isValidBrazilianPhone', () => {
  it('aceita celular com 9 dígitos e formatação', () => {
    expect(isValidBrazilianPhone('(11) 91234-5678')).toBe(true);
    expect(isValidBrazilianPhone('11912345678')).toBe(true);
  });

  it('aceita telefone fixo com 8 dígitos', () => {
    expect(isValidBrazilianPhone('(11) 3123-4567')).toBe(true);
  });

  it('aceita código do país 55', () => {
    expect(isValidBrazilianPhone('+55 11 91234-5678')).toBe(true);
  });

  it('rejeita números curtos, longos ou sem DDD', () => {
    expect(isValidBrazilianPhone('91234-5678')).toBe(false);
    expect(isValidBrazilianPhone('1191234567890')).toBe(false);
    expect(isValidBrazilianPhone('')).toBe(false);
    expect(isValidBrazilianPhone(null)).toBe(false);
  });

  it('rejeita DDD inválido e celular que não começa com 9', () => {
    expect(isValidBrazilianPhone('(05) 91234-5678')).toBe(false);
    expect(isValidBrazilianPhone('(11) 81234-5678')).toBe(false);
  });
});

describe('isValidEmail', () => {
  it('aceita e-mails válidos', () => {
    expect(isValidEmail('a@b.com')).toBe(true);
    expect(isValidEmail('  nome.sobrenome@dominio.com.br ')).toBe(true);
  });

  it('rejeita e-mails inválidos', () => {
    expect(isValidEmail('')).toBe(false);
    expect(isValidEmail('semarroba.com')).toBe(false);
    expect(isValidEmail('a@b')).toBe(false);
    expect(isValidEmail('a b@c.com')).toBe(false);
    expect(isValidEmail(undefined)).toBe(false);
  });
});

describe('formatPhone', () => {
  it('formata celular e fixo durante a digitação', () => {
    expect(formatPhone('11912345678')).toBe('(11) 91234-5678');
    expect(formatPhone('1131234567')).toBe('(11) 3123-4567');
    expect(formatPhone('119')).toBe('(11) 9');
    expect(formatPhone('')).toBe('');
  });
});

describe('validateBookingForm', () => {
  it('retorna objeto vazio quando tudo é válido', () => {
    expect(validateBookingForm(validValues)).toEqual({});
  });

  it('exige todos os campos obrigatórios', () => {
    const errors = validateBookingForm({});
    expect(Object.keys(errors).sort()).toEqual(
      ['consent', 'date', 'email', 'name', 'phone', 'serviceId', 'time'].sort()
    );
  });

  it('exige o consentimento LGPD', () => {
    const errors = validateBookingForm({ ...validValues, consent: false });
    expect(errors.consent).toBeTruthy();
    expect(Object.keys(errors)).toEqual(['consent']);
  });

  it('valida nome curto, telefone e e-mail inválidos', () => {
    const errors = validateBookingForm({
      ...validValues,
      name: 'Al',
      phone: '123',
      email: 'invalido',
    });
    expect(errors.name).toBeTruthy();
    expect(errors.phone).toBeTruthy();
    expect(errors.email).toBeTruthy();
    expect(errors.date).toBeUndefined();
  });

  it('funciona sem argumentos', () => {
    expect(Object.keys(validateBookingForm())).toHaveLength(7);
  });
});
