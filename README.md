# Filomist

Filomist é um jogo educativo de investigação filogenética. Em cada caso, a pessoa compara trechos de DNA, preenche matrizes de distância e constrói manualmente uma árvore pelo método UPGMA. As evidências genéticas são combinadas com pistas narrativas para chegar a um veredito.

## Executar o projeto

Requisitos: Node.js e npm.

```bash
npm install
npm run dev
```

Para verificar a versão de produção:

```bash
npm run build
npm run preview
```

## Como funciona o jogo

Cada fase tem quatro etapas:

1. **Leitura do caso e dos trechos FASTA** — apresenta a narrativa, as sequências de referência e a primeira pista. A sequência da amostra fica reservada.
2. **Matriz de distâncias** — as distâncias da amostra são fornecidas; a pessoa calcula as distâncias entre as referências. Os valores são conferidos pelo jogo e a segunda pista é liberada quando a matriz está correta.
3. **Construção manual UPGMA** — a pessoa escolhe um par com a menor distância, calcula a altura do novo nó (`distância ÷ 2`), os comprimentos dos dois ramos (`altura do novo nó − altura do clado filho`) e as distâncias do novo clado para os restantes. O jogo confere os cálculos e a atualização da matriz; a árvore só é exibida depois que todas as uniões são concluídas. Dicas extras podem ser solicitadas durante a construção.
4. **Veredito** — combina a árvore e as pistas do caso. Uma resposta incorreta permite tentar novamente; só o veredito correto conclui a fase.

É possível retornar às etapas anteriores sem perder os valores preenchidos. Durante a atualização da matriz UPGMA, abra **“Consultar a matriz anterior para fazer as contas”** para rever as distâncias usadas no cálculo.

## Como são calculadas as distâncias

Os trechos usados no exercício já estão alinhados e têm o mesmo comprimento. O algoritmo compara cada posição do par de sequências e conta as bases incompatíveis: é uma contagem por posição do tipo distância de Hamming, não a distância de edição de Levenshtein. Levenshtein permite inserções e deleções; este exercício não as calcula, pois as sequências já estão alinhadas. Códigos ambíguos IUPAC são considerados compatíveis quando representam pelo menos uma mesma base possível; posições compatíveis não aumentam a distância. Sequências com comprimentos diferentes não podem ser comparadas por essa função.

A distância é, portanto, uma contagem de diferenças no trecho analisado; não é uma estimativa de distância evolutiva corrigida por um modelo de substituição.

## Como funciona o UPGMA

Em cada rodada, escolha qualquer par empatado com a menor distância na matriz atual. Para os clados unidos `Ci` e `Cj`, calcule a altura do nó como `h(Ck) = D(Ci, Cj) / 2`. O comprimento de cada ramo é a altura do nó pai menos a altura do nó filho: `ramo(Ci → Ck) = h(Ck) − h(Ci)` e `ramo(Cj → Ck) = h(Ck) − h(Cj)`.

Depois, atualize a distância do novo clado para cada clado restante. Cada sequência original contribui igualmente; a fórmula equivalente para atualizar a matriz é:

```text
d(A∪B, C) = [nA × d(A, C) + nB × d(B, C)] / (nA + nB)
```

`nA` e `nB` são as quantidades de sequências originais nos clados A e B. Por isso, quando os clados têm tamanhos diferentes, a atualização não é a média simples das duas distâncias. Valores fracionários podem ser digitados com ponto ou vírgula decimal.

## Fases e progresso

- A fase 1 libera as fases 2 e 3.
- As fases 2 e 3, quando concluídas, liberam a fase 4.
- O progresso das fases concluídas e as estrelas são armazenados no `localStorage` do navegador.
- A árvore representa semelhança entre os trechos comparados; sozinha, ela não comprova a origem de uma amostra ou de um incidente.

Os dados e as narrativas são organizados para fins didáticos. Trechos curtos não devem ser interpretados como identificação biológica conclusiva.

## Tecnologias

- React e TypeScript
- Vite
- SVG para visualização da árvore

## Estrutura principal

```text
src/
├── components/       # Componentes compartilhados e guia do jogo
├── data/             # Casos, referências e fragmentos usados no exercício
├── engine/           # Comparação de sequências e operações UPGMA
├── screens/          # Telas inicial, mapa, investigação e conclusão
├── App.tsx           # Navegação, progresso e desbloqueio das fases
└── styles.css        # Estilos da aplicação
```
