import { clinic, PRIVACY_VERSION } from '../data/content.js';

// Remove tudo que não for dígito para montar links tel: e wa.me
const onlyDigits = (value) => String(value || '').replace(/\D/g, '');

// Seção resumida da política de privacidade (LGPD)
function PrivacyPolicy() {
  return (
    <section id="privacidade" className="privacy" aria-labelledby="privacidade-titulo">
      <h2 id="privacidade-titulo">Política de Privacidade</h2>
      <p className="privacy-version">Versão do termo: {PRIVACY_VERSION}</p>
      <p>
        Coletamos nome, telefone, e-mail e as informações do agendamento apenas para
        marcar, confirmar, reagendar ou cancelar sua consulta, e para entrar em contato
        sobre ela. Seus dados não são vendidos nem compartilhados para fins diferentes
        dessa finalidade.
      </p>
      <p>
        Cookies de análise e marketing só são usados se você aceitar no aviso de cookies.
        Você pode recusar sem prejuízo ao agendamento.
      </p>
      <p>
        Não informe dados clínicos sensíveis nos campos de observações do formulário.
        Esses assuntos serão tratados diretamente na consulta.
      </p>
      <h3>Seus direitos</h3>
      <p>
        Você pode solicitar acesso, correção ou exclusão dos seus dados pessoais a
        qualquer momento. Para pedir a exclusão, envie uma mensagem por WhatsApp ou
        telefone informando seu nome completo e o e-mail usado no agendamento. A
        solicitação será atendida em até 15 dias.
      </p>
    </section>
  );
}

// Rodapé com contatos e política de privacidade
export default function Footer() {
  const whatsappLink = `https://wa.me/${onlyDigits(clinic.whatsappNumber)}`;

  return (
    <footer className="footer">
      <div className="footer-contacts">
        <h2 className="footer-title">{clinic.name}</h2>
        <address>
          <p>{clinic.address}</p>
          <p>
            Telefone:{' '}
            <a href={`tel:+55${onlyDigits(clinic.phone)}`}>{clinic.phone}</a>
          </p>
          <p>
            WhatsApp:{' '}
            <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
              Enviar mensagem
            </a>
          </p>
        </address>
        <p>
          <a href="#privacidade">Política de privacidade</a>
        </p>
      </div>

      <PrivacyPolicy />

      <p className="footer-copy">
        © {new Date().getFullYear()} {clinic.name}. Todos os direitos reservados.
      </p>
    </footer>
  );
}
