import { useState } from "react";
import { cases } from "./data/cases";
import type { Progress } from "./types";
import { HowToPlay } from "./components/HowToPlay";
import { Home } from "./screens/Home";
import { PhaseMap } from "./screens/PhaseMap";
import { Investigation } from "./screens/Investigation";
import { Finish } from "./screens/Finish";

type Screen = "home" | "map" | "case";

const emptyProgress: Progress = { completed: [], stars: {} };

function loadProgress(): Progress {
  try {
    return JSON.parse(localStorage.getItem("filomist-progress") || "null") || emptyProgress;
  } catch {
    return emptyProgress;
  }
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [howOpen, setHowOpen] = useState(false);
  const [progress, setProgress] = useState<Progress>(loadProgress);
  const [activeId, setActiveId] = useState(1);
  const [finished, setFinished] = useState(false);
  const item = cases.find((phase) => phase.id === activeId) ?? cases[0];

  const saveProgress = (phaseId: number, correct: boolean) => {
    const next: Progress = {
      completed: progress.completed.includes(phaseId) ? progress.completed : [...progress.completed, phaseId],
      stars: { ...progress.stars, [phaseId]: correct ? 3 : 2 },
    };
    setProgress(next);
    localStorage.setItem("filomist-progress", JSON.stringify(next));
  };

  const openCase = (id: number) => {
    setActiveId(id);
    setFinished(false);
    setScreen("case");
  };

  if (screen === "home") {
    return (
      <>
        <Home onPlay={() => setScreen("map")} onHow={() => setHowOpen(true)} />
        {howOpen && <HowToPlay onClose={() => setHowOpen(false)} />}
      </>
    );
  }

  if (screen === "map") {
    return <PhaseMap progress={progress} onOpen={openCase} onHome={() => setScreen("home")} />;
  }

  if (finished) {
    return <Finish item={item} progress={progress} onMap={() => setScreen("map")} />;
  }

  return (
    <>
      <Investigation
        item={item}
        progressStars={progress.stars[item.id] || 3}
        onBack={() => setScreen("map")}
        onHow={() => setHowOpen(true)}
        onFinish={(correct) => {
          saveProgress(item.id, correct);
          setFinished(true);
        }}
      />
      {howOpen && <HowToPlay onClose={() => setHowOpen(false)} />}
    </>
  );
}
