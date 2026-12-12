// Thread 5: O Coração do Eclipse.
// Malady stops trusting the Library and questions the Archivist himself.
// One confrontation scene with four choices, then the Archivist's farewell.

export const THREAD5 = {
  thread: {
    id: 'thread5',
    bookTitle: 'O Coração do Eclipse',
    locale: 'void',
    entryScene: 't5-final',
    requiredThreads: ['thread1', 'thread2', 'thread3', 'thread4'],
  },
  scenes: {
    't5-final': {
      id: 't5-final',
      locale: 'void',
      title: 'O Coração do Eclipse',
      lines: [
        {
          who: 'Malady',
          text: 'Há algo mais aqui. Este lugar... ele não é apenas um arquivo. E o Arquivista... o que ele realmente quer?',
        },
        {
          who: 'Arquivista',
          text: 'Você volta sempre à mesma porta, Malady. Talvez seja hora de perguntar o que há atrás dela.',
        },
        {
          who: 'Malady',
          text: 'Os livros se movem quando eu desvio o olhar. E a sua sombra... nunca acompanha os seus passos.',
        },
      ],
      observations: [
        {
          id: 'shifting-books',
          label: 'Os livros que mudam de lugar',
          text: 'Um tomo sobre a Torre Anil estava à minha esquerda; agora está à direita, aberto na mesma página. As lombadas parecem se reorganizar em torno de mim, como se a Biblioteca lesse as minhas escolhas e reescrevesse a ordem.',
          anxiety: -3,
        },
        {
          id: 'archivist-shadow',
          label: 'A sombra do Arquivista',
          text: 'A luz não vem de lugar nenhum, mas a sombra dele se projeta contra a estante oposta. Quando ele se inclina, a sombra permanece ereta. Quando ele cala, a sombra parece sussurrar.',
          anxiety: -4,
        },
      ],
      choices: [
        {
          id: 'purpose',
          label: 'Canalizar a dor: ajudar e reconstruir',
          effects: { set: { purposeAction: true }, anxiety: -6 },
          response: [
            {
              who: 'Malady',
              text: 'Eu não posso desfazer o que aconteceu. Mas posso usar o que sei para que não aconteça de novo.',
            },
            {
              who: 'Arquivista',
              text: 'Algumas feridas não podem ser desfeitas, apenas compreendidas. Das cicatrizes mais profundas pode brotar uma força inesperada.',
            },
            {
              who: 'Arquivista',
              text: 'A redenção nem sempre está em mudar o que foi, mas em construir o que será.',
            },
            {
              who: 'Malady',
              text: 'Então que a culpa vire trabalho: resgate, análise, justiça. Um fio de cada vez.',
            },
          ],
          goto: 't5-return',
        },
        {
          id: 'acceptance',
          label: 'Aceitar a culpa que não era só minha',
          effects: { set: { acceptance: true }, anxiety: -10 },
          response: [
            {
              who: 'Malady',
              text: 'Talvez a culpa não tenha sido só minha. Havia um sistema falho, decisões que nunca passaram por mim.',
            },
            {
              who: 'Arquivista',
              text: 'A maior jornada é frequentemente aquela que se faz por dentro.',
            },
            {
              who: 'Arquivista',
              text: 'Mudar o passado é uma coisa; aceitá-lo, com todas as suas imperfeições, é outra inteiramente. Qual caminho trará o verdadeiro alívio?',
            },
            {
              who: 'Malady',
              text: 'Eu não preciso me perdoar por tudo. Só preciso parar de me condenar por tudo.',
            },
          ],
          goto: 't5-return',
        },
        {
          id: 'confront',
          label: 'Confrontar o Arquivista',
          effects: { set: { confrontArchivist: true }, anxiety: 8 },
          response: [
            {
              who: 'Malady',
              text: 'Chega. Qual é o propósito real desta Biblioteca? O que você quer? Qual é o preço de cada linha que eu desfaço? E existe saída?',
            },
            {
              who: 'Arquivista',
              text: 'Eu sou o eco das escolhas não feitas, o guardião dos paradoxos que você tão avidamente cria.',
            },
            {
              who: 'Arquivista',
              text: 'Cada linha que você desfaz alimenta a existência deste lugar... e a minha.',
            },
            {
              who: 'Malady',
              text: 'Então você não é um guia. É um parasita que vive do meu arrependimento.',
            },
            {
              who: 'Arquivista',
              text: 'Sou o que você precisou que eu fosse. Isso é tão assustador assim?',
            },
          ],
          goto: 't5-return',
        },
        {
          id: 'break-cycle',
          label: 'Romper o ciclo e sair da Biblioteca',
          effects: { set: { breakCycle: true }, anxiety: 14 },
          response: [
            {
              who: 'Malady',
              text: 'Não quero mais alterar o passado. Quero sair. Aceito qualquer futuro, imperfeito ou doloroso, desde que seja real... e meu.',
            },
            {
              who: 'Arquivista',
              text: 'Rejeitar o conhecimento, abraçar o desconhecido... uma escolha corajosa. Ou tola.',
            },
            {
              who: 'Arquivista',
              text: 'Somente o desenrolar do tempo dirá se você se libertou ou apenas trocou uma prisão por outra.',
            },
            {
              who: 'Malady',
              text: 'Então que o tempo responda. Eu já perdi tempo demais aqui.',
            },
            {
              who: 'Arquivista',
              text: 'As portas desta Biblioteca não foram feitas para saída. Mas talvez você seja.',
            },
          ],
          goto: 't5-return',
        },
      ],
    },
    't5-return': {
      id: 't5-return',
      locale: 'library',
      title: 'O Adeus do Arquivista',
      lines: [
        {
          who: 'Arquivista',
          text: 'O livro se fecha, Malady. O que você leu nele agora é seu.',
        },
        {
          who: 'Malady',
          text: 'E a Biblioteca? Ela vem comigo?',
        },
        {
          who: 'Arquivista',
          text: 'Ela é você, em parte. Por isso nunca esteve longe.',
        },
        {
          who: 'Arquivista',
          text: 'Vá. O presente é uma página em branco, e nenhum arquivo pode escrevê-la por você.',
        },
      ],
      completesThread: 'thread5',
      goto: '@epilogue',
    },
  },
};
