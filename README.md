# 🧬 Filomist

**Filomist** é um jogo educativo de puzzle e investigação pericial com base na biologia computacional. No papel de uma perita forense/epidemiológica, a jogadora analisa amostras biológicas contaminadas, processa sequências em formato **FASTA**, calcula **matrizes de distâncias** e reconstrói **árvores filogenéticas** utilizando os algoritmos **UPGMA** e **Neighbor-Joining (NJ)** para descobrir a origem ou espécie responsável pela contaminação.

---

## 🎮 Conceito e Experiência de Jogo

* **Gênero:** Puzzle investigativo / Perícia científica por fases.
* **Proposta Visual:** Inspirada na navegação por fases de *Fireboy & Watergirl*, a tela de seleção apresenta uma **árvore ramificada** onde cada nó representa um caso investigativo. Concluir um caso ilumina os ramos conectados e desbloqueia os próximos desafios.
* **Objetivo:** Identificar corretamente a origem da contaminação em cada fase cruzando as evidências obtidas na reconstrução filogenética com pistas narrativas e biológicas liberadas ao longo da análise.

---

## 🔄 Core Loop (Ciclo Principal da Jogabilidade)

Em cada fase (caso pericial), a jogadora percorre 4 etapas sequenciais dentro da bancada de investigação:

1. **Leitura do Dossiê e Terminal FASTA:**
   * Apresentação do cenário do incidente e dos suspeitos/espécies candidatas.
   * Visualização das sequências de DNA (`A, T, C, G`) da amostra contaminada (`>Amostra_Contaminada`) e das amostras de referência.
   * *Recompensa:* Libera a **Pista 1**.
2. **Cálculo da Matriz de Distâncias:**
   * Comparação par a par entre as sequências para determinar a distância evolutiva (número de substituições/diferenças).
   * Validação imediata das células preenchidas pela jogadora.
   * *Recompensa:* Libera a **Pista 2**.
3. **Construção Iterativa da Árvore (UPGMA ou Neighbor-Joining):**
   * Seleção guiada dos pares mais próximos a cada iteração (menor distância no UPGMA; menor valor na matriz $Q$ no Neighbor-Joining).
   * Atualização dinâmica da matriz reduzida e desenho progressivo dos clados na tela.
   * *Recompensa:* Libera a **Pista 3**.
4. **Veredito Pericial:**
   * Com a árvore completa e as 3 pistas acumuladas, a jogadora aponta qual espécie/suspeito causou a contaminação (o táxon que forma o grupo-irmão mais próximo da amostra contaminada, corroborado pelas evidências).

---

## 🗺️ Estrutura e Progressão das Fases

O mapa inicial em árvore organiza os casos em ordem crescente de complexidade algorítmica:

| Fase (Nó) | Título do Caso | Sequências | Método | Mecânica e Foco Didático |
| :--- | :--- | :--- | :--- | :--- |
| **Nó 1 (Raiz)** | *O Caso do Frasco Trocado* | 4 sequências (8 pb) | **UPGMA** | **Tutorial guiado:** destaque visual das mutações entre pares, contagem simples de diferenças e primeira união de clados. |
| **Nó 2 (Ramo Esq.)** | *Surto na Estufa* | 4 sequências (10 pb) | **UPGMA** | **Empate de distâncias:** exige atenção à atualização da matriz pela média aritmética e cruzamento com pistas ambientais. |
| **Nó 3 (Ramo Dir.)** | *Amostra Adulterada* | 5 sequências (12 pb) | **Neighbor-Joining** | **Taxas evolutivas desiguais:** introdução à matriz transformada $Q$ e visualização de ramos com comprimentos distintos. |
| **Nó 4 (Copa)** | *Contaminação Cruzada* | 5 sequências (14 pb) | **Neighbor-Joining** | **Desafio final:** sem destaque automático de bases divergentes; exige domínio completo da matriz $Q$ e interpretação da árvore. |

### Sistema de Dicas e Pontuação
* **Pistas Automáticas:** Desbloqueadas ao concluir cada etapa técnica (FASTA, Matriz e Árvore), trazendo informações contextuais (ex.: habitat, janela temporal, vetor de transmissão) que eliminam falsos positivos.
* **Dica Extra (Opcional):** A jogadora pode solicitar uma pista adicional a qualquer momento, ao custo de 1 estrela na avaliação final da fase (máximo de 3 estrelas por caso).

---

## 📋 Requisitos do Projeto (Escopo MVP)

### Requisitos Funcionais
* **RF01 – Mapa de Níveis em Árvore:** Exibir a árvore de casos com estados visuais claros (*bloqueado*, *disponível* e *concluído*) e desbloqueio sequencial.
* **RF02 – Parser e Visualizador FASTA:** Exibir cabeçalhos e sequências nucleotídicas coloridas por base, com opção de destaque de diferenças nas fases iniciais.
* **RF03 – Matriz de Distâncias Interativa:** Permitir o preenchimento das distâncias par a par com espelhamento simétrico automático e feedback imediato de erro/acerto.
* **RF04 – Motor de Agrupamento (UPGMA e NJ):** Validar a escolha do par de união em cada rodada, recalcular a matriz reduzida e renderizar os nós/ramos da árvore em tempo real.
* **RF05 – Painel de Pistas e Veredito:** Gerenciar o desbloqueio das pistas por etapa e validar a escolha final do responsável pela contaminação, exibindo a explicação biológica do resultado.
* **RF06 – Persistência Local:** Salvar o progresso de fases concluídas e estrelas obtidas no `localStorage` do navegador.

### Requisitos Não Funcionais
* **RNF01 – Execução Web Leve:** Aplicação front-end autocontida em React + TypeScript + SVG, executável diretamente no navegador sem necessidade de backend.
* **RNF02 – Feedback Pedagógico Claro:** Mensagens de erro devem orientar o raciocínio (ex.: *"Ainda existe um par com menor valor na matriz Q"*), evitando frustração.
* **RNF03 – Arquitetura Orientada a Dados:** Cada fase deve ser definida em um arquivo estruturado (`JSON`), permitindo adicionar ou ajustar casos sem alterar o motor algorítmico.

---

## 🛠️ Stack Tecnológica e Estrutura Prevista

* **Interface e Estado:** React + TypeScript + Tailwind CSS (Vite)
* **Gráficos (Mapa e Dendrograma):** SVG dinâmico
* **Estrutura de Pastas:**
  ```text
  src/
  ├── data/          # Casos investigativos em JSON (FASTA, matrizes esperadas, pistas)
  ├── engine/        # Lógica pura: parser FASTA, distância, UPGMA e Neighbor-Joining
  ├── components/    # Mapa em árvore, terminal FASTA, matriz interativa, visualizador SVG
  └── App.tsx        # Controle de fluxo (Tela Inicial -> Mapa -> Bancada -> Veredito)