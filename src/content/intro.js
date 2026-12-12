// Prologue scenes: the grey present, the anomalous eclipse, the fall into
// the past, and the arrival at the Library of Souls. Pure data, no logic.

export const INTRO_SCENES = {
  'intro-1-apartment': {
    id: 'intro-1-apartment',
    locale: 'apartment',
    title: 'Apartamento de Malady — Noite',
    lines: [
      {
        who: 'narration',
        text: 'O apartamento é um aquário cinza. Lá fora, a cidade brilha sem calor; aqui dentro, só o zumbido da geladeira e uma frase que nunca termina.',
      },
      { who: 'malady', text: 'Outra noite. Os mesmos pensamentos em loop.' },
      { who: 'malady', text: 'Aquelas imagens... Aquele dia.' },
      {
        who: 'narration',
        text: 'Flash: poeira branca, sirenes, o rosto de alguém chamando um nome que não chega.',
      },
      {
        who: 'malady', mood: 'distressed',
        text: 'Se eu tivesse sido mais rápida... mais clara... Se eu não fosse... eu.',
      },
      {
        who: 'news',
        text: '...equipes ainda trabalham nos escombros da Torre Anil. O laudo preliminar aponta falha estrutural...',
      },
      {
        who: 'narration',
        text: 'Ela baixa o volume da TV. Como se o noticiário pudesse ouvi-la respirar.',
      },
      {
        who: 'malady',
        text: 'Trinta anos. Uma mesa cheia de gráficos que ninguém mais pede.',
      },
      {
        who: 'narration',
        text: 'Na palma da mão, um comprimido. Pequeno. Paciente. A ideia do fim sempre soube esperar.',
      },
      { who: 'malady', text: 'Só mais uma noite. Só até o eclipse.' },
    ],
    observations: [
      {
        id: 'desk-data',
        label: 'Gráficos e relatórios',
        text: 'Mapas de impacto social, simulações de evacuação, e-mails nunca enviados. O trabalho que ela não executa mais — mas não consegue guardar.',
        anxiety: -2,
      },
      {
        id: 'pill',
        label: 'O comprimido',
        text: 'Um só. Ela o gira entre os dedos, sem decidir nada. Apenas mede o próprio silêncio.',
        anxiety: -2,
      },
    ],
    goto: 'intro-2-eclipse',
  },

  'intro-2-eclipse': {
    id: 'intro-2-eclipse',
    locale: 'eclipse-street',
    title: 'O Eclipse Anômalo',
    lines: [
      {
        who: 'narration',
        text: 'Ela se aproxima da janela sem decidir se quer olhar.',
      },
      {
        who: 'news',
        text: '...um eclipse solar total, raro, deve atingir a região ainda esta noite. Especialistas pedem que a população não observe o fenômeno a olho nu.',
      },
      {
        who: 'narration',
        text: 'As luzes da rua piscam. Uma, duas — e então todas, como se alguém tivesse soprado.',
      },
      { who: 'malady', text: 'O ar... pesado.' },
      {
        who: 'narration',
        text: 'O céu se despe de azul. Violeta. Carmesim. A lua negra avança rápido demais, como uma pupila que se fecha.',
      },
      { who: 'malady', text: 'Um silêncio que grita.' },
      {
        who: 'narration',
        text: 'Um som agudo nasce atrás dos dentes dela. O assoalho inclina. Algo puxa — não para baixo, mas para dentro.',
      },
      { who: 'malady', text: 'Não... eu ainda—' },
      {
        who: 'narration',
        text: 'Escuridão total. E, no último instante, uma linha azul atravessa o quarto como uma rachadura no vidro do mundo.',
      },
    ],
    observations: [
      {
        id: 'tv-news',
        label: 'Noticiário na TV',
        text: 'O apresentador fala em eclipse total e pede calma. Atrás dele, um gráfico mostra a faixa de escuridão — e a faixa cobre exatamente o bairro dela.',
        anxiety: -3,
      },
    ],
    goto: 'intro-3-street',
  },

  'intro-3-street': {
    id: 'intro-3-street',
    locale: 'eclipse-street',
    title: 'Quinze Anos Atrás',
    lines: [
      {
        who: 'narration',
        text: 'Malady acorda no chão. Concreto. Sol nos olhos.',
      },
      { who: 'malady', text: 'Isso não... não pode ser.' },
      {
        who: 'narration',
        text: 'Carros passam com motores que ela não ouve há anos. Roupas largas, cortes de cabelo antigos, anúncios pintados à mão.',
      },
      { who: 'malady', text: 'Onde... quando estou?' },
      {
        who: 'narration',
        text: 'As árvores da praça são menores. Mais jovens. O ar tem uma saturação nostálgica que dói.',
      },
      { who: 'malady', text: 'Eu conheço esta esquina. Eu conhecia.' },
      {
        who: 'narration',
        text: 'Na banca, um jornal com a data impressa em tinta fresca. Ela lê duas vezes. Três.',
      },
      { who: 'malady', text: 'Quinze anos. Quinze anos atrás.' },
      {
        who: 'narration',
        text: 'O pânico sobe pela garganta como água fria. Ela tem trinta anos em uma cidade que ainda não a viu envelhecer.',
      },
      {
        who: 'malady',
        text: 'Se isto é um sonho, por favor... que alguém me acorde.',
      },
    ],
    observations: [
      {
        id: 'shop-fronts',
        label: 'Fachadas antigas',
        text: 'A papelaria com o toldo verde. A loja de discos que fechou quando ela tinha vinte e poucos. Tudo intacto, mais vivo do que na memória.',
        anxiety: -3,
      },
      {
        id: 'newspaper-date',
        label: 'A data no jornal',
        text: 'Dia 14 de março. O ano que ela enterrou. A tinta ainda cheira a oficina.',
        anxiety: -4,
      },
    ],
    goto: 'library-arrival',
  },

  'library-arrival': {
    id: 'library-arrival',
    locale: 'library',
    title: 'A Biblioteca das Almas',
    lines: [
      {
        who: 'narration',
        text: 'Uma biblioteca. Prateleiras infinitas sobem até uma escuridão que não devolve o olhar. Feixes de luz fraca atravessam a poeira suspensa.',
      },
      {
        who: 'malady',
        text: 'O-onde estou? Quem é você? Isso é um sonho?',
      },
      {
        who: 'archivist',
        text: 'Você está na Biblioteca das Almas. Ou, para você, a crônica de sua existência. Cada tomo, um momento vivido, uma memória selada.',
      },
      {
        who: 'archivist',
        text: 'E não, minha cara Malady, isto não é um sonho — embora partilhe de sua natureza elusiva.',
      },
      { who: 'malady', text: 'Como você sabe meu nome?' },
      {
        who: 'archivist',
        text: 'O eclipse foi um rasgo no tecido do tempo. Um trânsito raro. Eu a guiei até aqui depois da primeira transição, para que você não se perdesse.',
      },
      {
        who: 'archivist',
        text: 'Alguns livros estão em branco — o futuro não escrito. Outros são ilegíveis — memórias fragmentadas, ou realidades que nunca foram. Mas muitos contêm sua história.',
      },
      {
        who: 'narration',
        text: 'Ele gesticula. Em um pedestal ornamentado, cinco volumes repousam sob um brilho tênue, quase uma respiração.',
      },
      {
        who: 'archivist',
        text: 'Você estava à beira do abismo. O eclipse lhe concedeu uma divergência. Uma chance de revisitar certas encruzilhadas.',
      },
      {
        who: 'archivist',
        text: 'Mas o tempo não é um brinquedo. Cada alteração cria ecos, novos ramos na árvore da probabilidade.',
      },
      {
        who: 'archivist',
        text: 'Você tem cinco fios. Cinco momentos cruciais que pode tentar retecer. Escolha com sabedoria.',
      },
      { who: 'archivist', text: 'E saiba que cada escolha tem um custo.' },
    ],
    observations: [
      {
        id: 'blank-books',
        label: 'Livros em branco',
        text: 'Ela abre um tomo: páginas vazias, mas mornas, como pele. O futuro ainda não escreveu nada — ou desistiu de escrever.',
        anxiety: -2,
      },
      {
        id: 'pedestal-glow',
        label: 'Os cinco volumes',
        text: 'Cinco livros pulsam no pedestal. Cada um tem um título que ela quase reconhece, como uma frase dita em outro quarto.',
        anxiety: -4,
      },
    ],
    goto: '@hub',
  },
};
