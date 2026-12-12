// The seven endings, resolved by src/state.js from the cumulative flags.
// A-G follow the design doc: golden, realistic, pyrrhic, despair, lost-in-time,
// revelation and ambiguous. `vo` is the final voice-over that closes each one.

export const ENDINGS = {
  A: {
    title: 'A Arquitetura de um Novo Amanhã',
    text: 'A Torre Anil não caiu sobre ninguém.\nOs laudos foram reconsiderados, o projeto redesenhado, as vozes que você amplificou finalmente ouvidas.\nMalady não virou heroína de jornal; virou uma analista em quem as pessoas confiam.\nLia aparece nos aniversários. Henderson evita o assunto. Marcus manda artigos com entusiasmo.\nO trauma não foi apagado, mas perdeu o poder de decidir por ela.\nHá manhãs em que o eclipse azul ainda volta, e Malady o observa sem medo.\nEla constrói, um fio de cada vez.',
    vo: 'O passado não pode ser apagado, mas pode ser compreendido. E com compreensão, podemos construir um futuro diferente. Um fio de cada vez.',
  },
  B: {
    title: 'A Analista Vigilante',
    text: 'A Torre Anil aconteceu, e Malady não conseguiu impedi-la.\nMas ela aprendeu a viver com as cicatrizes em vez de se esconder atrás delas.\nHoje ajuda outras vítimas de trauma, com a paciência de quem já esteve no fundo.\nA culpa ainda visita, mas já não mora com ela.\nLia continua por perto, quando está. Marcus respeita o silêncio. Henderson é um nome em um relatório antigo.\nO presente não foi consertado; foi habitado.\nE ela também continua.',
    vo: 'Algumas tempestades não podem ser evitadas. Mas podemos aprender a dançar na chuva, e a reconstruir quando o sol voltar. A vida continua, e eu também.',
  },
  C: {
    title: 'O Preço da Mudança',
    text: 'A Torre Anil não foi construída sobre as vidas que teria esmagado.\nO preço veio inteiro para Malady: o emprego perdido, o processo, os amigos que se afastaram com medo do seu nome.\nEla mora menor, fala menos, dorme com a luz acesa em algumas noites.\nDo lado de fora, a cidade segue sem saber que deve algo a uma mulher que ninguém quis ouvir.\nCada vitória tem uma fatura, e a dela foi cobrada em silêncio.\nEla faria tudo de novo. Provavelmente.',
    vo: 'Eu salvei muitos... mas perdi a mim mesma no processo? Talvez alguns sacrifícios sejam o único caminho. Resta saber se valeu a pena.',
  },
  D: {
    title: 'Ecos em um Quarto Vazio',
    text: 'Nada mudou. Ou mudou para pior.\nMalady volta ao apartamento e reconhece cada objeto como uma acusação.\nAs tentativas de intervenção se acumulam no histórico como cicatrizes que não fecham.\nA ansiedade que ela tentou domar agora decide quando ela consegue sair da cama.\nHá uma janela, uma cidade, uma TV que nunca desliga.\nEla pensa no primeiro eclipse, no peso que a trouxe até ali.\nOs ecos não se calam. Ela ainda não sabe se quer que se calem.',
    vo: 'Tentei. Oh, como tentei. Mas algumas correntes são fortes demais. Alguns ecos nunca se calam.',
  },
  E: {
    title: 'A Curadora do Que Foi',
    text: 'Malady não volta ao presente.\nEla fica entre as estantes, reorganizando memórias que já não podem ser corrigidas.\nCada intervenção é um rascunho refeito; cada refeição, uma página virada no lugar.\nO Arquivista a observa às vezes, com algo parecido com tristeza.\nDo lado de fora, o tempo passa sem ela, e ela deixa.\nHá uma segurança estranha em uma prisão que você mesmo constrói.\nÉ isso que ela chama de paz, e é isso que ela tem.',
    vo: 'Algumas almas preferem a segurança do conhecido, mesmo que seja uma prisão de sua própria autoria. A realidade pode ser uma amante cruel.',
  },
  F: {
    title: 'Além do Eclipse',
    text: 'A verdade que Malady procurou não cabia na Torre Anil.\nEla confrontou o Arquivista e recebeu mais perguntas do que respostas: a Biblioteca, o eclipse, a sua estranha capacidade de ver o que ninguém vê.\nTalvez ela seja um anticorpo do tempo. Talvez o Arquivista seja uma inteligência antiga. Talvez o universo seja um ciclo de colapsos e recomeços.\nO desastre que a obcecava encolhe diante disso, sem deixar de doer.\nMalady volta ao presente com o olhar de quem viu o mecanismo por trás do cenário.\nEla não sabe mais quem é. Sabe que é parte de algo maior.\nIsso pode ser liberdade. Pode ser terror. Talvez seja as duas coisas.',
    vo: 'O desastre da Torre Anil... era apenas um sintoma. A verdadeira questão é muito, muito maior. E eu... eu sou parte dela, quer queira, quer não.',
  },
  G: {
    title: 'A Cascata Imprevista',
    text: 'Malady evitou a Torre Anil, e o mundo reagiu como um organismo ferido.\nA corporação exposta entrou em colapso: demissões em massa, cidades pequenas quebradas, raiva procurando dono.\nOutros leram a sua história e concluíram que também podiam consertar o mundo à força.\nEla não criou o incêndio, mas acendeu o fósforo.\nNão há vitória clara: há vidas salvas de um lado e estragos que ela não sabe medir do outro.\nMalady puxou um fio, e o tecido inteiro começou a se desfazer.\nEla se pergunta onde isso termina. Ninguém responde.',
    vo: 'Eu puxei um fio... e todo o tecido começou a se desfazer de uma maneira que eu nunca poderia ter previsto. Consertar uma coisa é quebrar outra? Onde isso termina?',
  },
};
