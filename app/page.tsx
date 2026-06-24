"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, Bot } from "lucide-react";
import SearchForm from "@/components/SearchForm";
import StatusFeed, { Step } from "@/components/StatusFeed";
import LeadTable, { Lead } from "@/components/LeadTable";
import LeadDrawer from "@/components/LeadDrawer";

const AGENT_URL = process.env.NEXT_PUBLIC_AGENT_URL || "http://localhost:8000";

// Pipeline steps shown during agent run
const PIPELINE_STEPS = [
  { id: "scraping",  message: "Scraping Google Maps…"              },
  { id: "enriching", message: "Enriching contact data from websites…" },
  { id: "writing",   message: "Writing AI-personalized openers…"    },
  { id: "scoring",   message: "Scoring and ranking all leads…"       },
  { id: "n8n",       message: "Delivering results via n8n workflow…" },
];

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [steps, setSteps] = useState<Step[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selected, setSelected] = useState<Lead | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const markStep = (id: string, done: boolean, message?: string) => {
    setSteps((prev) => {
      const exists = prev.find((s) => s.id === id);
      if (exists) return prev.map((s) => s.id === id ? { ...s, done, message: message ?? s.message } : s);
      return [...prev, { id, message: message ?? id, done }];
    });
  };

  const handleSearch = async (businessType: string, city: string, email: string) => {
    setLoading(true);
    setLeads([]);
    setSteps([]);
    setError(null);
    abortRef.current?.abort();
    abortRef.current = new AbortController();

    // Show first step immediately
    markStep("scraping", false, `Searching Google Maps for ${businessType} in ${city}…`);

    try {
      const res = await fetch(`${AGENT_URL}/run-agent/stream`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ business_type: businessType, city, limit: 15, user_email: email || null }),
        signal: abortRef.current.signal,
      });

      if (!res.ok) throw new Error(`Agent returned ${res.status}`);

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const parts = buffer.split("\n\n");
        buffer = parts.pop() ?? "";

        for (const part of parts) {
          const eventLine = part.match(/^event: (.+)$/m)?.[1];
          const dataLine = part.match(/^data: (.+)$/m)?.[1];
          if (!eventLine || !dataLine) continue;

          const payload = JSON.parse(dataLine);

          if (eventLine === "status") {
            const prev = PIPELINE_STEPS.find((s) => s.id === payload.step);
            // mark previous step done
            setSteps((s) => s.map((x) => x.done ? x : { ...x, done: true }));
            markStep(payload.step, false, payload.message ?? prev?.message ?? payload.step);
          }

          if (eventLine === "done") {
            setSteps((s) => s.map((x) => ({ ...x, done: true })));
            markStep("n8n", true, "Results delivered via n8n (Sheets + Slack + email)");
            setLeads(payload.leads ?? []);
          }

          if (eventLine === "error") {
            throw new Error(payload.message);
          }
        }
      }
    } catch (err: unknown) {
      if ((err as Error).name === "AbortError") return;
      // Fallback: use mock data so the UI still demonstrates itself
      console.error("Agent error:", err);
      setError("Agent offline — showing demo data.");
      setLeads(DEMO_LEADS);
      setSteps(PIPELINE_STEPS.map((s) => ({ ...s, done: true })));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col" style={{ background: "var(--background)" }}>
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 shrink-0"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg" style={{ background: "rgba(124,109,255,0.15)" }}>
            <Bot size={16} style={{ color: "#7c6dff" }} />
          </div>
          <span className="font-bold text-white text-sm tracking-tight">LeadFlow</span>
          <span className="text-xs px-2 py-0.5 rounded-full ml-1"
            style={{ background: "rgba(124,109,255,0.1)", color: "#7c6dff", border: "1px solid rgba(124,109,255,0.2)" }}>
            AI Agent
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-xs" style={{ color: "#475569" }}>
          <Zap size={11} style={{ color: "#7c6dff" }} />
          Powered by Claude + n8n
        </div>
      </nav>

      {/* Hero */}
      <div className="flex flex-col items-center px-6 pt-16 pb-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center gap-4 max-w-2xl"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs"
            style={{ background: "rgba(124,109,255,0.08)", border: "1px solid rgba(124,109,255,0.18)", color: "#a78bfa" }}>
            <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
            Agent ready · Apify + Scrapling + Claude API + n8n
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold text-white leading-tight tracking-tight">
            Find qualified leads
            <br />
            <span style={{ color: "#7c6dff" }}>in 60 seconds.</span>
          </h1>

          <p className="text-base max-w-md" style={{ color: "#64748b" }}>
            Enter a business type and city. The AI agent scrapes, enriches, scores,
            and writes personalized outreach — then delivers everything to your inbox and Sheets.
          </p>
        </motion.div>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center gap-8 px-6 pb-16 w-full max-w-5xl mx-auto">
        <SearchForm onSubmit={handleSearch} loading={loading} />

        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-sm text-center px-4 py-2 rounded-lg"
              style={{ background: "rgba(255,107,53,0.1)", color: "#ff6b35", border: "1px solid rgba(255,107,53,0.2)" }}
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>

        <StatusFeed steps={steps} visible={loading || (steps.length > 0 && leads.length === 0)} />

        <AnimatePresence>
          {leads.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="w-full"
            >
              <LeadTable leads={leads} onSelect={setSelected} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <LeadDrawer lead={selected} onClose={() => setSelected(null)} />
    </main>
  );
}

