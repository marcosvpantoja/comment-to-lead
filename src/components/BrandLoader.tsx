"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

/** Idêntico ao BrandLoader original do "Central de Funis" (your-tech-solution) —
 * cores e animação fixas, propositalmente fora do tema do ManyChat da 29. */
export default function BrandLoader({ onDone }: { onDone: () => void }) {
  const [counter, setCounter] = useState(0);
  const rafRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const duration = 2500;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      setCounter(Math.round(progress * 29));
      if (progress < 1) rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    if (counter === 29) {
      const t = setTimeout(onDone, 500);
      return () => clearTimeout(t);
    }
  }, [counter, onDone]);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden"
        style={{ backgroundColor: "#FF3C00" }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
      >
        <div className="relative">
          <div className="text-7xl md:text-8xl lg:text-9xl font-bold font-sans text-white tabular-nums relative z-10">
            {counter.toString().padStart(2, "0")}
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-white/20">
          <motion.div
            className="h-full origin-left bg-white"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: counter / 29 }}
            transition={{ duration: 0.1, ease: "linear" }}
          />
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
