// Intervenção 4 — a véspera do último alerta ignorado sobre a Torre Anil.
// Conteúdo puro: nenhuma regra de estado vive neste arquivo.

export const THREAD4 = {
  thread: {
    id: 'thread4',
    bookTitle: 'O Último Alerta Ignorado',
    locale: 'home',
    entryScene: 't4-home',
  },
  scenes: {
    't4-home': {
      id: 't4-home',
      locale: 'home',
      title: 'O Último Alerta Ignorado',
      lines: [
        {
          who: 'narration',
          text: 'O dia anterior ao último e desesperado aviso de Malady sobre a Torre Anil — aviso que será sumariamente ignorado por seus superiores.',
        },
        {
          who: 'narration',
          text: 'O apartamento cheira a papel e café requentado. Pilhas de dados, mapas e simulações cobrem cada superfície.',
        },
        {
          who: 'malady',
          text: `Eu estava em frangalhos. Tinha todas as respostas, mas não conseguia fazer ninguém ouvir. Minha própria mente era minha inimiga.`,
        },
        {
          who: 'young-malady',
          text: 'Não dormi. As simulações repetem a mesma falha há doze horas e ninguém quer olhar para o número.',
        },
        {
          who: 'narration',
          text: 'Na parede, os gráficos se sobrepõem: a torre treme em cada cenário de vento e a curva de risco jamais fecha.',
        },
        {
          who: 'young-malady',
          text: `Amanhã vão chamar isto de "excessivamente ansiosa". Vão dizer que eu não sou "colaborativa".`,
        },
        {
          who: 'henderson',
          text: 'Sua análise é emocional, Malady. O comitê precisa de colaboração, não de cenários catastróficos.',
        },
        {
          who: 'malady',
          text: 'A argumentação estava correta. A forma, porém, saiu caótica e emocional — e foi isso que eles ouviram.',
        },
        {
          who: 'narration',
          text: 'No canto da mesa, um rascunho de alerta permanece não enviado, com o destinatário em branco.',
        },
        {
          who: 'young-malady',
          text: 'Tenho o dossiê inteiro aqui. Se ninguém vai ler amanhã, o que mais posso fazer com ele hoje?',
        },
        {
          who: 'malady',
          text: 'Eu vim para aconselhar a mim mesma. Mas, olhando esta parede, sinto que só posso escolher qual tipo de perigo enfrentar.',
        },
        {
          who: 'narration',
          text: 'A noite avança. Cada opção deixa um rastro diferente — e todas cobram um preço.',
        },
      ],
      observations: [
        {
          id: 'simulation-wall',
          label: 'A parede de simulações',
          text: 'Os modelos convergem para a mesma falha estrutural. A evidência é sólida, mas ninguém a leu até o fim.',
          anxiety: -2,
        },
        {
          id: 'unsent-draft',
          label: 'O rascunho não enviado',
          text: 'Um alerta redigido e jamais enviado: o texto descreve o colapso com precisão, mas termina em uma linha em branco.',
          anxiety: -3,
        },
      ],
      choices: [
        {
          id: 'leak',
          label: 'Vazar o dossiê para um jornalista investigativo',
          effects: { set: { leakedDocs: true }, anxiety: 18 },
          response: [
            {
              who: 'young-malady',
              text: 'Vou enviar tudo. Cada anexo, cada simulação. Um jornalista investigativo sabe fazer as perguntas que eu não consigo.',
            },
            {
              who: 'narration',
              text: 'O dossiê sai antes do amanhecer, num pacote criptografado, para uma redação que já acompanha obras públicas.',
            },
            {
              who: 'malady',
              text: 'Uma reportagem pode forçar uma investigação. Também pode destruir sua carreira antes mesmo da aprovação.',
            },
            {
              who: 'news',
              text: 'Jornal investigativo recebe dossiê sobre riscos estruturais da Torre Anil; comissão pública é exigida.',
            },
            {
              who: 'young-malady',
              text: 'Se me identificarem, processos. Se não identificarem, ninguém saberá quem avisou. De qualquer forma, os números estão no mundo.',
            },
          ],
          goto: 't4-return',
        },
        {
          id: 'false-alarm',
          label: 'Alerta anônimo de falha estrutural iminente',
          effects: { set: { falseAlarm: true }, anxiety: 20 },
          response: [
            {
              who: 'young-malady',
              text: 'Uma ligação anônima. Aviso de falha iminente. Se evacuarem e inspecionarem, ao menos vão olhar a estrutura.',
            },
            {
              who: 'narration',
              text: 'O telefonema é curto e calculado. No outro lado, uma central de emergências registra o alerta sem nome.',
            },
            {
              who: 'malady',
              text: 'É uma linha cinzenta e perigosa. Você sabe que o risco é real — mas não sabe se o pânico vai matar antes da torre.',
            },
            {
              who: 'news',
              text: 'Alerta anônimo provoca evacuação preventiva e inspeção emergencial em obra da Torre Anil.',
            },
            {
              who: 'young-malady',
              text: 'Gritar "lobo" uma vez pode salvar vidas. Gritar de novo, e ninguém mais acredita — nem quando for verdade.',
            },
          ],
          goto: 't4-return',
        },
        {
          id: 'sabotage',
          label: 'Sabotagem calculada num sistema secundário',
          requires: { minObserved: 1 },
          effects: { set: { sabotage: true }, anxiety: 22 },
          response: [
            {
              who: 'young-malady',
              text: 'Um sistema secundário de monitoramento. Nada que quebre a torre — só o suficiente para disparar uma parada.',
            },
            {
              who: 'malady',
              text: 'Você conhece os diagramas. Uma intervenção pequena, não destrutiva, pode forçar uma inspeção de emergência.',
            },
            {
              who: 'narration',
              text: 'Escolhe o horário, verifica o turno da obra e prepara a ação com a precisão de quem já viu o relatório de danos.',
            },
            {
              who: 'news',
              text: 'Parada emergencial em canteiro da Torre Anil após falha em sistema de monitoramento; causas investigadas.',
            },
            {
              who: 'young-malady',
              text: 'A obra parou. As equipes foram para a estrutura. Ninguém me viu — mas alguém vai perguntar por mim.',
            },
            {
              who: 'malady',
              text: 'O risco é altíssimo: perigo físico, acusações criminais graves. Você trocou a segurança de todos pela sua.',
            },
          ],
          goto: 't4-return',
        },
        {
          id: 'strategic',
          label: 'Preparar a apresentação impecável e estratégica',
          requires: { maxAnxiety: 70 },
          effects: { set: { strategicWarning: true }, anxiety: 6 },
          response: [
            {
              who: 'young-malady',
              text: 'Amanhã eu não vou chorar. Vou levar só os números que não podem ser contestados, na ordem em que fazem sentido.',
            },
            {
              who: 'malady',
              text: `Se Marcus Thorne aceitou dividir os dados, eles entram na apresentação; se Henderson ainda comanda a sala, você conhece o ângulo para contorná-lo — ou a hora de enfrentá-lo com números.`,
            },
            {
              who: 'narration',
              text: 'Os aliados que você conseguiu e os dados que reuniu agora assinam cada slide. A argumentação fica calma e ultra-racional.',
            },
            {
              who: 'young-malady',
              text: 'Respirar. Mostrar a curva. Deixar que a falha fale por si, sem uma única palavra emocional.',
            },
            {
              who: 'malady',
              text: 'Aumenta a chance de ser ouvida — nunca a garantia. Interesses arraigados não caem só porque o slide é perfeito.',
            },
            {
              who: 'archivist',
              text: 'A sabedoria adquirida com a previsão é ferramenta poderosa, mas mesmo a mente mais afiada apenas navega as marés do destino.',
            },
          ],
          goto: 't4-return',
        },
      ],
    },
    't4-return': {
      id: 't4-return',
      locale: 'library',
      title: 'O Último Registro',
      lines: [
        {
          who: 'narration',
          text: 'A luz do apartamento se apaga. A biblioteca reaparece, com seu silêncio de sempre.',
        },
        {
          who: 'malady',
          text: 'Tinha todas as respostas naquela noite. Ainda não sei se mudar a forma ou o fundo teria mudado alguma coisa.',
        },
        {
          who: 'archivist',
          text: `Para evitar uma catástrofe, por vezes outra deve ser cortejada. O custo da salvação pode ser exorbitante. Está disposta a pagar o preço, mesmo que seja sua própria alma?`,
        },
        {
          who: 'narration',
          text: 'O Arquivista fecha o volume. A capa traz uma única data — a véspera do desastre.',
        },
        {
          who: 'archivist',
          text: `A sabedoria adquirida com a previsão é uma ferramenta poderosa. Mas mesmo a mente mais afiada não pode comandar as marés do destino, apenas navegá-las com maior perícia. E, por vezes, nem isso basta.`,
        },
        {
          who: 'malady',
          text: 'Talvez o alerta nunca tenha sido sobre ser ouvida. Talvez tenha sido sobre o que eu estava disposta a arriscar.',
        },
        {
          who: 'archivist',
          text: 'Toda escolha aqui é um dossiê: o que você guardou, o que soltou e o que ainda não tem coragem de assinar.',
        },
      ],
      completesThread: 'thread4',
      goto: '@hub',
    },
  },
};
