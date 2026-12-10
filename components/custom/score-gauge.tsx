import type { CSSProperties } from "react";

const formatScore = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

export function ScoreGauge({ score }: { score: number }) {
  const value = Math.min(100, Math.max(0, score));

  return (
    <div
      className="score-gauge"
      style={{ "--score": `${value}%` } as CSSProperties}
      role="img"
      aria-label={`${formatScore.format(value)} de 100`}
    >
      <div className="score-gauge-center" aria-hidden="true">
        <strong>{formatScore.format(value)}</strong>
        <span>de 100</span>
      </div>
    </div>
  );
}
