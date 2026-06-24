"use client";

import { motion } from "framer-motion";
import { Search, Zap } from "lucide-react";
import { useState } from "react";

interface Props {
  onSubmit: (businessType: string, city: string, email: string) => void;
  loading: boolean;
}

const SUGGESTIONS = [
  ["Coffee Shops", "Dubai"],
  ["Restaurants", "London"],
  ["Gyms", "Amman"],
  ["Dentists", "Cairo"],
  ["Hotels", "Istanbul"],
];

export default function SearchForm({ onSubmit, loading }: Props) {
  const [businessType, setBusinessType] = useState("");
  const [city, setCity] = useState("");
  const [email, setEmail] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessType.trim() || !city.trim()) return;
    onSubmit(businessType.trim(), city.trim(), email.trim());
  };

  const fillSuggestion = (type: string, c: string) => {
    setBusinessType(type);
    setCity(c);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Business Type */}
          <div className="flex-1 relative">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: "#7c6dff" }}
            />
            <input
              type="text"
              placeholder="Business type (e.g. Coffee Shops)"
              value={businessType}
              onChange={(e) => setBusinessType(e.target.value)}
              className="w-full pl-9 pr-4 py-3 rounded-xl text-sm outline-none transition-all"
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.08)",
                color: "#e2e8f0",
              }}
              onFocus={(e) => (e.target.style.borderColor = "rgba(124,109,255,0.5)")}
              onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.08)")}
            />
          </div>

          {/* City */}
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="City (e.g. Dubai)"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.08)",
                color: "#e2e8f0",
              }}
              onFocus={(e) => (e.target.style.borderColor = "rgba(124,109,255,0.5)")}
              onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.08)")}
            />
          </div>
        </div>

        {/* Email (optional — for n8n delivery) */}
        <input
          type="email"
          placeholder="Your email — get results delivered automatically (optional)"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.06)",
            color: "#e2e8f0",
          }}
          onFocus={(e) => (e.target.style.borderColor = "rgba(124,109,255,0.4)")}
          onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.06)")}
        />

        {/* Submit */}
        <motion.button
          type="submit"
          disabled={loading || !businessType.trim() || !city.trim()}
          whileTap={{ scale: 0.98 }}
          className="w-full py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          style={{
            background: loading
              ? "rgba(124,109,255,0.3)"
              : "linear-gradient(135deg, #7c6dff, #a78bfa)",
            color: "#fff",
            boxShadow: loading ? "none" : "0 0 24px rgba(124,109,255,0.35)",
          }}
        >
          <Zap size={15} className={loading ? "animate-pulse" : ""} />
          {loading ? "Agent Running…" : "Find Leads"}
        </motion.button>
      </form>

      {/* Quick-fill suggestions */}
      <div className="flex flex-wrap gap-2 mt-4 justify-center">
        {SUGGESTIONS.map(([t, c]) => (
          <button
            key={`${t}-${c}`}
            onClick={() => fillSuggestion(t, c)}
            className="text-xs px-3 py-1.5 rounded-full transition-all"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.07)",
              color: "#94a3b8",
            }}
            onMouseEnter={(e) => {
              (e.target as HTMLElement).style.background = "rgba(124,109,255,0.12)";
              (e.target as HTMLElement).style.color = "#c4b5fd";
            }}
            onMouseLeave={(e) => {
              (e.target as HTMLElement).style.background = "rgba(255,255,255,0.04)";
              (e.target as HTMLElement).style.color = "#94a3b8";
            }}
          >
            {t} · {c}
          </button>
        ))}
      </div>
    </div>
  );
}
