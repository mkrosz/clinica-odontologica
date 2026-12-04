// Utilitários de validação do formulário de agendamento.
// Sem dependências externas e sem acesso à rede.

/** Remove tudo que não for dígito. */
function onlyDigits(value) {
  return String(value ?? '').replace(/\D/g, '');
}

/**
 * Valida telefone brasileiro: DDD (2 dígitos, 11 a 99) + 8 ou 9 dígitos.
 * Aceita código do país 55 opcional e formatação livre.
 */
export function isValidBrazilianPhone(phone) {
  let digits = onlyDigits(phone);
  // Remove o código do país quando presente (55 + 10 ou 11 dígitos)
  if ((digits.length === 12 || digits.length === 13) && digits.startsWith('55')) {
    digits = digits.slice(2);
  }
  if (digits.length !== 10 && digits.length !== 11) return false;
  const ddd = Number(digits.slice(0, 2));
  if (ddd < 11 || ddd > 99 || digits[1] === '0') return false;
  const number = digits.slice(2);
  // Celular (9 dígitos) deve começar com 9
  if (number.length === 9 && number[0] !== '9') return false;
  // Fixo (8 dígitos) começa de 2 a 5 (aceita também 6 a 9 para linhas antigas de celular)
  if (number.length === 8 && number[0] === '0') return false;
  return true;
}

/** Valida e-mail com uma checagem simples e segura. */
export function isValidEmail(email) {
  const value = String(email ?? '').trim();
  if (value.length === 0 || value.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
}

/** Formata telefone enquanto o usuário digita: (11) 91234-5678. */
export function formatPhone(value) {
  const digits = onlyDigits(value).slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

/**
 * Valida os valores do formulário.
 * Retorna um objeto com mensagens de erro por campo; vazio quando válido.
 */
export function validateBookingForm(values = {}) {
  const errors = {};
  const name = String(values.name ?? '').trim();

  if (!name) {
    errors.name = 'Informe seu nome completo.';
  } else if (name.length < 3) {
    errors.name = 'O nome deve ter pelo menos 3 caracteres.';
  }

  if (!String(values.phone ?? '').trim()) {
    errors.phone = 'Informe seu telefone.';
  } else if (!isValidBrazilianPhone(values.phone)) {
    errors.phone = 'Informe um telefone válido com DDD.';
  }

  if (!String(values.email ?? '').trim()) {
    errors.email = 'Informe seu e-mail.';
  } else if (!isValidEmail(values.email)) {
    errors.email = 'Informe um e-mail válido.';
  }

  if (!values.serviceId) {
    errors.serviceId = 'Selecione o serviço desejado.';
  }

  if (!values.date) {
    errors.date = 'Escolha uma data.';
  }

  if (!values.time) {
    errors.time = 'Escolha um horário disponível.';
  }

  if (!values.consent) {
    errors.consent = 'É necessário aceitar a política de privacidade.';
  }

  return errors;
}
