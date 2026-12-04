# Clínica Odontológica — Landing page de agendamento

Landing page de uma clínica odontológica com foco em **restauração dentária**. O visitante conhece os serviços da Dra. Marlene, vê casos de antes e depois e solicita um horário disponível.

**Prévia online:** https://mkrosz.github.io/clinica-odontologica/

A prévia é atualizada pelo GitHub Actions a cada push. Ela **não tem backend**. Funciona em **modo demonstração**: a disponibilidade e os agendamentos são simulados no navegador com `localStorage`.

> Este projeto foi gerado por IA (Fábrica de Software) a partir dos requisitos. Revise o código, o conteúdo e os textos de LGPD antes de colocá-lo em produção.

## O que o projeto faz

- **Hero** com proposta de valor e botão "Agendar avaliação".
- **Serviços** de restauração, com botão que pré-seleciona o serviço no formulário.
- **Formulário de agendamento** com validação, calendário, horários disponíveis, período preferido, observações e consentimento LGPD.
- **Confirmação** na tela com protocolo, data, hora, serviço e endereço.
- **Galeria** de casos antes e depois, com comparador por slider.
- **Contato** por telefone, WhatsApp (botão flutuante), horários, mapa e rota.
- **Banner de cookies**. O analytics (Google Analytics e Meta Pixel) só é carregado depois do aceite.
- **Política de privacidade** resumida no rodapé.
- HTML semântico, acessibilidade, layout responsivo e dados estruturados (schema.org `Dentist`).

## Stack

- React 18 e Vite
- JavaScript (ESM)
- CSS puro
- Vitest, React Testing Library e jsdom

## Estrutura de pastas

```
.
├── README.md
├── .gitignore
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── .env.example
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── styles.css
        ├── data/content.js          # conteúdo editável (clínica, serviços, galeria, horários)
        ├── utils/
        │   ├── validation.js        # validação do formulário
        │   ├── validation.test.js
        │   └── analytics.js         # consentimento, GA, Meta Pixel, UTM
        ├── services/
        │   ├── api.js               # API real ou modo demonstração
        │   └── api.test.js
        └── components/
            ├── Hero.jsx
            ├── Services.jsx
            ├── BookingForm.jsx
            ├── Gallery.jsx
            ├── Contact.jsx          # Contact e WhatsAppButton
            ├── CookieBanner.jsx
            └── Footer.jsx
```

## Como instalar e rodar

Todos os comandos são executados dentro de `frontend/`:

```bash
cd frontend
npm install
cp .env.example .env   # opcional: preencha as variáveis
npm run dev            # servidor de desenvolvimento
npm test               # testes (Vitest)
npm run build          # build de produção em frontend/dist
```

## Variáveis de ambiente

Definidas em `frontend/.env` (veja `frontend/.env.example`). Todas são opcionais e começam vazias.

| Variável | Uso |
|---|---|
| `VITE_API_URL` | URL do backend. Sem ela, ou se ela falhar, o app usa o modo demonstração. |
| `VITE_WHATSAPP_NUMBER` | Número do WhatsApp (com DDI e DDD, só dígitos). |
| `VITE_GA_ID` | ID do Google Analytics. |
| `VITE_META_PIXEL_ID` | ID do Meta Pixel. |

O `base` do Vite não é fixado. O caminho correto para o GitHub Pages é passado no momento do build.

## Telas e seções

Página única, sem roteador, com rolagem suave pelos ids `#agendamento`, `#servicos`, `#galeria`, `#contato` e `#privacidade`.

## Modo demonstração

Sem `VITE_API_URL`, o módulo `services/api.js`:

- gera os horários a partir de `workingHours`;
- remove os horários já reservados, guardados no `localStorage`;
- evita reserva duplicada;
- gera protocolo e token de cancelamento aleatórios.

A confirmação exibe um aviso de que se trata de uma simulação. Nenhum e-mail é enviado.

## O que o backend futuro deve cobrir

- **Painel administrativo** para agenda, solicitações, bloqueios, expedientes e serviços, com autenticação segura.
- **E-mails e notificações**: confirmação ao paciente, aviso de nova solicitação à recepção, cancelamento e reagendamento por link com token.
- **Anti-spam**: captcha ou limite de requisições, validação no servidor e reserva temporária de horários.
- **LGPD**: registro do consentimento e da versão do termo, solicitações de exclusão em até 15 dias, e minimização e retenção dos dados.
- **Backup, monitoramento e disponibilidade**, com HTTPS e cabeçalhos de segurança.
- **Analytics** de conversões associado aos agendamentos.
