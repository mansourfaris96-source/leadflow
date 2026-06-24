"use client";

import { motion } from "framer-motion";
import { ExternalLink, MessageCircle, Download, ChevronRight } from "lucide-react";
import ScoreBadge from "./ScoreBadge";
import FollowUpBadge, { LeadStatus } from "./FollowUpBadge";

export interface Lead {
  name: string;
  website: string;
  email: string;
  phone: string;
  rating: string;
  reviews: string;
  social: string;
  dm_opener_en: string;
  status?: LeadStatus;
  wa_link_en: string;
  score: number;
  grade: string;
  score_reasons: string[];
}

interface Props {
  leads: Lead[];
  onSelect: (lead: Lead) => void;
}

function exportCSV(leads: Lead[]) {
  const headers = ["Name", "Website", "Email", "Phone", "Rating", "Reviews", "Social", "Score", "Grade", "AI Opener"];
  const rows = leads.map((l) => [
    l.name, l.website, l.email, l.phone, l.rating, l.reviews, l.social,
    l.score, l.grade.replace(/[🔥✅🌡️❄️] /, ""), `"${(l.dm_opener_en || "").replace(/"/g, '""')}"`,
  ]);
  const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "leadflow-leads.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export default function LeadTable({ leads, onSelect }: Props) {
  if (!leads.length) return null;

  const hot = leads.filter((l) => l.score >= 8).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full"
    >
      {/* Header bar */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <h2 className="font-semibold text-white">{leads.length} Leads Found</h2>
          {hot > 0 && (
            <span className="text-xs px-2 py-0.5 rounded-full"
              style={{ background: "rgba(255,107,53,0.15)", color: "#ff6b35", border: "1px solid rgba(255,107,53,0.3)" }}>
              🔥 {hot} hot
            </span>
          )}
        </div>
        <button
          onClick={() => exportCSV(leads)}
          className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-all"
          style={{
            background: "rgba(124,109,255,0.1)",
            border: "1px solid rgba(124,109,255,0.25)",
            color: "#a78bfa",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(124,109,255,0.2)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(124,109,255,0.1)")}
        >
          <Download size={12} />
          Export CSV
        </button>
      </div>

      {/* Table */}
      <div className="rounded-2xl overflow-hidden" style={{ border: "1px solid rgba(255,255,255,0.07)" }}>
        {/* Desktop header */}
        <div className="hidden md:grid grid-cols-[2fr_1.5fr_1.5fr_1fr_1fr_1fr_auto] px-5 py-3 text-xs font-semibold uppercase tracking-wider"
          style={{ background: "rgba(255,255,255,0.03)", color: "#64748b", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
          <span>Business</span>
          <span>Contact</span>
          <span>Web / Social</span>
          <span>Rating</span>
          <span>Score</span>
          <span>Status</span>
          <span></span>
        </div>

        <div className="divide-y divide-white/5">
          {leads.map((lead, i) => (
            <motion.div
              key={`${lead.name}-${i}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              onClick={() => onSelect(lead)}
              className="group grid grid-cols-1 md:grid-cols-[2fr_1.5fr_1.5fr_1fr_1fr_1fr_auto] gap-3 md:gap-0 px-5 py-4 cursor-pointer transition-all"
              style={{ background: i % 2 === 0 ? "rgba(255,255,255,0.01)" : "transparent" }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(124,109,255,0.05)")}
              onMouseLeave={(e) => (e.currentTarget.style.background = i % 2 === 0 ? "rgba(255,255,255,0.01)" : "transparent")}
            >
              {/* Name */}
              <div className="flex flex-col justify-center">
                <span className="font-medium text-white text-sm">{lead.name || "—"}</span>
                {lead.phone && (
                  <span className="text-xs mt-0.5" style={{ color: "#64748b" }}>{lead.phone}</span>
                )}
              </div>

              {/* Contact */}
              <div className="flex flex-col justify-center gap-1">
                {lead.email ? (
                  <a
                    href={`mailto:${lead.email}`}
                    onClick={(e) => e.stopPropagation()}
                    className="text-xs truncate hover:underline"
                    style={{ color: "#7c6dff" }}
                  >
                    {lead.email}
                  </a>
                ) : (
                  <span className="text-xs" style={{ color: "#334155" }}>No email</span>
                )}
              </div>

              {/* Web / Social */}
              <div className="flex flex-col justify-center gap-1">
                {lead.website ? (
                  <a
                    href={lead.website.startsWith("http") ? lead.website : `https://${lead.website}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="text-xs flex items-center gap-1 truncate hover:underline"
                    style={{ color: "#94a3b8" }}
                  >
                    <ExternalLink size={10} />
                    {lead.website.replace(/^https?:\/\//, "").split("/")[0]}
                  </a>
                ) : null}
                {lead.social && (
                  <span className="text-xs" style={{ color: "#64748b" }}>{lead.social}</span>
                )}
                {!lead.website && !lead.social && (
                  <span className="text-xs" style={{ color: "#1e293b" }}>No presence</span>
                )}
              </div>

              {/* Rating */}
              <div className="flex flex-col justify-center">
                {lead.rating ? (
                  <span className="text-sm font-medium" style={{ color: "#fbbf24" }}>
                    {lead.rating}★
                  </span>
                ) : null}
                {lead.reviews ? (
                  <span className="text-xs" style={{ color: "#475569" }}>{lead.reviews} reviews</span>
                ) : null}
              </div>

              {/* Score */}
              <div className="flex items-center">
                <ScoreBadge score={lead.score} grade={lead.grade} size="sm" />
              </div>

              {/* Status */}
              <div className="flex items-center">
                <FollowUpBadge status={lead.status ?? "new"} size="sm" />
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 justify-end">
                {lead.wa_link_en && (
                  <a
                    href={lead.wa_link_en}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="p-1.5 rounded-lg transition-all"
                    title="Open WhatsApp"
                    style={{ background: "rgba(34,197,94,0.1)", color: "#22c55e" }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(34,197,94,0.2)")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(34,197,94,0.1)")}
                  >
                    <MessageCircle size={14} />
                  </a>
                )}
                <ChevronRight
                  size={14}
                  className="transition-transform group-hover:translate-x-0.5"
                  style={{ color: "#334155" }}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
