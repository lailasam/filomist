import type { PhaseCase } from "../data/cases";
import type { Progress } from "../types";
import { Logo } from "../components/Logo";
import { Stars } from "../components/Stars";
import { ArrowIcon } from "../components/Icons";

type FinishProps = {
  item: PhaseCase;
  progress: Progress;
  onMap: () => void;
};

export function Finish({ item, progress, onMap }: FinishProps) {
  const stars = progress.stars[item.id] || 3;
  return (
    <main className="finish screen">
      <header className="topbar"><Logo /></header>
      <section className="finish-card">
        <div className="trophy">★</div>
        <p className="eyebrow">CASO {String(item.id).padStart(2, "0")} · MISTÉRIO DESVENDADO</p>
        <h2>Mais uma raiz revelada.</h2>
        <Stars count={stars} />
        <p className="contaminant">Origem indicada pelas pistas: <strong>{item.answer}</strong></p>
        <p className="finish-copy">{item.veredito}</p>
        <button className="primary" onClick={onMap}>Voltar ao mapa <ArrowIcon /></button>
      </section>
    </main>
  );
}
