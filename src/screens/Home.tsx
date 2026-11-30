import { ArrowIcon, LeafIcon } from "../components/Icons";

type HomeProps = {
  onPlay: () => void;
  onHow: () => void;
};

export function Home({ onPlay, onHow }: HomeProps) {
  return (
    <main className="home screen">
      <div className="home-content">
        <p className="eyebrow">UM MISTÉRIO ESCRITO NO DNA</p>
        <h1 className="wordmark">FILOMIST</h1>
        <p className="tagline">
          Toda folha guarda um segredo.
          <br />
          Toda sequência conta uma história.
        </p>
        <button className="primary" onClick={onPlay}>
          JOGAR <ArrowIcon />
        </button>
        <button className="secondary" onClick={onHow}>
          <LeafIcon /> Como jogar
        </button>
      </div>
    </main>
  );
}
