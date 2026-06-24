"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Copy, Check, ExternalLink, MessageCircle, Star, Globe, Phone, Mail, TrendingUp } from "lucide-react";
import { useState } from "react";
import ScoreBadge from "./ScoreBadge";
import FollowUpBadge from "./FollowUpBadge";
import type { Lead } from "./LeadTable";

const TIMELINE = [
  { status: "new",         day: "Day 0",  label: "Lead found"           },
  { status: "contacted",   day: "Day 0",  label: "Opener sent"          },
  { status: "follow_up_1", day: "Day 3",  label: "Follow-up 1 (auto)"   },
  { status: "follow_up_2", day: "Day 7",  label: "Follow-up 2 (auto)"   },
  { status: "cold",        day: "Day 14", label: "Marked cold (auto)"   },
];

const STATUS_ORDER = ["new", "contacted", "follow_up_1", "follow_up_2", "cold", "won"];

function SequenceTimeline({ currentStatus }: { currentStatus: string }) {
  const currentIdx = STATUS_ORDER.indexOf(currentStatus);
  return (
    <div className="flex flex-col gap-2">
      {TIMELINE.map((step, i) => {
        const stepIdx = STATUS_ORDER.indexOf(step.status);
        const done = stepIdx < currentIdx || currentStatus === "won";
        const active = step.status === currentStatus;
        return (
          <div key={step.status} className="flex items-center gap-3">
            <div className="flex flex-col items-center" style={{ width: 20 }}>
              <div
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{
                  background: done ? "#22c55e" : active ? "#7c6dff" : "rgba(255,255,255,0.1)",
                  boxShadow: active ? "0 0 8px rgba(124,109,255,0.6)" : "none",
                }}
              />
              {i < TIMELINE.length - 1 && (
                <div className="w-px flex-1 mt-1" style={{ height: 12, background: done ? "#22c55e44" : "rgba(255,255,255,0.06)" }} />
              )}
            </div>
            <div className="flex items-center gap-2 pb-2">
              <span className="text-xs" style={{ color: done ? "#22c55e" : active ? "#c4b5fd" : "#334155", fontWeight: active ? 600 : 400 }}>
                {step.label}
              </span>
              <span className="text-xs" style={{ color: "#334155" }}>{step.day}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

interface Props {
  lead: Lead | null;
  onClose: () => void;
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={copy}
      className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-all"
      style={{
        background: copied ? "rgba(34,197,94,0.15)" : "rgba(255,255,255,0.06)",
        border: `1px solid ${copied ? "rgba(34,197,94,0.3)" : "rgba(255,255,255,0.08)"}`,
        color: copied ? "#22c55e" : "#94a3b8",
      }}
    >
      {copied ? <Check size={11} /> : <Copy size={11} />}
      {copied ? "Copied!" : label}
    </button>
  );
}

export default function LeadDrawer({ lead, onClose }: Props) {
  return (
    <AnimatePresence>
      {lead && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40"
            style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            className="fixed right-0 top-0 h-full z-50 flex flex-col overflow-hidden"
            style={{
              width: "min(480px, 100vw)",
              background: "#111118",
              borderLeft: "1px solid rgba(255,255,255,0.07)",
            }}
          >
            {/* Header */}
            <div className="flex items-start justify-between p-6 shrink-0"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              <div className="flex-1 min-w-0 pr-4">
                <h2 className="font-bold text-white text-lg leading-tight truncate">{lead.name}</h2>
                <div className="mt-2">
                  <ScoreBadge score={lead.score} grade={lead.grade} />
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-lg shrink-0 transition-all"
                style={{ background: "rgba(255,255,255,0.05)", color: "#64748b" }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.1)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.05)")}
              >
                <X size={16} />
              </button>
            </div>

            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">

              {/* Status + follow-up timeline */}
              <section>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#475569" }}>
                    Outreach Status
                  </h3>
                  <FollowUpBadge status={lead.status ?? "new"} />
                </div>
                <SequenceTimeline currentStatus={lead.status ?? "new"} />
              </section>

              {/* Score breakdown */}
              {lead.score_reasons?.length > 0 && (
                <section>
                  <h3 className="text-xs font-semibold uppercase tracking-wider mb-3 flex items-center gap-2"
                    style={{ color: "#7c6dff" }}>
                    <TrendingUp size={12} />
                    Score Breakdown
                  </h3>
                  <div className="flex flex-col gap-1.5">
                    {lead.score_reasons.map((r, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm" style={{ color: "#94a3b8" }}>
                        <span style={{ color: "#7c6dff", fontSize: "10px" }}>◆</span>
                        {r}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Contact info */}
              <section>
                <h3 className="text-xs font-semibold uppercase tracking-wider mb-3"
                  style={{ color: "#475569" }}>
                  Contact Info
                </h3>
                <div className="flex flex-col gap-2.5">
                  {lead.email && (
                    <div className="flex items-center gap-3 p-3 rounded-xl"
                      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
                      <Mail size={14} style={{ color: "#7c6dff", flexShrink: 0 }} />
                      <span className="text-sm text-white truncate flex-1">{lead.email}</span>
                      <CopyButton text={lead.email} label="Copy" />
                    </div>
                  )}
                  {lead.phone && (
                    <div className="flex items-center gap-3 p-3 rounded-xl"
                      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
                      <Phone size={14} style={{ color: "#22c55e", flexShrink: 0 }} />
                      <span className="text-sm text-white flex-1">{lead.phone}</span>
                      <CopyButton text={lead.phone} label="Copy" />
                    </div>
                  )}
                  {lead.website && (
                    <div className="flex items-center gap-3 p-3 rounded-xl"
                      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
                      <Globe size={14} style={{ color: "#3b82f6", flexShrink: 0 }} />
                      <a
                        href={lead.website.startsWith("http") ? lead.website : `https://${lead.website}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm truncate flex-1 hover:underline flex items-center gap-1"
                        style={{ color: "#3b82f6" }}
                      >
                        {lead.website.replace(/^https?:\/\//, "").split("/")[0]}
                        <ExternalLink size={10} />
                      </a>
                    </div>
                  )}
                  {lead.rating && (
                    <div className="flex items-center gap-3 p-3 rounded-xl"
                      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
                      <Star size={14} style={{ color: "#fbbf24", flexShrink: 0 }} />
                      <span className="text-sm text-white">
                        {lead.rating}★
                        {lead.reviews ? ` · ${lead.reviews} reviews` : ""}
                      </span>
                    </div>
                  )}
                  {lead.social && (
                    <div className="flex items-center gap-3 p-3 rounded-xl"
                      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
                      <span style={{ color: "#f472b6", flexShrink: 0, fontSize: "14px" }}>📱</span>
                      <span className="text-sm text-white flex-1">{lead.social}</span>
                    </div>
                  )}
                </div>
              </section>

              {/* AI Opener */}
              {lead.dm_opener_en && (
                <section>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs font-semibold uppercase tracking-wider"
                      style={{ color: "#475569" }}>
                      AI-Written Opener
                    </h3>
                    <CopyButton text={lead.dm_opener_en} label="Copy opener" />
                  </div>
                  <div
                    className="rounded-xl p-4 text-sm leading-relaxed whitespace-pre-wrap"
                    style={{
                      background: "rgba(124,109,255,0.06)",
                      border: "1px solid rgba(124,109,255,0.15)",
                      color: "#cbd5e1",
                    }}
                  >
                    {lead.dm_opener_en}
                  </div>
                </section>
              )}
            </div>

            {/* Footer CTA */}
            {lead.wa_link_en && (
              <div className="p-5 shrink-0" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                <a
                  href={lead.wa_link_en}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-xl font-semibold text-sm transition-all"
                  style={{
                    background: "linear-gradient(135deg, #22c55e, #16a34a)",
                    color: "#fff",
                    boxShadow: "0 0 20px rgba(34,197,94,0.3)",
                  }}
                >
                  <MessageCircle size={15} />
                  Open WhatsApp — Opener Pre-Filled
                </a>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
