import React, { useEffect, useRef } from "react";

const FestiveEffects = ({ effectType = "diya", density = "medium", enabled = true }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!enabled || effectType === "none") return;
    // Skip continuous full-screen canvas loop on mobile viewports for smooth 60fps scrolling
    if (window.matchMedia && window.matchMedia("(max-width: 767px)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    let animationFrameId;
    let isScrolling = false;
    let scrollResumeTimer = null;
    let lastDrawTime = 0;
    const isMobile = window.innerWidth < 768;
    const minFrameGap = isMobile ? 33 : 0; // ~30fps cap on mobile for smooth scrolling
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handleScroll = () => {
      isScrolling = true;
      if (scrollResumeTimer) clearTimeout(scrollResumeTimer);
      scrollResumeTimer = setTimeout(() => {
        isScrolling = false;
      }, 120);
    };

    const scheduleNext = (fn) => {
      animationFrameId = requestAnimationFrame((now) => {
        if (isScrolling || (minFrameGap > 0 && now - lastDrawTime < minFrameGap)) {
          scheduleNext(fn);
          return;
        }
        lastDrawTime = now;
        fn();
      });
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", handleScroll, { passive: true });

    // Particle counts by density
    const multiplier = density === "high" ? 1.5 : density === "low" ? 0.6 : 1;

    // ────────────────────────────────────────────────────────────
    // 1. SNOWFALL EFFECT (Christmas)
    // ────────────────────────────────────────────────────────────
    if (effectType === "snowfall") {
      const snowflakeCount = Math.floor(45 * multiplier);
      const flakes = Array.from({ length: snowflakeCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 3 + 1.2,
        speed: Math.random() * 1.2 + 0.5,
        wind: Math.random() * 0.6 - 0.3,
        opacity: Math.random() * 0.6 + 0.3,
      }));

      const render = () => {
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = "#ffffff";

        flakes.forEach((f) => {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
          ctx.fill();

          f.y += f.speed;
          f.x += f.wind;

          if (f.y > height) {
            f.y = -5;
            f.x = Math.random() * width;
          }
          if (f.x > width) f.x = 0;
          if (f.x < 0) f.x = width;
        });

        scheduleNext(render);
      };

      render();
    }

    // ────────────────────────────────────────────────────────────
    // 2. CELEBRATION CONFETTI (New Year / Eid)
    // ────────────────────────────────────────────────────────────
    else if (effectType === "celebration") {
      const confettiCount = Math.floor(35 * multiplier);
      const colors = ["#fbbf24", "#f59e0b", "#ec4899", "#3b82f6", "#10b981", "#a855f7"];
      const confetti = Array.from({ length: confettiCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        w: Math.random() * 8 + 4,
        h: Math.random() * 6 + 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 4,
        speedY: Math.random() * 1.5 + 0.8,
        speedX: (Math.random() - 0.5) * 1,
        opacity: Math.random() * 0.5 + 0.4,
      }));

      const render = () => {
        ctx.clearRect(0, 0, width, height);

        confetti.forEach((c) => {
          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.rotate((c.rotation * Math.PI) / 180);
          ctx.globalAlpha = c.opacity;
          ctx.fillStyle = c.color;
          ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
          ctx.restore();

          c.y += c.speedY;
          c.x += c.speedX;
          c.rotation += c.rotationSpeed;

          if (c.y > height) {
            c.y = -10;
            c.x = Math.random() * width;
          }
        });

        scheduleNext(render);
      };

      render();
    }

    // ────────────────────────────────────────────────────────────
    // 3. COLOR SPLASH / GULAL (Holi)
    // ────────────────────────────────────────────────────────────
    else if (effectType === "colorsplash") {
      const splashCount = Math.floor(30 * multiplier);
      const colors = [
        "rgba(236, 72, 153, 0.45)", // Pink
        "rgba(6, 182, 212, 0.45)",  // Cyan
        "rgba(234, 179, 8, 0.45)",  // Yellow
        "rgba(168, 85, 247, 0.4)",  // Purple
        "rgba(34, 197, 94, 0.4)",   // Green
      ];

      const particles = Array.from({ length: splashCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 16 + 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        speedX: (Math.random() - 0.5) * 0.8,
        speedY: (Math.random() - 0.5) * 0.8,
        pulse: Math.random() * Math.PI,
      }));

      const render = () => {
        ctx.clearRect(0, 0, width, height);

        particles.forEach((p) => {
          p.pulse += 0.02;
          const currentRadius = p.radius + Math.sin(p.pulse) * 3;

          const gradient = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, currentRadius);
          gradient.addColorStop(0, p.color);
          gradient.addColorStop(1, "rgba(255, 255, 255, 0)");

          ctx.beginPath();
          ctx.arc(p.x, p.y, currentRadius, 0, Math.PI * 2);
          ctx.fillStyle = gradient;
          ctx.fill();

          p.x += p.speedX;
          p.y += p.speedY;

          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          if (p.y > height) p.y = 0;
        });

        scheduleNext(render);
      };

      render();
    }

    // ────────────────────────────────────────────────────────────
    // 4. DIYA WARM FLAME & FLOATING GOLDEN EMBERS (Diwali)
    // ────────────────────────────────────────────────────────────
    else if (effectType === "diya") {
      const emberCount = Math.floor(25 * multiplier);
      const embers = Array.from({ length: emberCount }, () => ({
        x: Math.random() * width,
        y: height - Math.random() * (height * 0.4),
        radius: Math.random() * 2.5 + 1,
        speedY: -(Math.random() * 0.8 + 0.3),
        speedX: (Math.random() - 0.5) * 0.4,
        opacity: Math.random() * 0.7 + 0.2,
      }));

      const render = () => {
        ctx.clearRect(0, 0, width, height);

        embers.forEach((e) => {
          ctx.beginPath();
          ctx.arc(e.x, e.y, e.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(251, 191, 36, ${e.opacity})`;
          ctx.fill();

          e.y += e.speedY;
          e.x += e.speedX;
          e.opacity -= 0.002;

          if (e.y < height * 0.5 || e.opacity <= 0) {
            e.y = height - Math.random() * 40;
            e.x = Math.random() * width;
            e.opacity = Math.random() * 0.7 + 0.2;
          }
        });

        scheduleNext(render);
      };

      render();
    }

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll);
      if (scrollResumeTimer) clearTimeout(scrollResumeTimer);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [effectType, density, enabled]);

  if (!enabled || effectType === "none") return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-30 select-none opacity-85"
    />
  );
};

export default FestiveEffects;

