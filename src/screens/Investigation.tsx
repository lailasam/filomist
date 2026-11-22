import { useMemo, useState, type ReactElement } from "react";
import type { PhaseCase } from "../data/cases";
import { distanceMatrix, upgma, type UPGMACluster } from "../engine/upgma";
import { ArrowIcon } from "../components/Icons";

function FastaView({ item, onContinue }: { item: PhaseCase; onContinue: () => void }) {
  return (
    <div className="stage-grid">
      <section className="panel dossier">
        <p className="panel-kicker">DOSSIÊ DO CASO</p>
        <h3>{item.title}</h3>
        <p>{item.subtitle}</p>
        <div className="clue-preview"><span>PISTA DESBLOQUEADA</span><p>{item.clues[0]}</p></div>
      </section>
      <section className="panel fasta">
        <div className="panel-heading"><p className="panel-kicker">TERMINAL FASTA</p><span>4 bases · A T C G</span></div>
        <div className="fasta-list">
          {item.sequences.map((sequence) => (
            <div className="fasta-record" key={sequence.name}>
              <b>&gt;{sequence.name}</b>
              <code>{sequence.sequence.split("").map((base, index) => (
                <span key={index} className={`base base-${base}`}>{base}</span>
              ))}</code>
            </div>
          ))}
        </div>
      </section>
      <button className="primary stage-next" onClick={onContinue}>Calcular distâncias <ArrowIcon /></button>
    </div>
  );
}

