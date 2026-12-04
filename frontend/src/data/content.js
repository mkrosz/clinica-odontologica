// Conteúdo editável da landing page. Altere aqui textos, serviços, galeria e horários
// sem precisar mexer nos componentes.

// Versão do termo de privacidade (registrada junto ao consentimento LGPD)
export const PRIVACY_VERSION = '1.0';

// Dados da clínica (valores de exemplo: substitua pelos reais)
export const clinic = {
  name: 'Clínica Odontológica Dra. Marlene',
  doctor: 'Dra. Marlene',
  address: 'Rua das Flores, 123, Sala 45 - Centro, São Paulo - SP, 01000-000',
  phone: '(11) 3000-0000',
  // Número com DDI + DDD; pode ser sobrescrito por VITE_WHATSAPP_NUMBER
  whatsappNumber: import.meta.env?.VITE_WHATSAPP_NUMBER || '5511900000000',
  hours: [
    'Segunda a sexta: 08h às 18h',
    'Sábado: fechado',
    'Domingo: fechado',
  ],
  mapQuery: 'Rua das Flores, 123, Centro, São Paulo - SP',
};

// Serviços de restauração dentária (descrição com até 300 caracteres)
export const services = [
  {
    id: 'restauracao-resina',
    name: 'Restauração em resina composta',
    description:
      'Reconstrução do dente com resina da cor do seu sorriso, de forma conservadora e estética, devolvendo forma, função e aparência natural.',
    indication: 'Cáries pequenas e médias, dentes lascados ou desgastados.',
    durationMinutes: 45,
  },
  {
    id: 'restauracao-porcelana',
    name: 'Restauração em porcelana (inlay/onlay)',
    description:
      'Peças em porcelana feitas sob medida para restaurar dentes bastante destruídos, com alta resistência, durabilidade e acabamento muito natural.',
    indication: 'Dentes posteriores com grande perda de estrutura.',
    durationMinutes: 60,
  },
  {
    id: 'troca-amalgama',
    name: 'Troca de restaurações antigas',
    description:
      'Substituição de restaurações escurecidas, infiltradas ou fraturadas por materiais modernos, prevenindo novas cáries e melhorando a estética.',
    indication: 'Restaurações antigas com manchas, fraturas ou infiltração.',
    durationMinutes: 60,
  },
  {
    id: 'reconstrucao-dental',
    name: 'Reconstrução de dente fraturado',
    description:
      'Recuperação de dentes quebrados ou muito comprometidos, avaliando a necessidade de pinos ou coroas para devolver a mastigação confortável.',
    indication: 'Fraturas após trauma, dentes tratados com canal.',
    durationMinutes: 90,
  },
  {
    id: 'facetas-estetica',
    name: 'Restauração estética anterior',
    description:
      'Correção de forma, cor e tamanho dos dentes da frente com resina ou laminados, harmonizando o sorriso com resultado discreto.',
    indication: 'Dentes anteriores manchados, desgastados ou com espaços.',
    durationMinutes: 60,
  },
];

// Gera uma imagem SVG de exemplo como data URI (sem depender de arquivos externos)
const svg = (fundo, dente, detalhe) =>
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">` +
      `<rect width="600" height="400" fill="${fundo}"/>` +
      `<path d="M200 120c40-30 80 0 100 0s60-30 100 0c30 30 10 110-10 170-10 30-30 30-40-10-8-30-20-50-40-50s-32 20-40 50c-10 40-30 40-40 10-20-60-50-140-30-170z" fill="${dente}" stroke="#555" stroke-width="4"/>` +
      detalhe +
      `</svg>`
  );

const antes = (cor) => svg('#e8eef3', '#e6d9b0', `<circle cx="300" cy="150" r="22" fill="${cor}"/>`);
const depois = () => svg('#e8f3ee', '#ffffff', '');

// Casos de antes e depois (imagens de exemplo)
export const galleryCases = [
  {
    id: 'caso-1',
    serviceId: 'restauracao-resina',
    procedure: 'Restauração em resina',
    caption: 'Molar com cárie média restaurado em resina composta.',
    alt: 'Comparação de molar com cárie e depois da restauração em resina',
    beforeUrl: antes('#6b4a2b'),
    afterUrl: depois(),
  },
  {
    id: 'caso-2',
    serviceId: 'restauracao-porcelana',
    procedure: 'Onlay em porcelana',
    caption: 'Dente posterior reabilitado com onlay de porcelana.',
    alt: 'Comparação de dente posterior destruído e depois do onlay em porcelana',
    beforeUrl: antes('#4a3a2a'),
    afterUrl: depois(),
  },
  {
    id: 'caso-3',
    serviceId: 'troca-amalgama',
    procedure: 'Troca de restauração antiga',
    caption: 'Restauração escurecida substituída por resina da cor do dente.',
    alt: 'Comparação de restauração escurecida e depois da troca por resina',
    beforeUrl: antes('#333333'),
    afterUrl: depois(),
  },
  {
    id: 'caso-4',
    serviceId: 'reconstrucao-dental',
    procedure: 'Reconstrução de fratura',
    caption: 'Dente fraturado reconstruído, devolvendo forma e função.',
    alt: 'Comparação de dente fraturado e depois da reconstrução',
    beforeUrl: antes('#7a5c3c'),
    afterUrl: depois(),
  },
  {
    id: 'caso-5',
    serviceId: 'facetas-estetica',
    procedure: 'Restauração estética anterior',
    caption: 'Dente da frente lascado com forma e cor corrigidas.',
    alt: 'Comparação de dente anterior lascado e depois da restauração estética',
    beforeUrl: antes('#a98c5a'),
    afterUrl: depois(),
  },
  {
    id: 'caso-6',
    serviceId: 'restauracao-resina',
    procedure: 'Restauração em resina',
    caption: 'Cárie próxima à gengiva tratada com resina composta.',
    alt: 'Comparação de dente com cárie cervical e depois da restauração',
    beforeUrl: antes('#5a3d22'),
    afterUrl: depois(),
  },
];

// Expediente usado para gerar horários disponíveis
// weekdays: 0 = domingo, 1 = segunda ... 6 = sábado
export const workingHours = {
  weekdays: [1, 2, 3, 4, 5],
  slotMinutes: 60,
  startTime: '08:00',
  endTime: '18:00',
};
