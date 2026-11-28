import { useMemo, useState, type ReactElement } from "react";
import type { PhaseCase } from "../data/cases";
import { distanceMatrix, mergeUPGMAClusters, type UPGMACluster } from "../engine/upgma";
import { ArrowIcon } from "../components/Icons";

function FastaView({ item, onContinue }: { item: PhaseCase; onContinue: () => void }) {
  const references = item.sequences.filter((sequence) => sequence.name !== item.sampleName);

  return (
    <div className="stage-grid">
      <section className="panel dossier">
        <p className="panel-kicker">DOSSIÊ DO CASO</p>
        <h3>{item.title}</h3>
        <p>{item.subtitle}</p>
        <div className="clue-preview"><span>PISTA DESBLOQUEADA</span><p>{item.clues[0]}</p></div>
      </section>
      <section className="panel fasta">
        <div className="panel-heading"><p className="panel-kicker">TERMINAL FASTA</p><span>{references.length} referências · {item.sequences[0].sequence.length} bases por trecho</span></div>
        <div className="sample-withheld">
          <b>&gt;Amostra didática (sequência reservada)</b>
          <span>As distâncias da amostra serão fornecidas na próxima etapa.</span>
        </div>
        <div className="fasta-list">
          {references.map((sequence) => (
            <div className="fasta-record" key={sequence.name}>
              <div className="fasta-name">
                <b>&gt;{sequence.name}</b>
                {sequence.accession && <small>{sequence.accession}</small>}
              </div>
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
  const sampleIndex = labels.indexOf(item.sampleName);
  const [values, setValues] = useState<Record<string, string>>(() => {
    const provided: Record<string, string> = {};
    for (let row = 0; row < labels.length; row++) {
      for (let col = row + 1; col < labels.length; col++) {
        if (row === sampleIndex || col === sampleIndex) {
          const value = String(matrix[row][col]);
          provided[`${row}-${col}`] = value;
          provided[`${col}-${row}`] = value;
        }
      }
    }
    return provided;
  });
  const [feedback, setFeedback] = useState("");

  const setValue = (row: number, col: number, value: string) => {
    setFeedback("");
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
    setFeedback(correct ? "Matriz correta. A segunda pista foi desbloqueada." : "Ainda existem valores incorretos. Reconte as posições diferentes no trecho.");
  };

  return (
    <div className="stage-grid matrix-stage">
      <section className="panel matrix-panel">
        <div className="panel-heading"><p className="panel-kicker">MATRIZ DE DISTÂNCIAS</p><span>Diferenças por posição</span></div>
        <p className="matrix-note">O algoritmo confere a contagem de posições diferentes nos trechos alinhados. As distâncias da amostra já estão preenchidas; calcule as diferenças entre as referências.</p>
        <div className="matrix-wrap">
          <table className="distance-table">
            <thead>
              <tr>
                <th>DNA</th>
                {labels.map((label) => (
                  <th key={label} title={label}>{label === item.sampleName ? "Amostra" : label.replace(/_/g, " ")}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {labels.map((label, row) => (
                <tr key={label}>
                  <th title={label}>{label === item.sampleName ? "Amostra" : label.replace(/_/g, " ")}</th>
                  {labels.map((_, col) => (
                    <td key={col}>
                      {row === col ? <span className="zero">0</span> : row < col ? (
                        row === sampleIndex || col === sampleIndex ? (
                          <span className="provided-distance" title="Distância fornecida">{values[`${row}-${col}`]}</span>
                        ) : (
                          <input
                            aria-label={`${label} com ${labels[col]}`}
                            value={values[`${row}-${col}`] || ""}
                            onChange={(event) => setValue(row, col, event.target.value)}
                          />
                        )
                      ) : (
                        <span className={row === sampleIndex || col === sampleIndex ? "provided-distance" : ""}>
                          {values[`${row}-${col}`] || "·"}
                        </span>
                      )}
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
        <div className="clue"><b>02</b><p>{feedback.startsWith("Matriz") ? item.clues[1] : "Valide a matriz para revelar esta pista."}</p></div>
        <div className="clue locked-clue"><b>03</b><p>Construa a árvore para revelar.</p></div>
      </aside>
      {feedback.startsWith("Matriz") && <button className="primary stage-next" onClick={onContinue}>Construir árvore <ArrowIcon /></button>}
    </div>
  );
}

type PendingUPGMAMerge = ReturnType<typeof mergeUPGMAClusters> & {
  left: UPGMACluster;
  right: UPGMACluster;
  distance: number;
};

type MergeHistoryEntry = {
  left: string;
  right: string;
  distance: number;
  height: number;
  leftBranch: number;
  rightBranch: number;
};

function clusterLabel(cluster: UPGMACluster) {
  return cluster.members.map((member) => member.replace(/_/g, " ")).join(" + ");
}

function formatDistance(value: number) {
  return Number(value.toFixed(2)).toString();
}

function parseDistance(value: string) {
  const normalized = value.trim().replace(",", ".");
  return normalized ? Number(normalized) : Number.NaN;
}

function matchesDistance(value: string, expected: number) {
  const parsed = parseDistance(value);
  return Number.isFinite(parsed) && Math.abs(parsed - expected) <= 0.011;
}

function drawClusterTree(root: UPGMACluster): ReactElement[] {
  const elements: ReactElement[] = [];
  const leafCount = root.members.length;
  const leafY = 410;
  const maxHeight = root.height;
  let leafIndex = 0;

  const visit = (node: UPGMACluster, depth: number): { x: number; y: number } => {
    if (!node.left || !node.right) {
      const x = leafCount === 1 ? 480 : 75 + (810 * leafIndex) / (leafCount - 1);
      leafIndex++;
      elements.push(
        <text key={`leaf-${node.name}`} x={x} y={leafY + 24} textAnchor="middle" fill="#DCEDE1" fontSize="14">
          {node.name.replace(/_/g, " ")}
        </text>,
      );
      return { x, y: leafY };
    }

    const left = visit(node.left, depth + 1);
    const right = visit(node.right, depth + 1);
    const y = maxHeight > 0 ? leafY - (node.height / maxHeight) * 300 : leafY - depth * 60;
    elements.push(
      <g key={`merge-${node.name}`}>
        <line x1={left.x} y1={left.y} x2={left.x} y2={y} stroke="#42DA9D" strokeWidth="2" />
        <line x1={right.x} y1={right.y} x2={right.x} y2={y} stroke="#42DA9D" strokeWidth="2" />
        <line x1={left.x} y1={y} x2={right.x} y2={y} stroke="#42DA9D" strokeWidth="2" />
      </g>,
    );
    return { x: (left.x + right.x) / 2, y };
  };

  visit(root, 1);
  return elements;
}

function TreeView({ item, onContinue }: { item: PhaseCase; onContinue: () => void }) {
  const [clusters, setClusters] = useState<UPGMACluster[]>(() =>
    item.sequences.map((sequence) => ({
      name: sequence.name,
      members: [sequence.name],
      height: 0,
    })),
  );
  const [matrix, setMatrix] = useState<number[][]>(() => distanceMatrix(item.sequences).matrix);
  const [selectedPair, setSelectedPair] = useState<{ left: number; right: number } | null>(null);
  const [pending, setPending] = useState<PendingUPGMAMerge | null>(null);
  const [heightValues, setHeightValues] = useState({ node: "", leftBranch: "", rightBranch: "" });
  const [heightValidated, setHeightValidated] = useState(false);
  const [updatedValues, setUpdatedValues] = useState<Record<string, string>>({});
  const [mergeHistory, setMergeHistory] = useState<MergeHistoryEntry[]>([]);
  const [feedback, setFeedback] = useState("");
  const [extraHintIndex, setExtraHintIndex] = useState(0);

  const pairs = clusters.flatMap((_, left) =>
    clusters.slice(left + 1).map((__, offset) => {
      const right = left + offset + 1;
      return { left, right, distance: matrix[left][right] };
    }),
  );
  const minimumDistance = pairs.length ? Math.min(...pairs.map((pair) => pair.distance)) : 0;
  const tree = clusters.length === 1 ? clusters[0] : null;
  const totalMerges = item.sequences.length - 1;
  const currentMerge = totalMerges - clusters.length + 2;
  const extraHints = pending && !heightValidated
    ? [
        "Use a distância do par que você acabou de unir: ela aparece na etapa da matriz anterior.",
        "A altura do novo nó é metade dessa distância: h(K) = D(Ci, Cj) ÷ 2.",
        "Cada ramo liga um nó filho ao novo nó: comprimento = altura do novo nó − altura do filho.",
      ]
    : pending
    ? [
        "n é a quantidade de sequências originais dentro de cada clado; um clado com uma sequência tem n = 1.",
        "Para cada célula nova, use as duas distâncias da matriz anterior até o mesmo clado restante.",
        "Cada sequência original deve contribuir igualmente. Por isso, o tamanho de cada clado determina sua proporção na média.",
      ]
    : [
        "Ignore a diagonal de zeros: ela compara cada clado consigo mesmo, não é uma opção de união.",
        "Compare os valores fora da diagonal e escolha o menor. Se houver empate no menor valor, qualquer par empatado serve.",
        "Depois da união, não reaproveite apenas uma das distâncias: recalcule cada distância do novo clado para os clados restantes.",
      ];

  const renderDistanceTable = (
    shownClusters: UPGMACluster[],
    shownMatrix: number[][],
    editableMergedIndex?: number,
  ) => (
    <div className="matrix-wrap">
      <table className="distance-table upgma-distance-table">
        <thead>
          <tr>
            <th>Clados</th>
            {shownClusters.map((cluster, index) => (
              <th key={index} title={clusterLabel(cluster)}>{clusterLabel(cluster)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {shownClusters.map((cluster, row) => (
            <tr key={row}>
              <th title={clusterLabel(cluster)}>{clusterLabel(cluster)}</th>
              {shownClusters.map((_, col) => {
                const isNewDistance = editableMergedIndex !== undefined && col === editableMergedIndex && row < col;
                const isMirroredNewDistance = editableMergedIndex !== undefined && row === editableMergedIndex && col < row;

                return (
                  <td key={col}>
                    {row === col ? <span className="zero">0</span> : isNewDistance ? (
                      <input
                        aria-label={`Distância entre ${clusterLabel(shownClusters[row])} e ${clusterLabel(shownClusters[col])}`}
                        inputMode="decimal"
                        value={updatedValues[String(row)] ?? ""}
                        onChange={(event) => {
                          setUpdatedValues((current) => ({ ...current, [row]: event.target.value }));
                          setFeedback("");
                        }}
                      />
                    ) : isMirroredNewDistance ? (
                      <span className="provided-distance">{updatedValues[String(col)] || "·"}</span>
                    ) : (
                      <span className="provided-distance">{formatDistance(shownMatrix[row][col])}</span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const confirmMerge = () => {
    if (!selectedPair) return;
    const { left, right } = selectedPair;
    const distance = matrix[left][right];

    if (distance > minimumDistance + 1e-9) {
      setFeedback("Esse par não tem a menor distância. Revise a matriz atual e tente novamente.");
      return;
    }

    const result = mergeUPGMAClusters(clusters, matrix, left, right);
    setPending({
      ...result,
      left: clusters[left],
      right: clusters[right],
      distance,
    });
    setHeightValues({ node: "", leftBranch: "", rightBranch: "" });
    setHeightValidated(false);
    setUpdatedValues({});
    setSelectedPair(null);
    setFeedback("");
    setExtraHintIndex(0);
  };

  const validateHeightAndBranches = () => {
    if (!pending) return;
    const merged = pending.clusters[pending.clusters.length - 1];
    const expectedLeftBranch = merged.height - pending.left.height;
    const expectedRightBranch = merged.height - pending.right.height;

    if (!matchesDistance(heightValues.node, merged.height)) {
      setFeedback("Altura incorreta. Calcule h do novo nó dividindo a distância da união por 2.");
      return;
    }

    if (
      !matchesDistance(heightValues.leftBranch, expectedLeftBranch) ||
      !matchesDistance(heightValues.rightBranch, expectedRightBranch)
    ) {
      setFeedback("Comprimento de ramo incorreto. Subtraia a altura de cada clado filho da altura do novo nó.");
      return;
    }

    if (pending.clusters.length === 1) {
      setClusters(pending.clusters);
      setMatrix(pending.matrix);
      setMergeHistory((current) => [
        ...current,
        {
          left: clusterLabel(pending.left),
          right: clusterLabel(pending.right),
          distance: pending.distance,
          height: merged.height,
          leftBranch: expectedLeftBranch,
          rightBranch: expectedRightBranch,
        },
      ]);
      setPending(null);
      setFeedback("");
      return;
    }

    setHeightValidated(true);
    setFeedback("Altura e comprimentos dos ramos corretos. Agora atualize a matriz.");
    setExtraHintIndex(0);
  };

  const validateUpdatedMatrix = () => {
    if (!pending || !heightValidated) return;
    const mergedIndex = pending.clusters.length - 1;
    const correct = pending.clusters.slice(0, mergedIndex).every((_, index) => {
      return matchesDistance(updatedValues[String(index)] ?? "", pending.matrix[index][mergedIndex]);
    });

    if (!correct) {
      setFeedback("Há valores incorretos ou faltando. Recalcule dando a cada sequência original o mesmo peso.");
      return;
    }

    setClusters(pending.clusters);
    setMatrix(pending.matrix);
    setMergeHistory((current) => [
      ...current,
      {
        left: clusterLabel(pending.left),
        right: clusterLabel(pending.right),
        distance: pending.distance,
        height: pending.clusters[mergedIndex].height,
        leftBranch: pending.clusters[mergedIndex].height - pending.left.height,
        rightBranch: pending.clusters[mergedIndex].height - pending.right.height,
      },
    ]);
    setPending(null);
    setHeightValidated(false);
    setHeightValues({ node: "", leftBranch: "", rightBranch: "" });
    setUpdatedValues({});
    setFeedback("Matriz atualizada corretamente. Encontre a próxima menor distância.");
    setExtraHintIndex(0);
  };

  const requestExtraHint = () => {
    setExtraHintIndex((current) => Math.min(current + 1, extraHints.length));
  };

  return (
    <div className="stage-grid tree-stage">
      <section className="panel tree-panel">
        <div className="panel-heading"><p className="panel-kicker">CONSTRUÇÃO MANUAL UPGMA</p><span>{tree ? "Árvore concluída" : `Junção ${currentMerge} de ${totalMerges}`}</span></div>
        {tree ? (
          <>
            <p className="matrix-note">Você determinou cada união e atualizou as distâncias entre os clados.</p>
            <div className="tree-canvas">
              <svg viewBox="0 0 960 500" role="img" aria-label="Árvore UPGMA construída pelo jogador">
                {drawClusterTree(tree)}
              </svg>
            </div>
            <p className="tree-note">A árvore representa semelhanças nos trechos comparados; não comprova sozinha a origem da amostra.</p>
          </>
        ) : pending ? (
          <>
            <p className="upgma-formula">
              {clusterLabel(pending.left)} (n={pending.left.members.length}) + {clusterLabel(pending.right)} (n={pending.right.members.length})
            </p>
            {!heightValidated ? (
              <>
                <p className="matrix-note">
                  Calcule a altura do novo nó e os comprimentos dos dois ramos, usando a distância da união e as alturas dos clados filhos.
                </p>
                <div className="upgma-height-form">
                  <p className="upgma-formula">
                    D({clusterLabel(pending.left)}, {clusterLabel(pending.right)}) = {formatDistance(pending.distance)}
                    <br />
                    h(novo nó) = D ÷ 2
                    <br />
                    comprimento do ramo = h(novo nó) − h(clado filho)
                  </p>
                  <label>
                    Altura do novo nó
                    <input
                      aria-label="Altura do novo nó"
                      inputMode="decimal"
                      value={heightValues.node}
                      onChange={(event) => {
                        setHeightValues((current) => ({ ...current, node: event.target.value }));
                        setFeedback("");
                      }}
                    />
                  </label>
                  <label>
                    Ramo até {clusterLabel(pending.left)} (h={formatDistance(pending.left.height)})
                    <input
                      aria-label={`Comprimento do ramo até ${clusterLabel(pending.left)}`}
                      inputMode="decimal"
                      value={heightValues.leftBranch}
                      onChange={(event) => {
                        setHeightValues((current) => ({ ...current, leftBranch: event.target.value }));
                        setFeedback("");
                      }}
                    />
                  </label>
                  <label>
                    Ramo até {clusterLabel(pending.right)} (h={formatDistance(pending.right.height)})
                    <input
                      aria-label={`Comprimento do ramo até ${clusterLabel(pending.right)}`}
                      inputMode="decimal"
                      value={heightValues.rightBranch}
                      onChange={(event) => {
                        setHeightValues((current) => ({ ...current, rightBranch: event.target.value }));
                        setFeedback("");
                      }}
                    />
                  </label>
                </div>
              </>
            ) : (
              <>
                <p className="matrix-note">
                  Cada sequência original tem o mesmo peso. Calcule as distâncias do novo clado para os grupos restantes:
                  {" "}d(A∪B, C) = (d(A, C) × nA + d(B, C) × nB) ÷ (nA + nB).
                </p>
                <details className="previous-matrix">
                  <summary>Consultar a matriz anterior para fazer as contas</summary>
                  {renderDistanceTable(clusters, matrix)}
                </details>
                {renderDistanceTable(pending.clusters, pending.matrix, pending.clusters.length - 1)}
              </>
            )}
            {feedback && <p className="feedback">{feedback}</p>}
            {!heightValidated ? (
              <button className="secondary stage-button" onClick={validateHeightAndBranches}>Validar altura e ramos</button>
            ) : (
              <button className="secondary stage-button" onClick={validateUpdatedMatrix}>Validar matriz atualizada</button>
            )}
          </>
        ) : (
          <>
            <p className="matrix-note">Escolha o par com a menor distância na matriz atual. Em caso de empate, qualquer par empatado é válido.</p>
            {renderDistanceTable(clusters, matrix)}
            <div className="upgma-pairs" role="group" aria-label="Pares de clados para unir">
              {pairs.map(({ left, right, distance }) => {
                const selected = selectedPair?.left === left && selectedPair.right === right;
                return (
                  <button
                    key={`${left}-${right}`}
                    className={selected ? "upgma-pair selected" : "upgma-pair"}
                    aria-pressed={selected}
                    onClick={() => {
                      setSelectedPair({ left, right });
                      setFeedback("");
                    }}
                  >
                    <span>{clusterLabel(clusters[left])} + {clusterLabel(clusters[right])}</span>
                    <b>{formatDistance(distance)}</b>
                  </button>
                );
              })}
            </div>
            {feedback && <p className="feedback">{feedback}</p>}
            <button className="secondary stage-button" disabled={!selectedPair} onClick={confirmMerge}>Confirmar união</button>
          </>
        )}
        {!tree && (
          <section className="extra-hints" aria-label="Dicas extras de UPGMA">
            <div className="extra-hints-heading">
              <p className="panel-kicker">DICAS EXTRAS DE CÁLCULO</p>
              <button
                className="hint-button"
                onClick={requestExtraHint}
                disabled={extraHintIndex >= extraHints.length}
              >
                {extraHintIndex >= extraHints.length
                  ? "Sem mais dicas neste passo"
                  : `Pedir dica extra (${extraHintIndex + 1}/${extraHints.length})`}
              </button>
            </div>
            {extraHintIndex > 0 && (
              <p className="hint-note" aria-live="polite">
                Dica {extraHintIndex}: {extraHints[extraHintIndex - 1]}
              </p>
            )}
          </section>
        )}
        {mergeHistory.length > 0 && (
          <ol className="merge-history" aria-label="Uniões realizadas">
            {mergeHistory.map((merge, index) => (
              <li key={`${merge.left}-${merge.right}-${index}`}>
                <span>União {index + 1}</span> {merge.left} + {merge.right} · distância {formatDistance(merge.distance)} · altura {formatDistance(merge.height)} · ramos {formatDistance(merge.leftBranch)} e {formatDistance(merge.rightBranch)}
              </li>
            ))}
          </ol>
        )}
      </section>
      <aside className="panel clues-panel">
        <p className="panel-kicker">PISTAS</p>
        {item.clues.map((clue, index) => (
          <div className="clue" key={clue}>
            <b>{String(index + 1).padStart(2, "0")}</b>
            <p>{index === 2 && !tree ? "Conclua a árvore para revelar." : clue}</p>
          </div>
        ))}
      </aside>
      {tree && <button className="primary stage-next" onClick={onContinue}>Dar o veredito <ArrowIcon /></button>}
    </div>
  );
}

function VerdictView({ item, onFinish }: { item: PhaseCase; onFinish: () => void }) {
  const [selected, setSelected] = useState("");
  const [answered, setAnswered] = useState(false);
  const options = item.sequences.filter((sequence) => sequence.name !== item.sampleName).map((sequence) => sequence.name);

  return (
    <div className="stage-grid verdict-stage">
      <section className="panel verdict-panel">
        <p className="panel-kicker">VEREDITO PERICIAL</p>
        <h3>Qual organismo é a origem provável, considerando o DNA e as pistas?</h3>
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
        {answered && selected === item.answer ? (
          <div className="verdict-result success">
            <b>Veredito correto</b>
            <p>{item.veredito}</p>
            <button className="primary" onClick={onFinish}>Concluir fase <ArrowIcon /></button>
          </div>
        ) : answered ? (
          <div className="verdict-result">
            <b>Veredito incorreto</b>
            <p>Revise as pistas acumuladas e tente novamente. A fase só será concluída com o veredito correto.</p>
            <button
              className="secondary"
              onClick={() => {
                setSelected("");
                setAnswered(false);
              }}
            >
              Tentar novamente
            </button>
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
  onFinish: () => void;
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
        <div hidden={stage !== 1}><FastaView item={item} onContinue={() => setStage(2)} /></div>
        <div hidden={stage !== 2}><MatrixView key={item.id} item={item} onContinue={() => setStage(3)} /></div>
        <div hidden={stage !== 3}><TreeView key={item.id} item={item} onContinue={() => setStage(4)} /></div>
        <div hidden={stage !== 4}><VerdictView item={item} onFinish={onFinish} /></div>
      </section>
    </main>
  );
}
