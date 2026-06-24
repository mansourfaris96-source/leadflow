"use client";

import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, Loader2 } from "lucide-react";

export type Step = {
  id: string;
  message: string;
  done: boolean;
};

interface Props {
  steps: Step[];
  visible: boolean;
}

export default function StatusFeed({ steps, visible }: Props) {
  if (!visible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="w-full max-w-xl mx-auto rounded-2xl overflow-hidden"
      style={{
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.07)",
      }}
    >
      <div className="px-5 py-4">
        <p className="text-xs font-semibold uppercase tracking-widest mb-4"
          style={{ color: "#7c6dff" }}>
          Agent Running
        </p>
        <div className="flex flex-col gap-3">
          <AnimatePresence initial={false}>
            {steps.map((step) => (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-3"
              >
                {step.done ? (
                  <CheckCircle size={16} className="shrink-0" style={{ color: "#22c55e" }} />
                ) : (
                  <Loader2 size={16} className="shrink-0 animate-spin" style={{ color: "#7c6dff" }} />
                )}
                <span
                  className="text-sm"
                  style={{ color: step.done ? "#94a3b8" : "#e2e8f0" }}
                >
                  {step.message}
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
