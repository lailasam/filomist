import { ArrowIcon } from "./Icons";

export function HowToPlay({ onClose }: { onClose: () => void }) {
  const items = [
    ["01", "Leia o DNA", "FASTA é um formato de sequências: o nome começa com “>” e cada letra A, T, C ou G é uma base."],
    ["02", "Meça as diferenças", "Preencha a matriz contando as bases diferentes. A diagonal é zero e cada par aparece espelhado."],
    ["03", "Construa os ramos", "No UPGMA, una os clados com a menor distância e atualize as médias ponderadas."],
    ["04", "Dê seu veredito", "Identifique o organismo mais próximo da amostra e confira as pistas acumuladas."],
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
