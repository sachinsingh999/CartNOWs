import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ChevronDown,
  Sun,
  Moon,
  Wallet,
  Navigation,
  ShieldCheck,
  Inbox,
  PhoneCall,
} from "lucide-react";
import Logo from "../components/Logo";
import courierBg from "../assets/courier_login_bg.jpg";

const Landing = ({ theme, setTheme }) => {
  const navigate = useNavigate();

  // Earnings Calculator (INR)
  const [deliveriesPerDay, setDeliveriesPerDay] = useState(18);
  const [avgTip, setAvgTip] = useState(35);

  const baseRatePerDelivery = 80;
  const dailyEarnings = deliveriesPerDay * (baseRatePerDelivery + avgTip);
  const weeklyEarnings = dailyEarnings * 6;
  const monthlyEarnings = dailyEarnings * 26;

  // FAQ state
  const [activeFaq, setActiveFaq] = useState(null);

  const toggleFaq = (index) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const faqs = [
    {
      q: "What do I need to join CartNOW?",
      a: "You must be 18+, have a valid ID or driver's license, and access to a bike, scooter, or car.",
    },
    {
      q: "How and when do I get paid?",
      a: "Earnings are sent weekly to your bank account or UPI. You keep 100% of customer tips.",
    },
    {
      q: "Can I choose my own hours?",
      a: "Yes. Go online whenever you want and claim deliveries from the open pool in your area.",
    },
    {
      q: "How do return pickups work?",
      a: "Authorized returns appear in your Returns tab with OTP verification and extra payout.",
    },
  ];

  const features = [
    {
      icon: Navigation,
      title: "Live Routing",
      desc: "Turn-by-turn street navigation straight to every drop-off.",
    },
    {
      icon: Inbox,
      title: "Open Order Pool",
      desc: "See distance and payout upfront, claim jobs in one tap.",
    },
    {
      icon: ShieldCheck,
      title: "OTP Verification",
      desc: "Quick code check at every handoff for dispute-free drops.",
    },
    {
      icon: PhoneCall,
      title: "Direct Support",
      desc: "Reach customers or dispatch right from your delivery screen.",
    },
  ];

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#f6f8fc] dark:bg-[#060a14] text-slate-900 dark:text-slate-100 font-sans antialiased transition-colors duration-200 selection:bg-blue-600 selection:text-white">
      {/* ================= 1. CLEAN SINGLE-LINE NAVBAR ================= */}
      <header className="sticky top-0 z-50 h-14 w-full backdrop-blur-xl bg-white/85 dark:bg-[#060a14]/85 border-b border-slate-200/80 dark:border-white/[0.08]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-8 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Logo className="h-6 sm:h-7 w-auto !justify-start" />
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-[4px] text-[10px] font-bold uppercase tracking-wider bg-blue-500/10 text-blue-600 dark:text-cyan-400 border border-blue-500/20 whitespace-nowrap">
              Courier
            </span>
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={setTheme}
              aria-label="Toggle Theme"
              className="h-8 w-8 sm:h-9 sm:w-9 shrink-0 rounded-[4px] flex items-center justify-center border border-slate-200 dark:border-white/15 bg-white dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-cyan-400 transition cursor-pointer"
            >
              {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            <button
              type="button"
              onClick={() => navigate("/login")}
              className="h-8 sm:h-9 px-3 sm:px-4 shrink-0 whitespace-nowrap rounded-[4px] border border-slate-200 dark:border-white/15 bg-white dark:bg-white/[0.04] text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-white/30 transition cursor-pointer"
            >
              Sign In
            </button>

            <button
              type="button"
              onClick={() => navigate("/signup")}
              className="h-8 sm:h-9 px-3 sm:px-4 shrink-0 whitespace-nowrap rounded-[4px] bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-bold transition shadow-sm shadow-blue-600/20 cursor-pointer"
            >
              <span className="sm:hidden">Join</span>
              <span className="hidden sm:inline">Join Fleet</span>
            </button>
          </div>
        </div>
      </header>

      {/* ================= 2. HERO WITH DELIVERY PHOTO ================= */}
      <section className="relative w-full min-h-[500px] sm:min-h-[540px] flex items-end md:items-center overflow-hidden bg-[#07111f]">
        <img
          src={courierBg}
          alt="CartNOW Delivery Fleet"
          className="absolute inset-0 h-full w-full object-cover object-[82%_38%] md:object-[70%_center] select-none pointer-events-none"
        />
        {/* Clean directional gradient so text pops cleanly on both mobile and desktop */}
        <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-[#050b16]/95 via-[#050b16]/70 md:via-[#050b16]/55 to-[#050b16]/20 pointer-events-none" />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-20">
          <div className="max-w-xl space-y-5 text-left">
            <h1 className="text-[32px] sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-white leading-[1.08]">
              Deliver with CartNOW.
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-sky-300 to-cyan-300">
                Earn daily. Keep 100% tips.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-300 max-w-md leading-relaxed">
              Flexible hours, live routes, and fast weekly payouts straight to your bank.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                onClick={() => navigate("/signup")}
                className="w-full sm:w-auto px-6 py-3.5 rounded-[4px] bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 transition cursor-pointer"
              >
                <span>Join as Courier</span>
                <ArrowRight size={16} />
              </button>

              <button
                type="button"
                onClick={() => navigate("/login")}
                className="w-full sm:w-auto px-6 py-3.5 rounded-[4px] border border-white/25 bg-[#081224]/60 hover:bg-[#081224]/85 backdrop-blur-md text-white text-sm font-bold transition cursor-pointer"
              >
                Sign In
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 3. QUICK STATS STRIP ================= */}
      <section className="border-b border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0a101d]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 grid grid-cols-3 gap-4 text-center sm:text-left">
          <div>
            <div className="text-lg sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              ₹40k+
            </div>
            <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Avg monthly
            </div>
          </div>
          <div>
            <div className="text-lg sm:text-2xl font-extrabold tracking-tight text-blue-600 dark:text-cyan-400">
              100%
            </div>
            <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Tips kept
            </div>
          </div>
          <div>
            <div className="text-lg sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Weekly
            </div>
            <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Bank payouts
            </div>
          </div>
        </div>
      </section>

      {/* ================= 4. EARNINGS CALCULATOR ================= */}
      <section id="calculator" className="py-12 sm:py-16 px-4 sm:px-8 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <div className="space-y-3 text-left">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              Estimate your{" "}
              <span className="text-blue-600 dark:text-cyan-400">
                monthly earnings
              </span>
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md leading-relaxed">
              Slide to match your daily deliveries and average tip. Base payout starts at ₹80 per drop.
            </p>
          </div>

          <div className="p-6 sm:p-7 rounded-[6px] border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#0b111e] shadow-sm space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/[0.08]">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Wallet size={15} className="text-blue-600 dark:text-cyan-400" />
                <span>Payout Estimator</span>
              </h3>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-[4px] bg-blue-500/10 text-blue-600 dark:text-cyan-400">
                INR
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-semibold">
                <span className="text-slate-500 dark:text-slate-400">Deliveries / day</span>
                <span className="text-slate-900 dark:text-white font-mono">
                  {deliveriesPerDay}
                </span>
              </div>
              <input
                type="range"
                min="5"
                max="40"
                step="1"
                value={deliveriesPerDay}
                onChange={(e) => setDeliveriesPerDay(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-[2px] appearance-none cursor-pointer accent-blue-600"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-semibold">
                <span className="text-slate-500 dark:text-slate-400">Average tip / drop</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-mono">
                  ₹{avgTip}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={avgTip}
                onChange={(e) => setAvgTip(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-[2px] appearance-none cursor-pointer accent-emerald-500"
              />
            </div>

            <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-white/[0.08] text-xs">
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Daily</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  ₹{dailyEarnings.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Weekly (6 days)</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  ₹{weeklyEarnings.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex justify-between items-baseline pt-3 border-t border-slate-100 dark:border-white/[0.08]">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  Monthly (26 days)
                </span>
                <span className="text-2xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
                  ₹{monthlyEarnings.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 5. SIMPLE FEATURES ================= */}
      <section className="py-12 sm:py-16 px-4 sm:px-8 border-y border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0a101d]">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-8 text-left sm:text-center">
            Built for daily deliveries
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {features.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <div
                  key={idx}
                  className="p-5 rounded-[6px] border border-slate-200 dark:border-white/[0.08] bg-[#f8fafc] dark:bg-[#0b111e] text-left space-y-2.5"
                >
                  <div className="h-9 w-9 rounded-[4px] bg-blue-500/10 text-blue-600 dark:text-cyan-400 flex items-center justify-center">
                    <Icon size={18} />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {feature.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {feature.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= 6. FAQ ================= */}
      <section className="py-12 sm:py-16 px-4 sm:px-8 max-w-3xl mx-auto text-left">
        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-6 sm:text-center">
          FAQ
        </h2>
        <div className="space-y-2.5">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="rounded-[6px] border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0b111e] overflow-hidden"
            >
              <button
                type="button"
                onClick={() => toggleFaq(idx)}
                className="w-full flex items-center justify-between gap-3 p-4 text-left text-sm font-semibold text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-white/[0.03] transition cursor-pointer"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  size={16}
                  className={`text-slate-400 transition-transform duration-200 shrink-0 ${
                    activeFaq === idx ? "rotate-180 text-blue-600 dark:text-cyan-400" : ""
                  }`}
                />
              </button>
              <div
                className={`transition-all duration-200 ease-in-out overflow-hidden ${
                  activeFaq === idx ? "max-h-36 border-t border-slate-100 dark:border-white/[0.07]" : "max-h-0"
                }`}
              >
                <p className="p-4 text-xs sm:text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  {faq.a}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================= 7. MINIMAL FOOTER ================= */}
      <footer className="border-t border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0a101d] py-7 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <Logo className="h-6 w-auto !justify-start" />
          <div className="flex items-center gap-5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => navigate("/signup")}
              className="hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
            >
              Register
            </button>
            <span>&copy; {new Date().getFullYear()} CartNOW</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
