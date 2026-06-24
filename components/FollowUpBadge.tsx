"use client";

export type LeadStatus =
  | "new"
  | "contacted"
  | "follow_up_1"
  | "follow_up_2"
  | "cold"
  | "won"
  | "lost";

const STATUS_CONFIG: Record<LeadStatus, { label: string; emoji: string; bg: string; color: string; border: string }> = {
  new:         { label: "New",        emoji: "🆕", bg: "rgba(59,130,246,0.1)",  color: "#3b82f6", border: "rgba(59,130,246,0.25)"  },
  contacted:   { label: "Contacted",  emoji: "📤", bg: "rgba(34,197,94,0.1)",   color: "#22c55e", border: "rgba(34,197,94,0.25)"   },
  follow_up_1: { label: "FU Day 3",   emoji: "⏰", bg: "rgba(234,179,8,0.1)",   color: "#eab308", border: "rgba(234,179,8,0.25)"   },
  follow_up_2: { label: "FU Day 7",   emoji: "🔔", bg: "rgba(249,115,22,0.1)",  color: "#f97316", border: "rgba(249,115,22,0.25)"  },
  cold:        { label: "Cold",       emoji: "❄️", bg: "rgba(100,116,139,0.1)", color: "#64748b", border: "rgba(100,116,139,0.2)"  },
  won:         { label: "Won 🎉",     emoji: "🏆", bg: "rgba(34,197,94,0.15)",  color: "#4ade80", border: "rgba(34,197,94,0.35)"   },
  lost:        { label: "Lost",       emoji: "✖",  bg: "rgba(239,68,68,0.08)",  color: "#ef4444", border: "rgba(239,68,68,0.2)"    },
};

interface Props {
  status: LeadStatus | string;
  size?: "sm" | "md";
}

export default function FollowUpBadge({ status, size = "sm" }: Props) {
  const cfg = STATUS_CONFIG[status as LeadStatus] ?? STATUS_CONFIG.new;
  const isSmall = size === "sm";

  return (
    <span
      className="inline-flex items-center gap-1 rounded-full font-medium whitespace-nowrap"
      style={{
        background: cfg.bg,
        border: `1px solid ${cfg.border}`,
        color: cfg.color,
        padding: isSmall ? "2px 8px" : "4px 12px",
        fontSize: isSmall ? "11px" : "12px",
      }}
    >
      <span style={{ fontSize: isSmall ? "10px" : "12px" }}>{cfg.emoji}</span>
      {cfg.label}
    </span>
  );
}
