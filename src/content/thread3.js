// Intervenção 3 — semanas antes da aprovação final da Torre Anil.
// Conteúdo puro: nenhuma regra de estado vive neste arquivo.

export const THREAD3 = {
  thread: {
    id: 'thread3',
    bookTitle: 'Sussurros na Estrutura',
    locale: 'tower',
    entryScene: 't3-site',
  },
  scenes: {
    't3-site': {
      id: 't3-site',
      locale: 'office',
      title: 'Sussurros na Estrutura',
      lines: [
        {
          who: 'narration',
          text: 'Semanas antes da aprovação final do projeto da Torre Anil. O departamento de planejamento urbano cheira a café frio e papel carbono.',
        },
        {
          who: 'malady',
          text: 'Vinte e oito anos. Eu tinha acesso aos dados preliminares naquela época — e deixei que ficassem parados na gaveta.',
        },
        {
          who: 'narration',
          text: 'Sobre a mesa, os blueprints de Marcus Thorne: anotações à mão, margens tomadas por cálculos sobre o desenho arrojado da torre.',
        },
        {
          who: 'young-malady',
          text: 'Essas cargas... o sistema de contra-vento não fecha. Alguém deveria ter visto isso antes do relatório final.',
        },
        {
          who: 'malady',
          text: `Marcus Thorne. Eu li sobre o que aconteceu com ele depois... sua carreira arruinada. Se eu tivesse procurado por ele... talvez...`,
        },
        {
          who: 'narration',
          text: 'Do corredor chega o eco de uma reunião fechada. A voz de Thorne, firme, insiste em uma revisão do projeto.',
        },
        {
          who: 'marcus',
          text: 'Não é alarme. É um erro de cálculo com nome e sobrenome, e vai custar caro se ninguém corrigir antes da assinatura.',
        },
        {
          who: 'narration',
          text: 'Uma risada contida. Alguém repete a palavra "alarmista" no corredor como se fosse uma sentença.',
        },
        {
          who: 'young-malady',
          text: 'Estão desacreditando ele. Ouvi dizer que querem afastá-lo da obra antes da aprovação.',
        },
        {
          who: 'malady',
          text: 'Eu sabia, em silêncio, que ele tinha razão. O conhecimento de amanhã não me deu coragem naquele dia.',
        },
        {
          who: 'narration',
          text: 'A chance está ali: os papéis na mesa, o homem no corredor, o relógio correndo para a aprovação final.',
        },
      ],
      observations: [
        {
          id: 'blueprints',
          label: 'Os blueprints de Thorne',
          text: 'A planta corrigida à mão contradiz o relatório oficial. Os dados preliminares que você guarda reforçam cada objeção dele.',
          anxiety: -2,
        },
        {
          id: 'whispers',
          label: 'O corredor de sussurros',
          text: 'Fofocas de escritório: Thorne está sendo rotulado de alarmista e sofre pressão para se calar antes da aprovação.',
          anxiety: -3,
        },
      ],
      choices: [
        {
          id: 'anonymous',
          label: 'Enviar os dados anonimamente para Marcus',
          effects: { set: { marcusAnonymous: true }, anxiety: 6 },
          response: [
            {
              who: 'young-malady',
              text: 'Vou mandar por email. Sem nome, sem assinatura. Se alguém perguntar, eu nunca vi esses números.',
            },
            {
              who: 'narration',
              text: 'Os anexos saem no escuro da tarde. O destinatário é o engenheiro que está prestes a ser silenciado.',
            },
            {
              who: 'malady',
              text: 'Ele recebeu. Não respondeu. Talvez esteja com medo, talvez não confie em dados que não sabe de onde vieram.',
            },
            {
              who: 'marcus',
              text: 'Anônimo... alguém está lendo os mesmos números que eu. Mas como usar isso sem me queimar junto?',
            },
            {
              who: 'malady',
              text: 'Menor risco para mim, menor certeza para ele. A verdade entregue sem rosto pode ser descartada como boato.',
            },
          ],
          goto: 't3-return',
        },
        {
          id: 'alliance',
          label: 'Procurar Marcus e formar uma aliança cautelosa',
          requires: { minObserved: 1 },
          effects: { set: { marcusAlliance: true }, anxiety: 12 },
          response: [
            {
              who: 'young-malady',
              text: 'Encontrei Marcus na saída. Disse que os cálculos dele fazem sentido — e que os meus também.',
            },
            {
              who: 'marcus',
              text: 'Você é jovem e está no planejamento. Se aparecer do meu lado, vão te chamar de ingênua. Ainda assim... sente-se.',
            },
            {
              who: 'narration',
              text: 'A conversa se estende até a noite. Dois conjuntos de números se encaixam como peças de um quebra-cabeça perigoso.',
            },
            {
              who: 'malady',
              text: 'No dia seguinte, uma ligação anônima ao departamento: "Desista disso e ninguém se machuca."',
            },
            {
              who: 'marcus',
              text: 'A construtora já sabe que falamos. Marcaram uma auditoria interna para "aclarar mal-entendidos".',
            },
            {
              who: 'narration',
              text: 'A pressão virou inquérito. Um trecho do relatório vazou entre os interessados — e agora há dois nomes no meio do fogo.',
            },
          ],
          goto: 't3-return',
        },
        {
          id: 'united',
          label: 'Formar uma frente unida com Marcus',
          requires: { minObserved: 2 },
          effects: { set: { marcusUnited: true }, anxiety: 16 },
          response: [
            {
              who: 'young-malady',
              text: 'Não vamos mais sussurrar. Vamos montar o dossiê juntos, com cada cálculo assinado por nós dois.',
            },
            {
              who: 'marcus',
              text: 'Isso coloca os dois na linha de frente. Se errarmos, erramos com os nomes expostos.',
            },
            {
              who: 'narration',
              text: 'Por semanas, as análises se somam: estrutura, impacto social, cronograma. O dossiê fica irrefutável.',
            },
            {
              who: 'news',
              text: 'Vazamento interno: questionada a solidez do projeto da Torre Anil antes da aprovação final.',
            },
            {
              who: 'malady',
              text: 'A construtora respondeu com advogados e uma comissão de inquérito. Intimaram Marcus primeiro.',
            },
            {
              who: 'young-malady',
              text: 'Meu nome vazou junto. Agora não há como voltar ao corredor e fingir que nada aconteceu.',
            },
            {
              who: 'marcus',
              text: 'Se formos derrubados, que seja com os documentos na mão. O destino da torre mudou — e o nosso também.',
            },
          ],
          goto: 't3-return',
        },
        {
          id: 'ignore',
          label: 'Ignorar — não é meu lugar',
          effects: { set: { ignoredMarcus: true }, anxiety: 10 },
          response: [
            {
              who: 'young-malady',
              text: 'Não é meu lugar. Não tenho provas suficientes. É só... arriscado demais.',
            },
            {
              who: 'narration',
              text: 'Thorne é transferido, depois afastado. O nome dele some das reuniões como se nunca tivesse existido.',
            },
            {
              who: 'malady',
              text: 'Soube da demissão meses depois. O projeto seguiu em frente, exatamente como ele previra.',
            },
            {
              who: 'narration',
              text: 'A culpa não some; acomoda-se, silenciosa, ao lado de todos os "e se..." que você carrega.',
            },
            {
              who: 'archivist',
              text: `O caminho da cautela é frequentemente pavimentado com oportunidades perdidas e os fantasmas de 'e se...'. O peso do não dito pode ser esmagador.`,
            },
          ],
          goto: 't3-return',
        },
      ],
    },
    't3-return': {
      id: 't3-return',
      locale: 'library',
      title: 'O Registro dos Sussurros',
      lines: [
        {
          who: 'narration',
          text: 'A memória se desfaz. O corredor do escritório dá lugar às estantes silenciosas da biblioteca.',
        },
        {
          who: 'malady',
          text: 'Voltei com o som daquela reunião ainda ecoando nos ouvidos.',
        },
        {
          who: 'archivist',
          text: `Duas luzes na escuridão podem brilhar mais intensamente, ou atrair predadores mais perigosos. Alianças são laços, e laços podem fortalecer ou estrangular.`,
        },
        {
          who: 'narration',
          text: 'O Arquivista passa os dedos por um volume encadernado cuja lombada traz o nome de Thorne.',
        },
        {
          who: 'archivist',
          text: 'O que você escreveu aqui não desfaz o passado. Muda o peso que ele carrega — e o que você decide carregar daqui em diante.',
        },
        {
          who: 'archivist',
          text: 'Sussurros também são registros. Mesmo quando ninguém os ouviu, a estrutura guardou cada um deles.',
        },
        {
          who: 'malady',
          text: 'Então a pergunta não é se eu falei alto o suficiente. É se eu suporto o que vem depois.',
        },
      ],
      completesThread: 'thread3',
      goto: '@hub',
    },
  },
};
