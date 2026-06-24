"use client";

interface Props {
  score: number;
  grade: string;
  size?: "sm" | "md";
}

export default function ScoreBadge({ score, grade, size = "md" }: Props) {
  const color =
    score >= 8 ? "#ff6b35" :
    score >= 6 ? "#22c55e" :
    score >= 4 ? "#3b82f6" :
    "#94a3b8";

  const ring =
    score >= 8 ? "rgba(255,107,53,0.25)" :
    score >= 6 ? "rgba(34,197,94,0.25)" :
    score >= 4 ? "rgba(59,130,246,0.25)" :
    "rgba(148,163,184,0.15)";

  const isSmall = size === "sm";

  return (
    <div
      className="inline-flex items-center gap-1.5 rounded-full font-semibold"
      style={{
        background: ring,
        border: `1px solid ${color}55`,
        color,
        padding: isSmall ? "2px 8px" : "4px 12px",
        fontSize: isSmall ? "11px" : "13px",
      }}
    >
      <span style={{ fontSize: isSmall ? "13px" : "16px" }}>
        {score >= 8 ? "🔥" : score >= 6 ? "✅" : score >= 4 ? "🌡️" : "❄️"}
      </span>
      <span>{score.toFixed(1)}</span>
      <span style={{ opacity: 0.7, fontSize: isSmall ? "10px" : "11px" }}>
        {grade.replace(/[🔥✅🌡️❄️] /, "")}
      </span>
    </div>
  );
}