// ---- Demo leads (shown when agent is offline) --------------------------------
const DEMO_LEADS: Lead[] = [
  {
    name: "Café Rider", website: "caferider.ae", email: "info@caferider.ae",
    phone: "+971501234567", rating: "4.9", reviews: "312", social: "IG @caferider",
    dm_opener_en: "Hi Café Rider team 👋\nI'm Faris — I design & refresh websites for cafés in Dubai. Great 4.9★ rating with 312 reviews — impressive! I noticed you already have a site, and I can make it faster, more modern and mobile-first.\nHappy to send a quick before/after mockup, no commitment — interested?\nMy work: farismansour.netlify.app",
    wa_link_en: "https://wa.me/971501234567", score: 9.2, grade: "🔥 Hot",
    score_reasons: ["Excellent rating (4.9★)", "High review count (312)", "Email found", "Phone found", "Active on social (IG @caferider)"],
    status: "follow_up_1",
  },
  {
    name: "Black Cup Coffee", website: "", email: "hello@blackcup.ae",
    phone: "+971507654321", rating: "4.7", reviews: "89", social: "IG @blackcup",
    dm_opener_en: "Hi Black Cup Coffee team 👋\nI'm Faris — I build modern websites for cafés in Dubai. Your Instagram looks great 🔥 and your 4.7★ rating is excellent — but lots of customers search Google with no website to land on.\nI'd build you a clean site that backs up your Instagram presence and gets you into search results. Free quick mockup, no commitment — want one?\nMy work: farismansour.netlify.app",
    wa_link_en: "https://wa.me/971507654321", score: 8.8, grade: "🔥 Hot",
    score_reasons: ["Excellent rating (4.7★)", "Social only — strong website upsell angle", "Email found", "Phone found"],
    status: "contacted",
  },
  {
    name: "The Daily Grind", website: "thedailygrind.co", email: "",
    phone: "+971509876543", rating: "4.5", reviews: "44", social: "",
    dm_opener_en: "Hi The Daily Grind team 👋\nI'm Faris — I design & refresh websites for cafés in Dubai. Great 4.5★ rating — I noticed you already have a site, and I can make it faster, more modern and fully mobile-first.\nHappy to send a quick before/after mockup, no commitment — interested?\nMy work: farismansour.netlify.app",
    wa_link_en: "https://wa.me/971509876543", score: 6.7, grade: "✅ Warm",
    score_reasons: ["Excellent rating (4.5★)", "Decent review count (44)", "Phone found", "Has website — redesign opportunity"],
    status: "won",
  },
  {
    name: "Sip & Co.", website: "", email: "",
    phone: "+971501112233", rating: "4.2", reviews: "18", social: "FB /sipandco",
    dm_opener_en: "Hi Sip & Co. team 👋\nI'm Faris — I build modern websites for cafés in Dubai. Your Facebook page looks great 🔥 and your 4.2★ rating is solid — but lots of customers search Google with no website to land on.\nI'd love to build you a clean site that complements your Facebook presence.\nMy work: farismansour.netlify.app",
    wa_link_en: "https://wa.me/971501112233", score: 5.9, grade: "✅ Warm",
    score_reasons: ["Good rating (4.2★)", "Phone found", "Social only — website upsell angle", "Active on social (FB /sipandco)"],
  },
  {
    name: "Nomad Espresso", website: "", email: "",
    phone: "", rating: "3.8", reviews: "7", social: "",
    dm_opener_en: "Hi Nomad Espresso team 👋\nI'm Faris — I design modern websites for cafés in Dubai. Your 3.8★ on Google says the coffee delivers — but I couldn't find a website or social page for you.\nA simple site helps customers find you faster, see your menu, and gives a premium impression. I'd happily make you a free quick mockup — want me to send it?\nMy work: farismansour.netlify.app",
    wa_link_en: "", score: 3.2, grade: "🌡️ Cool",
    score_reasons: ["Average rating (3.8★)", "No web presence — high upsell potential"],
  },
];
