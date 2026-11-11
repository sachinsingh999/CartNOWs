import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Logo from "./Logo";

const LETTERS = [
  { char: "C", x: -340, y: -130, rotate: -28, isOrange: false },
  { char: "A", x: -230, y: 150, rotate: 20, isOrange: false },
  { char: "R", x: -120, y: -170, rotate: -16, isOrange: false },
  { char: "T", x: -30, y: 140, rotate: 14, isOrange: false },
  { char: "N", x: 70, y: -160, rotate: -22, isOrange: true },
  { char: "O", x: 190, y: 140, rotate: 24, isOrange: true },
  { char: "W", x: 320, y: -120, rotate: -30, isOrange: true },
];

const SplashLoader = ({ onComplete }) => {
  // stage: "converging" -> "merged"
  const [stage, setStage] = useState("converging");

  useEffect(() => {
    // 1. Letters converge inward toward central point loader
    const mergeTimer = setTimeout(() => {
      setStage("merged");
    }, 600);

    // 2. Seamless handoff to app after cinematic reveal
    const finishTimer = setTimeout(() => {
      if (onComplete) {
        onComplete();
      }
    }, 1500);

    return () => {
      clearTimeout(mergeTimer);
      clearTimeout(finishTimer);
    };
  }, [onComplete]);

  // Framer Motion exit transition into the main storefront
  const containerVariants = {
    initial: { opacity: 1 },
    exit: {
      opacity: 0,
      scale: 1.03,
      filter: "blur(8px)",
      transition: { duration: 0.42, ease: [0.4, 0, 0.2, 1] }
    }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="initial"
      exit="exit"
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#06080D] text-white overflow-hidden select-none"
    >
      {/* Deep radiant ambient lighting */}
      <div className="absolute w-[600px] h-[600px] rounded-full bg-gradient-to-tr from-[#FF5722]/22 via-[#FFA000]/14 to-transparent blur-[140px] pointer-events-none" />
      <div className="absolute w-[280px] h-[280px] rounded-full bg-[#FF5722]/15 blur-[90px] pointer-events-none" />

      {/* Central Point Loader & Merging Stage */}
      <div className="relative z-10 flex items-center justify-center w-full max-w-lg h-64">
        {/* PHASE 1: Big CARTNOW letters flying & merging into the central point */}
        {stage === "converging" && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {/* The Central Singularity / Point Loader */}
            <div className="relative flex items-center justify-center">
              {/* Outer pulsing radar ring */}
              <motion.div
                animate={{ scale: [0.8, 1.6, 0.8], opacity: [0.8, 0.2, 0.8] }}
                transition={{ duration: 0.6, repeat: Infinity, ease: "easeInOut" }}
                className="absolute w-16 h-16 rounded-full border border-orange-500/60"
              />
              <motion.div
                animate={{ scale: [1, 2.2, 1], opacity: [0.5, 0, 0.5] }}
                transition={{ duration: 0.6, repeat: Infinity, ease: "easeOut" }}
                className="absolute w-16 h-16 rounded-full border border-amber-400/40"
              />
              {/* Glowing Core Point */}
              <div className="w-4 h-4 rounded-full bg-gradient-to-tr from-[#FF5722] to-[#FFA000] shadow-[0_0_24px_#FF5722]" />
            </div>

            {/* Converging Big Letters */}
            {LETTERS.map((item, idx) => (
              <motion.span
                key={idx}
                initial={{
                  x: item.x,
                  y: item.y,
                  rotate: item.rotate,
                  scale: 2.2,
                  opacity: 0,
                  filter: "blur(6px)"
                }}
                animate={{
                  x: 0,
                  y: 0,
                  rotate: 0,
                  scale: 0.1,
                  opacity: [0, 1, 1, 0.8, 0],
                  filter: ["blur(4px)", "blur(0px)", "blur(2px)"]
                }}
                transition={{
                  duration: 0.58,
                  ease: [0.32, 0, 0.67, 0], // Acceleration curve pulling into center point
                  delay: idx * 0.015
                }}
                className={`absolute text-5xl sm:text-7xl font-black tracking-tight select-none ${
                  item.isOrange
                    ? "text-transparent bg-clip-text bg-gradient-to-r from-[#FF5722] via-[#FF7A00] to-[#FFA000] drop-shadow-[0_0_25px_rgba(255,87,34,0.8)]"
                    : "text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.7)]"
                }`}
              >
                {item.char}
              </motion.span>
            ))}
          </div>
        )}

        {/* PHASE 2: Collision Impact Shockwave & Crystallized Brand Reveal */}
        {stage === "merged" && (
          <div className="relative flex flex-col items-center justify-center">
            {/* Impact Flash Shockwave */}
            <motion.div
              initial={{ scale: 0.2, opacity: 1 }}
              animate={{ scale: 3.8, opacity: 0 }}
              transition={{ duration: 0.7, ease: [0.1, 0.8, 0.3, 1] }}
              className="absolute w-36 h-36 rounded-full border-2 border-orange-500 bg-orange-500/25 blur-[2px] pointer-events-none"
            />
            <motion.div
              initial={{ scale: 0.1, opacity: 0.9 }}
              animate={{ scale: 2.4, opacity: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="absolute w-24 h-24 rounded-full bg-gradient-to-tr from-white via-amber-300 to-[#FF5722] blur-md pointer-events-none"
            />

            {/* Majestic CartNOW Logo emerging from the point */}
            <motion.div
              initial={{ scale: 0.3, opacity: 0, filter: "blur(12px)" }}
              animate={{
                scale: [0.3, 1.08, 1],
                opacity: 1,
                filter: "blur(0px)"
              }}
              transition={{
                duration: 0.6,
                ease: [0.16, 1, 0.3, 1]
              }}
              className="relative flex items-center justify-center px-6 py-3"
            >
              {/* Luminous Brand Aura */}
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-orange-500/35 via-amber-400/30 to-orange-500/35 blur-2xl pointer-events-none" />

              <div className="relative z-10 overflow-hidden rounded-2xl p-2">
                <Logo
                  forceWhite={true}
                  className="h-14 sm:h-16 md:h-18 w-auto drop-shadow-[0_10px_35px_rgba(255,87,34,0.35)]"
                />

                {/* Specular Light Streak sweeping through the logo */}
                <motion.div
                  initial={{ x: "-120%" }}
                  animate={{ x: "240%" }}
                  transition={{ delay: 0.1, duration: 0.75, ease: "easeInOut" }}
                  className="absolute inset-0 -skew-x-25 bg-gradient-to-r from-transparent via-white/50 to-transparent pointer-events-none"
                />
              </div>
            </motion.div>

            {/* Tagline Reveal */}
            <motion.p
              initial={{ opacity: 0, y: 10, letterSpacing: "0.15em" }}
              animate={{ opacity: 1, y: 0, letterSpacing: "0.28em" }}
              transition={{ delay: 0.25, duration: 0.45 }}
              className="mt-3 text-[11px] font-bold uppercase text-slate-300 tracking-[0.28em]"
            >
              Shop Smarter Every Day
            </motion.p>
          </div>
        )}
      </div>

      {/* Subtle bottom indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.4 }}
        transition={{ delay: 0.4, duration: 0.4 }}
        className="absolute bottom-7 left-0 right-0 text-center pointer-events-none"
      >
        <span className="text-[9px] font-bold tracking-[0.3em] uppercase text-slate-500">
          CartNOW Experience
        </span>
      </motion.div>
    </motion.div>
  );
};

export default SplashLoader;