function MatrixView({ item, onContinue }: { item: PhaseCase; onContinue: () => void }) {
  const { labels, matrix } = useMemo(() => distanceMatrix(item.sequences), [item]);
  const [values, setValues] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState("");

  const setValue = (row: number, col: number, value: string) => {
    setValues((current) => ({
      ...current,
      [`${row}-${col}`]: value,
      [`${col}-${row}`]: value,
    }));
  };

  const check = () => {
    let correct = true;
    for (let i = 0; i < labels.length; i++) {
      for (let j = i + 1; j < labels.length; j++) {
        if (values[`${i}-${j}`] !== String(matrix[i][j])) correct = false;
      }
    }
    setFeedback(correct ? "Matriz correta. A segunda pista foi desbloqueada." : "Ainda existem valores incorretos. Releia as bases diferentes.");
  };

  return (
    <div className="stage-grid matrix-stage">
      <section className="panel matrix-panel">
        <div className="panel-heading"><p className="panel-kicker">MATRIZ DE DISTÂNCIAS</p><span>Substituições entre pares</span></div>
        <div className="matrix-wrap">
          <table className="distance-table">
            <thead><tr><th /><th>{labels.map((label) => <span key={label}>{label.slice(0, 5)}</span>)}</th></tr></thead>
            <tbody>
              {labels.map((label, row) => (
                <tr key={label}>
                  <th>{label.slice(0, 5)}</th>
                  {labels.map((_, col) => (
                    <td key={col}>
                      {row === col ? <span className="zero">0</span> : row < col ? (
                        <input
                          aria-label={`${label} com ${labels[col]}`}
                          value={values[`${row}-${col}`] || ""}
                          onChange={(event) => setValue(row, col, event.target.value)}
                        />
                      ) : <span>{values[`${row}-${col}`] || "·"}</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {feedback && <p className={feedback.startsWith("Matriz") ? "feedback success" : "feedback"}>{feedback}</p>}
        <button className="secondary stage-button" onClick={check}>Validar matriz</button>
      </section>
      <aside className="panel clues-panel">
        <p className="panel-kicker">PISTAS</p>
        <div className="clue"><b>01</b><p>{item.clues[0]}</p></div>
        <div className="clue"><b>02</b><p>{item.clues[1]}</p></div>
        <div className="clue locked-clue"><b>03</b><p>Construa a árvore para revelar.</p></div>
      </aside>
      {feedback.startsWith("Matriz") && <button className="primary stage-next" onClick={onContinue}>Construir árvore <ArrowIcon /></button>}
    </div>
  );
}

function TreeView({ item, onContinue }: { item: PhaseCase; onContinue: () => void }) {
  const tree = useMemo(() => upgma(item.sequences), [item]);
  const [built, setBuilt] = useState(false);
  const [usedHint, setUsedHint] = useState(false);

  const drawTree = (node: UPGMACluster, x: number, y: number, width: number): ReactElement[] => {
    if (!node.left || !node.right) {
      return [
        <g key={node.name}>
          <line x1={x} y1={y} x2={x} y2={y + 55} stroke="#42DA9D" strokeWidth="2" />
          <text x={x} y={y + 72} textAnchor="middle" fill="#DCEDE1" fontSize="11">{node.name.slice(0, 15)}</text>
        </g>,
      ];
    }
    const leftX = x - width / 4;
    const rightX = x + width / 4;
    const nextY = y + 65;
    return [
      ...drawTree(node.left, leftX, nextY, width / 2),
      ...drawTree(node.right, rightX, nextY, width / 2),
      <g key={node.name}>
        <line x1={leftX} y1={nextY} x2={rightX} y2={nextY} stroke="#42DA9D" strokeWidth="2" />
        <line x1={x} y1={nextY} x2={x} y2={nextY - 50} stroke="#42DA9D" strokeWidth="2" />
      </g>,
    ];
  };

  return (
    <div className="stage-grid tree-stage">
      <section className="panel tree-panel">
        <div className="panel-heading"><p className="panel-kicker">ÁRVORE FILOGENÉTICA</p><span>UPGMA</span></div>
        <div className="tree-canvas">
          {!built ? (
            <div className="build-prompt">
              <div className="branch-symbol">⌁</div>
              <p>Una os clados pela menor distância calculada na matriz.</p>
              <button className="primary" onClick={() => setBuilt(true)}>Montar árvore</button>
            </div>
          ) : (
            <svg viewBox="0 0 600 300" role="img" aria-label="Árvore filogenética construída">{drawTree(tree, 300, 35, 440)}</svg>
          )}
        </div>
        {built && <button className="hint-button" onClick={() => setUsedHint(true)}>Pedir dica extra −1 estrela</button>}
      </section>
      <aside className="panel clues-panel">
        <p className="panel-kicker">PISTAS</p>
        {item.clues.map((clue, index) => (
          <div className="clue" key={clue}>
            <b>{String(index + 1).padStart(2, "0")}</b>
            <p>{index === 2 && !built ? "Construa a árvore para revelar." : clue}</p>
          </div>
        ))}
        {usedHint && <p className="hint-note">Dica usada: procure o organismo idêntico à amostra.</p>}
      </aside>
      {built && <button className="primary stage-next" onClick={onContinue}>Dar o veredito <ArrowIcon /></button>}
    </div>
  );
}

function VerdictView({ item, onFinish }: { item: PhaseCase; onFinish: (correct: boolean) => void }) {
  const [selected, setSelected] = useState("");
  const [answered, setAnswered] = useState(false);
  const options = item.sequences.filter((sequence) => sequence.name !== item.sampleName).map((sequence) => sequence.name);

  return (
    <div className="stage-grid verdict-stage">
      <section className="panel verdict-panel">
        <p className="panel-kicker">VEREDITO PERICIAL</p>
        <h3>Qual organismo contaminou a amostra?</h3>
        <div className="options">
          {options.map((option) => (
            <button
              key={option}
              className={selected === option ? "option selected" : "option"}
              onClick={() => !answered && setSelected(option)}
            >
              {option}
            </button>
          ))}
        </div>
        {answered ? (
          <div className={selected === item.answer ? "verdict-result success" : "verdict-result"}>
            <b>{selected === item.answer ? "Veredito correto" : "Veredito incorreto"}</b>
            <p>{item.veredito}</p>
            <button className="primary" onClick={() => onFinish(selected === item.answer)}>Concluir fase <ArrowIcon /></button>
          </div>
        ) : (
          <button className="primary" disabled={!selected} onClick={() => setAnswered(true)}>Confirmar veredito</button>
        )}
      </section>
      <aside className="panel clues-panel">
        <p className="panel-kicker">PISTAS ACUMULADAS</p>
        {item.clues.map((clue, index) => <div className="clue" key={clue}><b>{index + 1}</b><p>{clue}</p></div>)}
      </aside>
    </div>
  );
}

type InvestigationProps = {
  item: PhaseCase;
  progressStars: number;
  onBack: () => void;
  onHow: () => void;
  onFinish: (correct: boolean) => void;
};

export function Investigation({ item, progressStars, onBack, onHow, onFinish }: InvestigationProps) {
  const [stage, setStage] = useState(1);
  return (
    <main className="case screen">
      <header className="topbar">
        <div className="brand">
          <b>FILOMIST</b>
        </div>
        <button className="icon-button" onClick={onHow} aria-label="Ajuda">?</button>
      </header>
      <section className="case-content">
        <div className="case-header">
          <button className="back-button" onClick={onBack}>←</button>
          <div><p className="eyebrow">CASO {String(item.id).padStart(2, "0")}</p><h2>{item.title}</h2></div>
          <div className="stars" aria-label={`${progressStars} de 3 estrelas`}>
            {[1, 2, 3].map((star) => <span key={star} className={star <= progressStars ? "star active" : "star"}>★</span>)}
          </div>
        </div>
        <nav className="stage-nav" aria-label="Etapas da investigação">
          {["Leitura FASTA", "Matriz de distâncias", "Construção UPGMA", "Veredito"].map((label, index) => (
            <button key={label} className={stage === index + 1 ? "active" : stage > index + 1 ? "done" : ""} onClick={() => stage > index + 1 && setStage(index + 1)}>
              <span>{stage > index + 1 ? "✓" : index + 1}</span>
              <div><small>ETAPA {String(index + 1).padStart(2, "0")}</small><b>{label}</b></div>
            </button>
          ))}
        </nav>
        {stage === 1 && <FastaView item={item} onContinue={() => setStage(2)} />}
        {stage === 2 && <MatrixView item={item} onContinue={() => setStage(3)} />}
        {stage === 3 && <TreeView item={item} onContinue={() => setStage(4)} />}
        {stage === 4 && <VerdictView item={item} onFinish={onFinish} />}
      </section>
    </main>
  );
}
