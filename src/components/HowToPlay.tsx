import { ArrowIcon } from "./Icons";

export function HowToPlay({ onClose }: { onClose: () => void }) {
  const items = [
    ["01", "Leia o DNA", "Os nomes e marcadores se baseiam em referências biológicas; as amostras e os registros narrativos do caso são didáticos."],
    ["02", "Meça as diferenças", "O algoritmo compara trechos já alinhados e do mesmo tamanho, contando as posições com bases incompatíveis (distância por posição, semelhante à de Hamming). Não é a distância de edição Levenshtein: inserções e deleções não são calculadas aqui. Códigos ambíguos de DNA compatíveis não contam como diferença. As distâncias da amostra são fornecidas; calcule as demais. A diagonal é zero e cada par aparece espelhado."],
    ["03", "Construa os ramos", "Una o par de clados com a menor distância. O UPGMA dá o mesmo peso a cada sequência original; ao atualizar a matriz, multiplique cada distância pelo número de sequências do clado correspondente e divida pelo total. Assim, clados maiores contribuem proporcionalmente mais — não se faz sempre a média simples entre dois clados."],
    ["04", "Dê seu veredito", "Cruze a árvore com as pistas do caso. A origem provável depende das evidências, não apenas da menor distância."],
  ];

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="how-modal" role="dialog" aria-modal="true" onMouseDown={(event) => event.stopPropagation()}>
        <button className="icon-button close" onClick={onClose} aria-label="Fechar">×</button>
        <p className="eyebrow">GUIA DA INVESTIGAÇÃO</p>
        <h2>Como jogar</h2>
        <div className="how-list">
          {items.map(([number, title, text]) => (
            <article key={number}>
              <div className="step-number">{number}</div>
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </article>
          ))}
        </div>
        <button className="primary wide" onClick={onClose}>
          Entendi. Vamos investigar <ArrowIcon />
        </button>
      </section>
    </div>
  );
}
