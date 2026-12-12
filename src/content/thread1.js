// Thread 1 — "O Carvalho Testemunha": the park promise, Malady age 8 and Lia.
// Pure data; assembled by src/content/index.js.

export const THREAD1 = {
  thread: {
    id: 'thread1',
    bookTitle: 'O Carvalho Testemunha',
    locale: 'park',
    entryScene: 't1-park',
  },
  scenes: {
    't1-park': {
      id: 't1-park',
      locale: 'park',
      title: 'A Promessa no Parque',
      lines: [
        { who: 'narration', text: 'O parque cheira a terra molhada e a tarde de brincadeiras. No centro, o grande carvalho ergue seus galhos como um guarda-sol antigo.' },
        { who: 'malady', text: 'Lembro disso. Lia chorou por horas. E eu... não fiz nada.' },
        { who: 'narration', text: 'Uma menina de oito anos — eu — encosta as costas na casca rugosa do carvalho, escondida, com o coração batendo forte demais.' },
        { who: 'narration', text: 'Do outro lado do gramado, dois valentões mais velhos cercam Lia. Um deles segura o brinquedo dela pelo ar.' },
        { who: 'young-malady', text: 'Se eu sair daqui, eles vão vir para mim também... Eu só preciso esperar eles irem embora.' },
        { who: 'lia', text: 'Devolve! É meu! Pede para devolver, por favor...' },
        { who: 'narration', text: 'Lia olha em volta, procurando alguém. Os olhos dela passam pelo carvalho — e não encontram ninguém. Ou encontram, e ninguém vem.' },
        { who: 'malady', text: 'Eu era tão pequena. Ainda assim, eu escolhi a árvore em vez dela.' },
        { who: 'narration', text: 'A versão adulta de Malady flutua à beira da memória, um espectro de luz fraca, pronta para sussurrar algo para a menina atrás da árvore.' },
        { who: 'narration', text: 'O tempo espera. A mão da pequena Malady treme na casca do carvalho.' },
      ],
      observations: [
        {
          id: 'oak',
          label: 'O grande carvalho',
          text: 'A casca áspera cabe na palma de uma criança. Atrás dele, dá para ver o gramado inteiro — e ninguém consegue vê-lo de volta.',
          anxiety: -2,
        },
        {
          id: 'lia-crying',
          label: 'Lia chorando',
          text: 'Lia está de joelhos no chão, segurando o joelho ralado, enquanto os valentões giram o brinquedo entre as mãos, rindo.',
          anxiety: -4,
        },
      ],
      choices: [
        {
          id: 'intervene',
          label: 'Intervir — encorajar a mim mesma a agir',
          effects: { set: { intervenedLia: true }, anxiety: -8 },
          response: [
            { who: 'malady', text: 'Vai, minha querida. Só uma palavra. Uma só — e o resto vem.' },
            { who: 'narration', text: 'A menina engole a secura da garganta, dá um passo para fora do carvalho e aponta para a casa mais próxima.' },
            { who: 'young-malady', text: 'Solta isso agora! Eu vou chamar a senhora da janela — ela está olhando!' },
            { who: 'narration', text: 'Os valentões trocam olhares. O mais velho joga o brinquedo no chão e os dois recuam, sorrindo de despeito, antes de sumir atrás dos arbustos.' },
            { who: 'lia', text: 'Você ficou atrás da árvore o tempo todo... mas você voltou. Obrigada.' },
            { who: 'narration', text: 'A pequena Malady ajuda Lia a se levantar. O medo ainda morde o estômago, mas algo novo brilha no peito — algo que ela nunca tinha sentido.' },
            { who: 'malady', text: 'Eu não me lembro desse orgulho. Talvez ele tenha ficado aqui, esperando, todos esses anos.' },
          ],
          goto: 't1-return',
        },
        {
          id: 'silent',
          label: 'Permanecer em silêncio',
          effects: { set: { silentLia: true }, anxiety: 8 },
          response: [
            { who: 'narration', text: 'A versão adulta de Malady abre a boca — e fecha. Ela já conhece o final dessa cena.' },
            { who: 'narration', text: 'O evento se desenrola exatamente como sempre: Lia tenta pegar o brinquedo de volta, tropeça e cai, e os valentões seguem em frente com a vitória na mão.' },
            { who: 'lia', text: 'Ninguém veio. Nem você.' },
            { who: 'narration', text: 'A pequena Malady permanece colada ao carvalho, contando até cem para não chorar. A culpa encontra o seu lugar e decide ficar.' },
            { who: 'malady', text: 'Eu revivo isso tantas vezes que a árvore já devia ter desaparecido de tanto que a apertei.' },
            { who: 'narration', text: 'A memória pesa como uma âncora. Nada muda — apenas o rastro dela cresce um pouco mais.' },
          ],
          goto: 't1-return',
        },
      ],
    },
    't1-return': {
      id: 't1-return',
      locale: 'library',
      title: 'O Eco da Pedra',
      lines: [
        { who: 'narration', text: 'As prateleiras da Biblioteca voltam a se ordenar. O livro "O Carvalho Testemunha" se fecha devagar, ainda morno ao toque.' },
        { who: 'archivist', text: 'O parque permanece. O carvalho permanece. O que muda entre uma visita e outra é a mão que decide se aperta a casca ou se abre para o gramado.' },
        { who: 'archivist', text: 'Cada revisitção deixa um sedimento, Malady. Não é o evento que se altera — é o peso que você carrega dele.' },
        { who: 'malady', text: 'Eu queria que fosse só um livro. Em vez disso, é um espelho com páginas.' },
        { who: 'narration', text: 'A luz do abajur oscila. Mais adiante na estante, outro volume espera por sua vez.' },
      ],
      completesThread: 'thread1',
      goto: '@hub',
    },
  },
};
