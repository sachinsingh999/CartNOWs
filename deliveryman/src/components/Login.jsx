import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
import { backendUrl } from "../config";
import { useTheme } from "../context/ThemeContext";
import Logo from "./Logo";
import courierBg from "../assets/courier_login_bg.jpg";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  Sun,
  Moon,
  Loader2,
  X,
  Copy,
  Check,
} from "lucide-react";

const Login = ({ setToken, setDriver }) => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.warn("Enter email and password.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await axios.post(`${backendUrl}/api/deliveryman/login`, {
        email: email.trim(),
        password,
      });

      if (response.data.success) {
        toast.success(response.data.message || "Welcome back!");
        setDriver(response.data.driver);
        setToken(response.data.token);
      } else {
        toast.error(response.data.message || "Login failed");
      }
    } catch (error) {
      console.error("Courier login error:", error);
      toast.error(
        error.response?.data?.message || error.message || "Unable to log in"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const copySupportEmail = () => {
    navigator.clipboard.writeText("courier-support@cartnow.com");
    setCopiedEmail(true);
    toast.success("Copied support email");
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  return (
    <div className="min-h-[100dvh] md:h-screen w-full overflow-x-hidden md:overflow-hidden relative flex flex-col md:flex-row md:items-center md:justify-start md:pl-14 lg:pl-20 xl:pl-24 font-sans antialiased bg-white dark:bg-[#080f1d] md:bg-[#07111f] selection:bg-blue-600 selection:text-white">
      {/* Desktop Full-Bleed Delivery Background */}
      <img
        src={courierBg}
        alt="CartNOW Delivery Hub"
        className="hidden md:block absolute inset-0 h-full w-full object-cover object-[70%_center] select-none pointer-events-none"
      />
      <div className="hidden md:block absolute inset-0 bg-gradient-to-r from-[#050b16]/65 via-[#050b16]/25 to-[#050b16]/15 pointer-events-none" />
      <div className="hidden md:block absolute inset-0 bg-gradient-to-t from-[#050b16]/55 via-transparent to-[#050b16]/30 pointer-events-none" />

      {/* Mobile Top Hero Photo Banner */}
      <div className="relative md:hidden w-full h-[30vh] min-h-[200px] max-h-[260px] shrink-0 overflow-hidden bg-[#07111f]">
        <img
          src={courierBg}
          alt="CartNOW Delivery Hub"
          className="h-full w-full object-cover object-[86%_42%] select-none pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#050b16]/55 via-transparent to-[#050b16]/40 pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white dark:from-[#080f1d] to-transparent pointer-events-none" />
      </div>

      {/* Minimal Top-Right Controls */}
      <div className="absolute top-4 right-4 md:top-5 md:right-5 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 md:px-3.5 md:py-2 rounded-[4px] border border-white/25 bg-[#081224]/65 hover:bg-[#081224]/85 backdrop-blur-md text-xs font-semibold text-white/95 hover:text-white transition cursor-pointer"
        >
          <ArrowLeft size={13} />
          <span>Back</span>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle Theme"
          className="h-8 w-8 md:h-8.5 md:w-8.5 rounded-[4px] flex items-center justify-center border border-white/25 bg-[#081224]/65 hover:bg-[#081224]/85 backdrop-blur-md text-white/95 hover:text-cyan-300 transition cursor-pointer"
        >
          {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
        </button>
      </div>

      {/* Form Sheet (edge-to-edge on mobile, left-anchored sharp card on desktop) */}
      <div className="login-fade-up relative z-10 flex-1 md:flex-none w-full md:max-w-[460px] md:rounded-[6px] md:border md:border-slate-200/90 md:dark:border-white/[0.12] bg-white md:bg-white/95 dark:bg-[#080f1d] md:dark:bg-[#080f1d]/92 md:backdrop-blur-xl md:shadow-[0_28px_80px_-16px_rgba(0,0,0,0.55)] px-6 pt-4 pb-8 sm:px-10 md:p-11 flex flex-col justify-between md:block transition-colors duration-200">
        <div className="w-full max-w-[420px] md:max-w-none mx-auto space-y-6 md:space-y-7">
          {/* Logo & Title (left-aligned cleanly) */}
          <div className="space-y-4 md:space-y-5 flex flex-col items-start text-left">
            <Logo className="h-7 md:h-8 w-auto !justify-start" />
            <div>
              <h1 className="text-[26px] md:text-[28px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                Courier Sign In
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Sign in to access your dispatch console
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={onSubmitHandler} className="space-y-4 text-left">
            <div className="space-y-1.5">
              <label
                htmlFor="courier-email"
                className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Email
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none"
                />
                <input
                  id="courier-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="driver@cartnow.com"
                  autoComplete="email"
                  required
                  className="w-full pl-10 pr-4 py-3.5 rounded-[4px] border border-slate-300 dark:border-white/15 bg-white dark:bg-[#050a14] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:border-blue-600 dark:focus:border-cyan-400 focus:ring-2 focus:ring-blue-600/15 dark:focus:ring-cyan-400/15 transition"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="courier-password"
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(true)}
                  className="text-xs font-semibold text-blue-600 dark:text-cyan-400 hover:underline cursor-pointer"
                >
                  Forgot?
                </button>
              </div>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none"
                />
                <input
                  id="courier-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                  className="w-full pl-10 pr-11 py-3.5 rounded-[4px] border border-slate-300 dark:border-white/15 bg-white dark:bg-[#050a14] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:border-blue-600 dark:focus:border-cyan-400 focus:ring-2 focus:ring-blue-600/15 dark:focus:ring-cyan-400/15 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white transition cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 mt-1 rounded-[4px] font-bold text-sm uppercase tracking-wider text-white bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 active:scale-[0.99] shadow-lg shadow-blue-600/25 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <p className="text-xs text-slate-500 dark:text-slate-400 pt-4 border-t border-slate-200 dark:border-white/10 text-left">
            New courier?{" "}
            <Link
              to="/signup"
              className="font-bold text-blue-600 dark:text-cyan-400 hover:underline"
            >
              Register
            </Link>
          </p>
        </div>
      </div>

      {/* Minimal Forgot Password Modal */}
      {showForgotModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => setShowForgotModal(false)}
        >
          <div
            className="login-fade-up w-full max-w-sm rounded-[6px] bg-white dark:bg-[#080f1d] border border-slate-200 dark:border-white/15 p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Reset Password
              </h3>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="p-1 rounded-[4px] text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <div className="flex items-center justify-between gap-2 p-3 rounded-[4px] bg-slate-50 dark:bg-[#050a14] border border-slate-200 dark:border-white/15">
              <span className="font-mono text-xs text-slate-700 dark:text-slate-200">
                courier-support@cartnow.com
              </span>
              <button
                type="button"
                onClick={copySupportEmail}
                className="text-blue-600 dark:text-cyan-400 cursor-pointer"
                aria-label="Copy support email"
              >
                {copiedEmail ? <Check size={14} /> : <Copy size={14} />}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;
