import { cases } from "../data/cases";
import { Logo } from "../components/Logo";
import type { Progress } from "../types";

type PhaseMapProps = {
  progress: Progress;
  onOpen: (id: number) => void;
  onHome: () => void;
};

export function PhaseMap({ progress, onOpen, onHome }: PhaseMapProps) {
  const unlocked = (id: number) =>
    id === 1 ||
    (progress.completed.includes(1) && (id === 2 || id === 3)) ||
    (progress.completed.includes(2) && progress.completed.includes(3) && id === 4);

  return (
    <main className="map screen">
      <header className="topbar">
        <Logo />
        <button className="icon-button" aria-label="Ajuda">?</button>
      </header>
      <section className="map-content">
        <p className="eyebrow">MAPA DE INVESTIGAÇÕES</p>
        <h2>Cada descoberta, um novo ramo.</h2>
        <p className="subtitle">Escolha seu próximo mistério.</p>
        <div className="tree">
          <svg className="branches" viewBox="0 0 700 420" preserveAspectRatio="none" aria-hidden="true">
            <path d="M350 395 C350 345 350 315 350 255" />
            <path d="M350 255 C300 210 250 190 220 145" />
            <path d="M350 255 C400 210 450 190 480 145" />
            <path d="M220 145 C220 100 220 80 220 50" />
            <path d="M480 145 C480 100 480 80 480 50" />
          </svg>
          {cases.map((item) => {
            const open = unlocked(item.id);
            const completed = progress.completed.includes(item.id);
            return (
              <button
                key={item.id}
                className={`phase-node phase-${item.id} ${open ? "" : "locked"} ${completed ? "completed" : ""}`}
                onClick={() => open && onOpen(item.id)}
                disabled={!open}
              >
                <span className="phase-box">{completed ? "✓" : open ? item.id : "◆"}</span>
                <strong>{item.title}</strong>
                <small>{open ? "UPGMA" : "BLOQUEADO"}</small>
              </button>
            );
          })}
        </div>
        <button className="back-button" onClick={onHome}>← Tela inicial</button>
      </section>
    </main>
  );
}
