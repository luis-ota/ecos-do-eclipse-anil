// Reactive Archivist one-liners for the Library hub. Pure data.
// The engine picks two matching lines per hub visit; entries late in the
// list win, so thread-flag reactions sit after generic thread reactions and
// the thread-5 unlock line closes the conditional block. Entries without
// conditions are the fallback pool.

export const LIBRARY_COMMENTS = [
  {
    whenThreadDone: 'thread1',
    who: 'archivist',
    text: 'O parque cheira a poeira e a infância. O Arquivista não pergunta o que você fez — apenas observa o peso novo em seus ombros.',
  },
  {
    whenThreadDone: 'thread2',
    who: 'archivist',
    text: 'A sala de reuniões continua igual em algum lugar: o projetor, o café frio, a frase que ficou na garganta.',
  },
  {
    whenThreadDone: 'thread3',
    who: 'archivist',
    text: 'Dois nomes, um projeto, uma estrutura que ninguém quis ouvir. O Arquivista passa o dedo na lombada: “Alianças são laços. Laços podem fortalecer ou estrangular.”',
  },
  {
    whenFlag: 'intervenedLia',
    who: 'archivist',
    text: 'O Arquivista sorri de leve. “A menina não chorou sozinha hoje. O eco disso ainda não chegou — mas chegará.”',
  },
  {
    whenFlag: 'firmHenderson',
    who: 'archivist',
    text: '“A verdade pode ser uma lâmina”, diz ele. “Você a empunhou. Resta saber quem sangrou.”',
  },
  {
    whenFlag: 'marcusUnited',
    who: 'archivist',
    text: '“Duas luzes na escuridão”, murmura. “Vocês escolheram atrair os predadores juntos. Corajoso. Caro.”',
  },
  {
    whenFlag: 'marcusAnonymous',
    who: 'archivist',
    text: '“Uma mão que não mostra o rosto ainda é uma mão estendida. Nem toda coragem precisa de assinatura.”',
  },
  {
    whenFlag: 'ignoredMarcus',
    who: 'archivist',
    text: '“O peso do não dito pode ser esmagador”, diz o Arquivista, e não olha para ela. “Os fantasmas de ‘e se...’ são os mais educados. Nunca vão embora.”',
  },
  {
    whenFlag: 'leakedDocs',
    who: 'archivist',
    text: '“Você abriu a comporta. A verdade transbordou — e transbordamentos não escolhem quem molhar.”',
  },
  {
    whenFlag: 'falseAlarm',
    who: 'archivist',
    text: '“Gritar lobo para salvar vidas”, diz ele, “deixa um eco que nunca dorme. Espero que as vidas valham o silêncio que virá.”',
  },
  {
    whenFlag: 'sabotage',
    who: 'archivist',
    text: 'O Arquivista examina as mãos dela como quem lê uma página. “Uma fratura calculada. O universo raramente agradece por ser consertado à força.”',
  },
  {
    whenFlag: 'strategicWarning',
    who: 'archivist',
    text: '“A sabedoria adquirida com a previsão é uma ferramenta”, diz ele. “Mas mesmo a mente mais afiada não comanda as marés. Apenas navega.”',
  },
  {
    whenThreadDone: 'thread4',
    who: 'archivist',
    text: 'A quinta estante se acende por conta própria. O brilho é fraco, doente, mas inegável. “O coração do eclipse”, murmura o Arquivista. “Ele não se abre para mãos vazias.”',
  },
  {
    who: 'archivist',
    text: '“O tempo não é um brinquedo, Malady. Escolha o próximo fio — e lembre-se de que todo tomo tem um preço.”',
  },
  {
    who: 'narration',
    text: 'A poeira dança nos feixes de luz. Em algum lugar, entre as estantes, uma página vira sozinha.',
  },
];
