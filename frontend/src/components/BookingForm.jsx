import { useEffect, useRef, useState } from 'react';
import { services, workingHours, PRIVACY_VERSION } from '../data/content.js';
import { validateBookingForm, formatPhone } from '../utils/validation.js';
import { getAvailableSlots, createAppointment } from '../services/api.js';
import { trackEvent, captureUtm } from '../utils/analytics.js';

// Retorna a data de hoje no formato YYYY-MM-DD (fuso local)
function todayISO() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

// Verifica se a data cai em um dia de expediente
function isWorkingDay(dateISO) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateISO)) return false;
  const [y, m, d] = dateISO.split('-').map(Number);
  return workingHours.weekdays.includes(new Date(y, m - 1, d).getDay());
}

// Formata YYYY-MM-DD como DD/MM/YYYY
function formatDateBR(dateISO) {
  const [y, m, d] = String(dateISO).split('-');
  return `${d}/${m}/${y}`;
}

const INITIAL_VALUES = {
  name: '',
  phone: '',
  email: '',
  serviceId: '',
  date: '',
  time: '',
  period: '',
  notes: '',
  consent: false,
};

export default function BookingForm({ selectedServiceId = '' }) {
  const [values, setValues] = useState({ ...INITIAL_VALUES, serviceId: selectedServiceId || '' });
  const [errors, setErrors] = useState({});
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const startedRef = useRef(false);

  // Pré-seleciona o serviço escolhido nos cards
  useEffect(() => {
    if (selectedServiceId) {
      setValues((v) => ({ ...v, serviceId: selectedServiceId }));
      setErrors((e) => ({ ...e, serviceId: undefined }));
    }
  }, [selectedServiceId]);

  // Carrega horários quando a data muda
  useEffect(() => {
    let cancelled = false;
    if (!values.date) {
      setSlots([]);
      return undefined;
    }
    setLoadingSlots(true);
    getAvailableSlots(values.date)
      .then((list) => {
        if (!cancelled) setSlots(list);
      })
      .catch(() => {
        if (!cancelled) setSlots([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });
    return () => {
      cancelled = true;
    };
  }, [values.date]);

  // Dispara form_start uma única vez na primeira interação
  function markStarted() {
    if (!startedRef.current) {
      startedRef.current = true;
      trackEvent('form_start');
    }
  }

  function setField(name, value) {
    markStarted();
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  }

  function handleDateChange(e) {
    const date = e.target.value;
    markStarted();
    if (date && (date < todayISO() || !isWorkingDay(date))) {
      setValues((v) => ({ ...v, date: '', time: '' }));
      setErrors((er) => ({
        ...er,
        date: 'Escolha um dia útil de atendimento (segunda a sexta), a partir de hoje.',
      }));
      return;
    }
    setValues((v) => ({ ...v, date, time: '' }));
    setErrors((er) => ({ ...er, date: undefined, time: undefined }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError('');
    const found = validateBookingForm(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      const utm = captureUtm();
      const result = await createAppointment({
        name: values.name.trim(),
        phone: values.phone,
        email: values.email.trim(),
        serviceId: values.serviceId,
        date: values.date,
        time: values.time,
        period: values.period,
        notes: values.notes.trim(),
        consent: true,
        privacyVersion: PRIVACY_VERSION,
        utm_source: utm.utm_source,
        utm_campaign: utm.utm_campaign,
      });
      trackEvent('form_submit', { service: values.serviceId });
      setConfirmation(result);
    } catch (err) {
      setSubmitError(err && err.message ? err.message : 'Não foi possível agendar. Tente novamente.');
      // Atualiza a lista, pois o horário pode ter sido ocupado
      getAvailableSlots(values.date).then(setSlots).catch(() => {});
    } finally {
      setSubmitting(false);
    }
  }

  function handleNew() {
    setConfirmation(null);
    setValues({ ...INITIAL_VALUES });
    setErrors({});
    setSlots([]);
    startedRef.current = false;
  }

  if (confirmation) {
    return (
      <section id="agendamento" className="section booking" aria-labelledby="agendamento-titulo">
        <div className="container">
          <h2 id="agendamento-titulo">Agendamento confirmado</h2>
          <div className="confirmation" role="status">
            <p>
              Obrigado! Sua solicitação foi registrada. Guarde o protocolo abaixo.
            </p>
            <dl>
              <dt>Protocolo</dt>
              <dd>{confirmation.protocol}</dd>
              <dt>Data</dt>
              <dd>{formatDateBR(confirmation.date)}</dd>
              <dt>Horário</dt>
              <dd>{confirmation.time}</dd>
              <dt>Serviço</dt>
              <dd>{confirmation.serviceName}</dd>
              <dt>Endereço</dt>
              <dd>{confirmation.address}</dd>
            </dl>
            {confirmation.demo && (
              <p className="demo-notice">
                Modo demonstração: este agendamento é apenas uma simulação salva neste navegador e
                nenhum e-mail foi enviado.
              </p>
            )}
            <button type="button" className="btn btn-secondary" onClick={handleNew}>
              Fazer novo agendamento
            </button>
          </div>
        </div>
      </section>
    );
  }

  const minDate = todayISO();
  const err = (field) => (errors[field] ? `${field}-erro` : undefined);

  return (
    <section id="agendamento" className="section booking" aria-labelledby="agendamento-titulo">
      <div className="container">
        <h2 id="agendamento-titulo">Agende sua avaliação</h2>
        <p>Preencha os dados e escolha um horário disponível com a {`Dra. Marlene`}.</p>

        <form className="booking-form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="name">Nome completo</label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              value={values.name}
              onChange={(e) => setField('name', e.target.value)}
              aria-invalid={errors.name ? 'true' : 'false'}
              aria-describedby={err('name')}
              required
            />
            {errors.name && (
              <p id="name-erro" className="field-error" role="alert">{errors.name}</p>
            )}
          </div>

          <div className="field">
            <label htmlFor="phone">Telefone com DDD</label>
            <input
              id="phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="(11) 91234-5678"
              value={values.phone}
              onChange={(e) => setField('phone', formatPhone(e.target.value))}
              aria-invalid={errors.phone ? 'true' : 'false'}
              aria-describedby={err('phone')}
              required
            />
            {errors.phone && (
              <p id="phone-erro" className="field-error" role="alert">{errors.phone}</p>
            )}
          </div>

          <div className="field">
            <label htmlFor="email">E-mail</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={(e) => setField('email', e.target.value)}
              aria-invalid={errors.email ? 'true' : 'false'}
              aria-describedby={err('email')}
              required
            />
            {errors.email && (
              <p id="email-erro" className="field-error" role="alert">{errors.email}</p>
            )}
          </div>

          <div className="field">
            <label htmlFor="serviceId">Serviço</label>
            <select
              id="serviceId"
              name="serviceId"
              value={values.serviceId}
              onChange={(e) => setField('serviceId', e.target.value)}
              aria-invalid={errors.serviceId ? 'true' : 'false'}
              aria-describedby={err('serviceId')}
              required
            >
              <option value="">Selecione um serviço</option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            {errors.serviceId && (
              <p id="serviceId-erro" className="field-error" role="alert">{errors.serviceId}</p>
            )}
          </div>

          <div className="field">
            <label htmlFor="date">Data (segunda a sexta)</label>
            <input
              id="date"
              name="date"
              type="date"
              min={minDate}
              value={values.date}
              onChange={handleDateChange}
              aria-invalid={errors.date ? 'true' : 'false'}
              aria-describedby={err('date')}
              required
            />
            {errors.date && (
              <p id="date-erro" className="field-error" role="alert">{errors.date}</p>
            )}
          </div>

          <fieldset className="field slots" aria-describedby={err('time')}>
            <legend>Horário disponível</legend>
            {!values.date && <p>Escolha uma data para ver os horários.</p>}
            {values.date && loadingSlots && <p role="status">Carregando horários...</p>}
            {values.date && !loadingSlots && slots.length === 0 && (
              <p role="status">Nenhum horário disponível nesta data. Escolha outra.</p>
            )}
            <div className="slot-list">
              {!loadingSlots &&
                slots.map((slot) => (
                  <label key={slot} className={`slot${values.time === slot ? ' selected' : ''}`}>
                    <input
                      type="radio"
                      name="time"
                      value={slot}
                      checked={values.time === slot}
                      onChange={() => setField('time', slot)}
                    />
                    <span>{slot}</span>
                  </label>
                ))}
            </div>
            {errors.time && (
              <p id="time-erro" className="field-error" role="alert">{errors.time}</p>
            )}
          </fieldset>

          <div className="field">
            <label htmlFor="period">Período preferido (opcional)</label>
            <select
              id="period"
              name="period"
              value={values.period}
              onChange={(e) => setField('period', e.target.value)}
            >
              <option value="">Sem preferência</option>
              <option value="manha">Manhã</option>
              <option value="tarde">Tarde</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="notes">Observações (opcional)</label>
            <textarea
              id="notes"
              name="notes"
              rows="3"
              maxLength={500}
              value={values.notes}
              onChange={(e) => setField('notes', e.target.value)}
              aria-describedby="notes-aviso"
            />
            <p id="notes-aviso" className="field-hint">
              Não informe dados clínicos sensíveis (diagnósticos, exames ou medicamentos). Esses
              assuntos serão tratados na consulta.
            </p>
          </div>

          <div className="field consent">
            <label htmlFor="consent" className="checkbox-label">
              <input
                id="consent"
                name="consent"
                type="checkbox"
                checked={values.consent}
                onChange={(e) => setField('consent', e.target.checked)}
                aria-invalid={errors.consent ? 'true' : 'false'}
                aria-describedby={err('consent')}
              />
              <span>
                Li e concordo com a <a href="#privacidade">política de privacidade</a> e autorizo o
                uso dos meus dados para fins de agendamento.
              </span>
            </label>
            {errors.consent && (
              <p id="consent-erro" className="field-error" role="alert">{errors.consent}</p>
            )}
          </div>

          {submitError && (
            <p className="form-error" role="alert">{submitError}</p>
          )}

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Enviando...' : 'Solicitar agendamento'}
          </button>
        </form>
      </div>
    </section>
  );
}
