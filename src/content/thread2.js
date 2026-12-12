// Thread 2 — "Dados Dissonantes": the misread chart, Malady age 23 and Henderson.
// Pure data; assembled by src/content/index.js.

export const THREAD2 = {
  thread: {
    id: 'thread2',
    bookTitle: 'Dados Dissonantes',
    locale: 'office',
    entryScene: 't2-office',
  },
  scenes: {
    't2-office': {
      id: 't2-office',
      locale: 'office',
      title: 'A Apresentação Mal Interpretada',
      lines: [
        { who: 'narration', text: 'Sala de reunião do décimo quarto andar. O projetor zune suavemente e o ar-condicionado esfria a sala demais.' },
        { who: 'malady', text: 'Eu sabia que ele estava errado. Mas a forma como ele me olhou... Calei-me. Aquilo se tornou um padrão.' },
        { who: 'narration', text: 'Malady, vinte e três anos, recém-formada, segura o ponteiro do apontador com as duas mãos. Este é o seu primeiro emprego como analista júnior.' },
        { who: 'henderson', text: 'Então, se eu entendi direito, o risco aqui é praticamente insignificante. Pode seguir em frente, menina.' },
        { who: 'narration', text: 'O gráfico crucial está na tela — e a leitura dele está completamente errada. O pico que Henderson ignora é exatamente o aviso que Malady levou semanas para montar.' },
        { who: 'marcus', text: 'Henderson, eu acho que a analista quer dizer algo sobre a coluna do meio.' },
        { who: 'henderson', text: 'Deixa ela falar depois, Marcus. Estamos sem tempo para recuar.' },
        { who: 'narration', text: 'A versão adulta de Malady observa a cena de canto, como uma sombra diante do vidro da sala.' },
        { who: 'malady', text: 'Dois segundos. Foi tudo o que eu tinha para dizer a verdade.' },
        { who: 'narration', text: 'A jovem Malady abre a boca. A equipe espera. O relógio da parede marca cada segundo que passa em silêncio.' },
      ],
      observations: [
        {
          id: 'misread-chart',
          label: 'O gráfico mal interpretado',
          text: 'A coluna em destaque mostra um salto de 40% no risco. Henderson aponta para a linha de base e discorre sobre algo que não está ali.',
          anxiety: -4,
        },
        {
          id: 'henderson-rush',
          label: 'A pressa de Henderson',
          text: 'Ele olha para o relógio, folheia as páginas e corta as frases no meio — um homem que decide antes de ouvir.',
          anxiety: -3,
        },
        {
          id: 'trembling-hands',
          label: 'Minhas mãos tremendo',
          text: 'O ponteiro treme na palma suada. Se eu levantar a voz, todo mundo vai virar para mim. Se eu não levantar, o dado morre na tela.',
          anxiety: -5,
        },
      ],
      choices: [
        {
          id: 'firm',
          label: 'Corrigir o gráfico com firmeza',
          requires: { minObserved: 1 },
          effects: { set: { firmHenderson: true }, anxiety: 10 },
          response: [
            { who: 'narration', text: 'Algo na postura da Malady adulta atravessa o tempo. A jovem analista engole a secura e ergue o queixo.' },
            { who: 'young-malady', text: 'Com licença, senhor Henderson. A coluna do meio não é a linha de base — é o pico de risco. Deixe-me reapresentar o dado.' },
            { who: 'narration', text: 'A sala fica em silêncio. Malady explica a leitura correta e suas implicações, sem atalhos, sem pedir desculpas.' },
            { who: 'marcus', text: 'Ela tem razão. Olha o eixo — o pico está ali, escrito.' },
            { who: 'henderson', text: 'Achei que já tínhamos resolvido isso. Pode sentar, analista.' },
            { who: 'narration', text: 'Henderson fica visivelmente irritado e constrangido, mas os outros membros da equipe trocam olhares impressionados com a clareza de Malady.' },
            { who: 'malady', text: 'Ganhei respeito naquele dia. E ganhei a antipatia dele. Foi a primeira vez que escolhi as duas coisas de propósito.' },
          ],
          goto: 't2-return',
        },
        {
          id: 'firm-plain',
          label: 'Corrigir educadamente, sem insistir',
          effects: { set: { firmHenderson: true }, anxiety: 4 },
          response: [
            { who: 'narration', text: 'A jovem Malady levanta a voz só um pouco — o suficiente para ser ouvida, não o suficiente para incomodar.' },
            { who: 'young-malady', text: 'Só para esclarecer, senhor Henderson: a coluna do meio mostra um salto de 40%. Talvez valha a pena olharmos de novo.' },
            { who: 'henderson', text: 'Hm. Quarenta por cento... Bom, anota aí e seguimos.' },
            { who: 'narration', text: 'Ele acena sem levantar os olhos do relatório. A correção entra pela metade — ouvida, arquivada, esquecida na pressa.' },
            { who: 'malady', text: 'Foi quase. Metade da frase ouvida é o tipo de quase que dói anos depois.' },
          ],
          goto: 't2-return',
        },
        {
          id: 'silent',
          label: 'Deixar passar',
          effects: { set: { silentHenderson: true }, anxiety: 8 },
          response: [
            { who: 'narration', text: 'A jovem Malady se encolhe sob o olhar de Henderson e murmura uma concordância.' },
            { who: 'young-malady', text: '...sim, senhor. É como o senhor disse.' },
            { who: 'narration', text: 'A análise falha segue adiante na apresentação, com o risco minimizado e o dado errado circulando pela sala.' },
            { who: 'narration', text: 'Semanas depois, o mesmo erro vira um problema para o cliente — e a culpa cai sobre quem não foi "clara o suficiente".' },
            { who: 'malady', text: 'Eu me calei por dois segundos. Depois, calei por anos. É assim que um padrão nasce.' },
          ],
          goto: 't2-return',
        },
      ],
    },
    't2-return': {
      id: 't2-return',
      locale: 'library',
      title: 'A Lâmina da Verdade',
      lines: [
        { who: 'narration', text: 'As luzes da sala de reunião se apagam por fim. Na Biblioteca, o livro "Dados Dissonantes" se fecha com um estalo seco.' },
        { who: 'archivist', text: 'A verdade pode ser uma lâmina. Empunhe-a, e você pode limpar seu caminho, ou meramente armar seus adversários. Cada palavra tem peso.' },
        { who: 'archivist', text: 'O silêncio pode ser um escudo, ou uma gaiola de sua própria construção. A omissão também é uma escolha.' },
        { who: 'malady', text: 'Naquele dia eu achei que estava escolhendo entre falar e calar. Era sobre ser ouvida — ou sobreviver.' },
        { who: 'narration', text: 'O abajur da mesa baixa a chama. Mais adiante na estante, outra encadernação aguarda.' },
      ],
      completesThread: 'thread2',
      goto: '@hub',
    },
  },
};
