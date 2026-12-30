import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
import { backendUrl } from "../config";
import { useTheme } from "../context/ThemeContext";
import Logo from "../components/Logo";
import courierBg from "../assets/courier_login_bg.jpg";
import {
  Mail,
  Lock,
  User,
  Phone,
  CheckCircle,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  Sun,
  Moon,
  Loader2,
} from "lucide-react";

const SignUp = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const response = await axios.post(
        `${backendUrl}/api/deliveryman/register`,
        form
      );

      if (response.data.success) {
        toast.success(
          response.data.message || "Registration application submitted"
        );
        setSubmitted(true);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setSubmitting(false);
    }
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
      <div className="relative md:hidden w-full h-[24vh] min-h-[160px] max-h-[210px] shrink-0 overflow-hidden bg-[#07111f]">
        <img
          src={courierBg}
          alt="CartNOW Delivery Hub"
          className="h-full w-full object-cover object-[86%_42%] select-none pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#050b16]/55 via-transparent to-[#050b16]/40 pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-white dark:from-[#080f1d] to-transparent pointer-events-none" />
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
      <div className="login-fade-up relative z-10 flex-1 md:flex-none w-full md:max-w-[460px] md:rounded-[6px] md:border md:border-slate-200/90 md:dark:border-white/[0.12] bg-white md:bg-white/95 dark:bg-[#080f1d] md:dark:bg-[#080f1d]/92 md:backdrop-blur-xl md:shadow-[0_28px_80px_-16px_rgba(0,0,0,0.55)] px-6 pt-3 pb-8 sm:px-10 md:p-10 transition-colors duration-200">
        {submitted ? (
          <div className="w-full max-w-[420px] md:max-w-none mx-auto space-y-6 text-left flex flex-col items-start">
            <Logo className="h-7 md:h-8 w-auto !justify-start" />
            <div className="space-y-3">
              <div className="h-11 w-11 rounded-[4px] bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <CheckCircle size={22} />
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Application Submitted
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                We&apos;re reviewing your details. Check your email for approval before signing in.
              </p>
            </div>
            <Link
              to="/login"
              className="w-full py-3.5 rounded-[4px] font-bold text-sm uppercase tracking-wider text-white bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 shadow-lg shadow-blue-600/25 transition flex items-center justify-center gap-2"
            >
              <span>Back to Sign In</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="w-full max-w-[420px] md:max-w-none mx-auto space-y-5 md:space-y-6">
            {/* Logo & Title */}
            <div className="space-y-3.5 md:space-y-4 flex flex-col items-start text-left">
              <Logo className="h-7 md:h-8 w-auto !justify-start" />
              <div>
                <h1 className="text-[24px] md:text-[26px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                  Courier Register
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Apply to join the delivery fleet
                </p>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={onSubmitHandler} className="space-y-3.5 text-left">
              <div className="space-y-1">
                <label
                  htmlFor="courier-name"
                  className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                >
                  Full Name
                </label>
                <div className="relative">
                  <User
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none"
                  />
                  <input
                    id="courier-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    placeholder="John Doe"
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-[4px] border border-slate-300 dark:border-white/15 bg-white dark:bg-[#050a14] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:border-blue-600 dark:focus:border-cyan-400 focus:ring-2 focus:ring-blue-600/15 dark:focus:ring-cyan-400/15 transition"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="signup-email"
                  className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                >
                  Email
                </label>
                <div className="relative">
                  <Mail
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none"
                  />
                  <input
                    id="signup-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    placeholder="john@example.com"
                    autoComplete="email"
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-[4px] border border-slate-300 dark:border-white/15 bg-white dark:bg-[#050a14] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:border-blue-600 dark:focus:border-cyan-400 focus:ring-2 focus:ring-blue-600/15 dark:focus:ring-cyan-400/15 transition"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="signup-phone"
                  className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                >
                  Phone
                </label>
                <div className="relative">
                  <Phone
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none"
                  />
                  <input
                    id="signup-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                    placeholder="+91 98765 43210"
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-[4px] border border-slate-300 dark:border-white/15 bg-white dark:bg-[#050a14] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:border-blue-600 dark:focus:border-cyan-400 focus:ring-2 focus:ring-blue-600/15 dark:focus:ring-cyan-400/15 transition"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="signup-password"
                  className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none"
                  />
                  <input
                    id="signup-password"
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={(e) => updateField("password", e.target.value)}
                    placeholder="Minimum 6 characters"
                    autoComplete="new-password"
                    required
                    className="w-full pl-10 pr-11 py-3 rounded-[4px] border border-slate-300 dark:border-white/15 bg-white dark:bg-[#050a14] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 outline-none focus:border-blue-600 dark:focus:border-cyan-400 focus:ring-2 focus:ring-blue-600/15 dark:focus:ring-cyan-400/15 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white transition cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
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
                    <span>Submit Application</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            <p className="text-xs text-slate-500 dark:text-slate-400 pt-3.5 border-t border-slate-200 dark:border-white/10 text-left">
              Already registered?{" "}
              <Link
                to="/login"
                className="font-bold text-blue-600 dark:text-cyan-400 hover:underline"
              >
                Sign In
              </Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SignUp;
