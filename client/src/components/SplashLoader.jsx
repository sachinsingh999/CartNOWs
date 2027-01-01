import React, { useEffect } from "react";
import { motion } from "framer-motion";
import Logo from "./Logo";

const SplashLoader = ({ onComplete }) => {
  useEffect(() => {
    const finishTimer = setTimeout(() => {
      if (onComplete) {
        onComplete();
      }
    }, 1250);

    return () => clearTimeout(finishTimer);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{
        opacity: 0,
        scale: 1.015,
        transition: { duration: 0.36, ease: [0.22, 1, 0.36, 1] }
      }}
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#0A0B0F] text-white overflow-hidden select-none"
    >
      {/* Very subtle single warm radial tint */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(255, 87, 34, 0.06) 0%, rgba(10, 11, 15, 0) 48%)"
        }}
      />

      {/* Centered Logo Reveal (pure transform + opacity for locked 60fps) */}
      <div className="relative z-10 flex flex-col items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center justify-center"
        >
          <Logo forceWhite={true} className="h-12 sm:h-14 md:h-16 w-auto" />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 0.65, y: 0 }}
          transition={{ delay: 0.18, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mt-3 text-[11px] font-medium uppercase tracking-[0.26em] text-slate-300"
        >
          Shop Smarter Every Day
        </motion.p>

        {/* Minimal hairline progress bar */}
        <div className="mt-7 w-28 h-[2px] rounded-full bg-white/10 overflow-hidden">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
            className="h-full w-full origin-left bg-[#FF5722]"
          />
        </div>
      </div>
    </motion.div>
  );
};

export default SplashLoader;
