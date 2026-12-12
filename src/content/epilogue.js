// Consequence cards shown after thread5, before the ending.
// Each card is keyed by a flag; the first card has no condition and always shows.
// Cards are independent vignettes: they describe one consequence, not the whole run.

export const EPILOGUE_CARDS = [
  {
    id: 'return-to-present',
    title: 'O Presente, Outra Vez',
    text: 'O apartamento é o mesmo: a TV ligada, a cidade lá fora, o café frio na mesa.\nA Torre Anil, ou o que sobrou dela, continua nas manchetes.\nMas nada é lido do mesmo jeito depois da Biblioteca.\nMalady respira, e o presente finalmente parece dela.',
  },
  {
    id: 'lia-remembered',
    flag: 'intervenedLia',
    title: 'Lia Lembra',
    text: 'Lia atende ao segundo toque, como sempre.\nEla não sabe tudo o que você fez, mas sabe que você ficou quando foi difícil.\nHá amizades que sobrevivem ao colapso, e a de vocês é uma delas.',
  },
  {
    id: 'lia-silent',
    flag: 'silentLia',
    title: 'As Mensagens Sem Resposta',
    text: 'Lia manda mensagens que ficam sem resposta.\nA distância entre vocês não fez barulho: só cresceu, um silêncio de cada vez.\nAlgumas portas se fecham por dentro, sem tranca.',
  },
  {
    id: 'henderson-firm',
    flag: 'firmHenderson',
    title: 'O Homem que Ouviu Demais',
    text: 'Henderson não esquece o dia em que você o confrontou.\nO relatório que ele engavetou ganhou uma segunda leitura, e o nome dele perdeu o brilho.\nHá homens que só ouvem quando o chão treme.',
  },
  {
    id: 'henderson-silent',
    flag: 'silentHenderson',
    title: 'A Gaveta Fechada',
    text: 'Henderson manteve o cargo e o sorriso.\nOs avisos morreram entre carimbos e almoços marcados.\nO silêncio também é uma assinatura.',
  },
  {
    id: 'marcus-united',
    flag: 'marcusUnited',
    title: 'Dois Contra a Cidade',
    text: 'Marcus está do seu lado, sem pedir nada em troca.\nEle testemunha, publica, insiste quando você falha.\nVocês dois sabem que algumas verdades só se sustentam em dupla.',
  },
  {
    id: 'marcus-alliance',
    flag: 'marcusAlliance',
    title: 'A Aliança Improvável',
    text: 'Marcus não é seu amigo, exatamente. É seu aliado.\nEle discorda de metade do que você diz, mas assina embaixo quando importa.\nÀs vezes é isso que salva uma cidade.',
  },
  {
    id: 'marcus-anonymous',
    flag: 'marcusAnonymous',
    title: 'O Favor Sem Nome',
    text: 'Marcus ajudou de longe, sem rosto e sem nome.\nOs dados chegaram intactos, e ele nunca cobrou o crédito.\nHá generosidades que só se reconhecem pelo silêncio.',
  },
  {
    id: 'marcus-ignored',
    flag: 'ignoredMarcus',
    title: 'A Cadeira Vazia',
    text: 'Marcus baixou os papéis quando você recusou ouvi-lo.\nEle ainda tem razão; só não tem mais vontade de provar.\nUma aliança perdida não faz barulho, mas custa caro.',
  },
  {
    id: 'docs-leaked',
    flag: 'leakedDocs',
    title: 'O Preço do Vazamento',
    text: 'Os documentos vazaram, e a Torre Anil virou manchete.\nVocê venceu a corrida contra o concreto, mas agora corre contra o seu próprio nome.\nHá vitórias que se pagam em parcelas, e a sua ainda está sendo cobrada.',
  },
  {
    id: 'false-alarm',
    flag: 'falseAlarm',
    title: 'O Telefone Sem Dono',
    text: 'O alerta anônimo esvaziou o canteiro e trouxe duas horas de inspeção.\nNão havia bomba, só a sua pressa e a sua voz disfarçada.\nA pergunta certa foi feita pelo motivo errado.',
  },
  {
    id: 'sabotage',
    flag: 'sabotage',
    title: 'As Digitais no Sistema',
    text: 'Um sistema secundário falhou, e o canteiro parou.\nA inspeção encontrou fissuras que ninguém queria ver; a polícia encontrou as suas digitais.\nVocê pode ter salvado vidas e, mesmo assim, perdido a sua liberdade.',
  },
  {
    id: 'strategic-warning',
    flag: 'strategicWarning',
    title: 'A Apresentação Impecável',
    text: 'Você apresentou os dados com calma, sem levantar a voz.\nAlguns céticos ouviram; outros já tinham decidido antes de você começar.\nA sabedoria é uma ferramenta, não um comando sobre a maré.',
  },
  {
    id: 'purpose-action',
    flag: 'purposeAction',
    title: 'A Dor Como Ofício',
    text: 'Você voltou ao trabalho, mas por um motivo diferente.\nResgates, laudos, processos: a dor virou tarefa, e a tarefa virou rotina.\nA cura não é um raio; é um fio puxado todos os dias.',
  },
  {
    id: 'acceptance',
    flag: 'acceptance',
    title: 'O Peso que Não Era Só Seu',
    text: 'Você parou de carregar o que não era seu.\nA culpa não desapareceu; só deixou de ter a última palavra sobre você.\nÉ pouco, e é imenso.',
  },
  {
    id: 'archivist-confronted',
    flag: 'confrontArchivist',
    title: 'A Pedra no Bolso',
    text: 'A revelação ficou com você como uma pedra no bolso.\nO Arquivista é o eco do que você não fez; a Biblioteca é o que você fez com isso.\nQuem sabe disso não consegue mais fingir que não sabe.',
  },
  {
    id: 'cycle-broken',
    flag: 'breakCycle',
    title: 'A Porta Sem Promessa',
    text: 'Você saiu da Biblioteca, e a porta fechou atrás de você sem prometer nada.\nO futuro é incerto, imperfeito e finalmente seu.\nO Arquivista diria que é coragem. Ou tolice. Você prefere descobrir sozinha.',
  },
];
