import axios from "axios";
import React, { useEffect, useState, useRef, memo } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { backendUrl } from "../config";
import {
  Store,
  Truck,
  Loader2,
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  ExternalLink,
  User,
  Mail,
  Lock,
  Sparkles
} from "lucide-react";
import { motion } from "framer-motion";
import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import { useAuth } from "../context/AuthContext";
import Logo from "../components/Logo";
import BrandLogo from "../components/BrandLogo";

/* =========================================================================
   1. ISOLATED DELIVERY VAN VISUALIZER (Zero re-renders of parent Auth component)
   ========================================================================= */
const DeliveryVanVisualizer = memo(({ active }) => {
  const pathRef = useRef(null);
  const [vanState, setVanState] = useState({
    x: 15,
    y: 175,
    angle: -45,
    phase: "loading",
    progressRatio: 0
  });

  useEffect(() => {
    if (!active) return; // Pause calculation when inactive to save GPU/CPU

    let animationFrameId;
    let distance = 0;
    let isPaused = false;
    let pauseTimer = null;
    const speed = 0.85;

    const animate = () => {
      if (pathRef.current && !isPaused) {
        try {
          const totalLength = pathRef.current.getTotalLength();

          if (distance === 0) {
            isPaused = true;
            setVanState({ x: 15, y: 175, angle: -45, phase: "loading", progressRatio: 0 });
            pauseTimer = setTimeout(() => {
              isPaused = false;
              distance += speed;
            }, 1000);
          } else {
            distance += speed;
            if (distance >= totalLength) {
              distance = 0;
            }

            const ratio = distance / totalLength;
            const phase = ratio > 0.88 ? "delivered" : "transit";

            const p1 = pathRef.current.getPointAtLength(distance);
            const p2 = pathRef.current.getPointAtLength(Math.min(distance + 2, totalLength));

            const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x) * (180 / Math.PI);
            setVanState({ x: p1.x, y: p1.y, angle, phase, progressRatio: ratio });
          }
        } catch {
          // Fallback
        }
      }
      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(animationFrameId);
      if (pauseTimer) clearTimeout(pauseTimer);
    };
  }, [active]);

  return (
    <div className="relative flex flex-col justify-between p-8 xl:p-9 h-full w-full text-left select-none z-10">
      {/* Top Branding & Live Pill Badges */}
      <div className="flex items-center justify-between z-10">
        <Logo forceWhite className="h-7 sm:h-8 w-auto" />

        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/10 dark:bg-[#1B2030] border border-white/10 dark:border-[#242A3B] text-[9.5px] font-bold text-blue-400">
          <Sparkles size={11} className="text-blue-400 fill-blue-400/20" />
          <span>AI Ecosystem v2.4</span>
        </div>
      </div>

      {/* Interactive Route Vector Visualization */}
      <div className="relative flex items-center justify-center py-2 z-10 w-full h-[280px]">
        <svg viewBox="0 0 450 220" className="w-full max-w-[420px] h-auto overflow-visible">
          <defs>
            <linearGradient id="routeGradAuth" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#3B82F6" />
              <stop offset="35%" stopColor="#8B5CF6" />
              <stop offset="70%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
            <filter id="glowAuth" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Route Path */}
          <path
            ref={pathRef}
            d="M 15 175 Q 110 20, 210 135 C 290 200, 330 20, 435 45"
            fill="none"
            stroke="url(#routeGradAuth)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray="8 6"
            className="opacity-85"
          />

          {/* Active Speed Trail behind the Van */}
          {pathRef.current && (
            <path
              d="M 15 175 Q 110 20, 210 135 C 290 200, 330 20, 435 45"
              fill="none"
              stroke="url(#routeGradAuth)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={`${vanState.progressRatio * (pathRef.current?.getTotalLength() || 500)} 1000`}
              className="opacity-90 drop-shadow-[0_0_8px_rgba(59,130,246,0.8)]"
            />
          )}

          {/* Node 1: Origin Warehouse Hub */}
          <g transform="translate(15, 175)">
            <circle cx="0" cy="0" r="16" className="fill-blue-500/10 stroke-blue-500 stroke-[2] animate-pulse" />
            <circle cx="0" cy="0" r="6.5" className="fill-blue-500 stroke-white stroke-[1.5]" />
          </g>

          {/* Parcel Drop into Van at Origin */}
          {vanState.phase === "loading" && (
            <g transform="translate(15, 175)">
              <rect x="-6" y="-24" width="12" height="10" rx="1.5" fill="#F59E0B" stroke="#B45309" strokeWidth="0.8" filter="url(#glowAuth)" />
              <line x1="0" y1="-24" x2="0" y2="-14" stroke="#78350F" strokeWidth="0.8" />
              <line x1="-6" y1="-19" x2="6" y2="-19" stroke="#78350F" strokeWidth="0.6" />
            </g>
          )}

          {/* Node 4: Express Customer Destination */}
          <g transform="translate(435, 45)">
            <circle
              cx="0"
              cy="0"
              r="18"
              className={`transition-all duration-500 ${
                vanState.phase === "delivered"
                  ? "fill-emerald-500/30 stroke-emerald-400 stroke-[2.5] animate-ping"
                  : "fill-emerald-500/10 stroke-emerald-500 stroke-[2]"
              }`}
            />
            <circle cx="0" cy="0" r="7.5" className="fill-emerald-500 stroke-white stroke-[2]" />

            {vanState.phase === "delivered" && (
              <g>
                <rect x="-6" y="12" width="12" height="10" rx="1.5" fill="#F59E0B" stroke="#B45309" strokeWidth="0.8" />
                <line x1="0" y1="12" x2="0" y2="22" stroke="#78350F" strokeWidth="0.8" />
              </g>
            )}
          </g>

          {/* Moving Van */}
          <g transform={`translate(${vanState.x}, ${vanState.y}) rotate(${vanState.angle})`}>
            <path d="M 12 -15 L 34 -23 L 34 -7 L 12 -11 Z" fill="rgba(96, 165, 250, 0.45)" className="animate-pulse" />
            <g transform="translate(-17, -27)">
              <Truck size={34} className="text-blue-400 dark:text-blue-300 drop-shadow-[0_0_16px_rgba(59,130,246,1)] stroke-[2.5]" />
              <g transform="translate(4, 9)">
                <rect x="0" y="0" width="7" height="6" rx="1" fill="#F59E0B" stroke="#B45309" strokeWidth="0.6" />
                <line x1="3.5" y1="0" x2="3.5" y2="6" stroke="#92400E" strokeWidth="0.6" />
              </g>
            </g>
          </g>
        </svg>
      </div>

      {/* Heading & Capabilities */}
      <div className="z-10 space-y-3">
        <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight tracking-tight">
          Instant Access. <br />
          <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
            Seamless Shopping.
          </span>
        </h1>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          {["⚡ Real-Time Tracking", "🤖 AI Try-On Suite", "🔒 256-Bit SSL Vault"].map((badge) => (
            <span
              key={badge}
              className="px-2.5 py-1 rounded-md bg-white/10 dark:bg-[#1B2030] border border-white/10 dark:border-[#242A3B] text-slate-200 dark:text-slate-300 text-[9.5px] font-bold"
            >
              {badge}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
});

DeliveryVanVisualizer.displayName = "DeliveryVanVisualizer";

/* =========================================================================
   2. ISOLATED BRAND SHOWCASE VISUALIZER
   ========================================================================= */
const BrandShowcaseVisualizer = memo(() => {
  return (
    <div className="relative flex flex-col justify-between p-8 xl:p-9 h-full w-full text-left overflow-hidden z-10 select-none">
      <img
        src="https://images.unsplash.com/photo-1483985988355-763728e1935b"
        alt="Shopping Premium Mode"
        className="absolute inset-0 h-full w-full object-cover opacity-50"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/60 to-slate-900/30 dark:from-[#0F1117] dark:via-[#0F1117]/60" />
      <div className="absolute inset-0 bg-blue-500/10 mix-blend-overlay" />

      {/* Top Header */}
      <div className="flex items-center justify-between z-10">
        <Logo forceWhite className="h-7 sm:h-8 w-auto" />

        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/10 dark:bg-[#1B2030] border border-white/10 dark:border-[#242A3B] text-[9.5px] font-bold text-blue-400">
          <Sparkles size={11} className="text-blue-400 fill-blue-400/20" />
          <span>CartNOW Hub</span>
        </div>
      </div>

      {/* Bottom Text & Perks */}
      <div className="z-10 text-left space-y-3">
        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-400">
          Member Experience
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight tracking-tight">
          One account. <br />
          <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
            Endless choices.
          </span>
        </h1>
        <p className="text-slate-300 dark:text-slate-400 text-xs font-light max-w-sm leading-relaxed">
          Unlock access to real-time parcel dispatch status, persistent checkout tray, personal wishlists, and direct driver chats.
        </p>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          {["🚀 Instant Checkout", "✨ Verified Merchants", "🔒 Priority Dispatch"].map((badge) => (
            <span
              key={badge}
              className="px-2.5 py-1 rounded-md bg-white/10 dark:bg-[#1B2030] border border-white/10 dark:border-[#242A3B] text-slate-200 dark:text-slate-300 text-[9.5px] font-bold"
            >
              {badge}
            </span>
          ))}
        </div>

        {/* Real Brand Logos Showcase */}
        <div className="pt-2 border-t border-white/10">
          <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-300/80 mb-2">
            Shop 100+ Top Global Brands
          </p>
          <div className="flex items-center gap-2">
            {[
              { name: "Apple", domain: "apple.com" },
              { name: "Nike", domain: "nike.com" },
              { name: "Sony", domain: "sony.com" },
              { name: "Samsung", domain: "samsung.com" },
              { name: "boAt", domain: "boat-lifestyle.com" },
              { name: "Puma", domain: "puma.com" },
              { name: "Ray-Ban", domain: "ray-ban.com" }
            ].map((b) => (
              <div
                key={b.name}
                className="h-8 w-8 rounded-lg bg-white/15 dark:bg-[#1B2030]/80 border border-white/20 dark:border-[#242A3B] flex items-center justify-center p-1.5 backdrop-blur-md shadow-xs"
                title={b.name}
              >
                <BrandLogo brand={b.name} brandDomain={b.domain} className="w-5 h-5 object-contain" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
});

BrandShowcaseVisualizer.displayName = "BrandShowcaseVisualizer";

/* =========================================================================
   3. MAIN SLIDING AUTH COMPONENT
   ========================================================================= */
const Auth = ({ initialMode }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setToken: setAuthToken, setRole: setAuthRole } = useAuth();

  const isSignupPath =
    location.pathname.toLowerCase() === "/signup" ||
    location.pathname.toLowerCase() === "/register" ||
    initialMode === "signup";

  const [isSignUp, setIsSignUp] = useState(isSignupPath);
  const [isDesktop, setIsDesktop] = useState(
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true
  );
  const [googleBtnWidth, setGoogleBtnWidth] = useState(() => {
    if (typeof window === "undefined") return "360";
    return String(
      window.innerWidth >= 1024
        ? 360
        : Math.max(240, Math.min(360, window.innerWidth - 44))
    );
  });

  // Common auth state
  const [token, setToken] = useState("");
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(
    document.documentElement.classList.contains("dark")
  );

  // Login form fields
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // Signup form fields
  const [signupName, setSignupName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirmPassword, setSignupConfirmPassword] = useState("");
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showSignupConfirmPassword, setShowSignupConfirmPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  // Synchronize isSignUp when location pathname changes or popstate occurs
  useEffect(() => {
    const isSignupRoute =
      location.pathname.toLowerCase() === "/signup" ||
      location.pathname.toLowerCase() === "/register";
    setIsSignUp(isSignupRoute);
  }, [location.pathname]);

  useEffect(() => {
    const onPopState = () => {
      const isSignupRoute =
        window.location.pathname.toLowerCase() === "/signup" ||
        window.location.pathname.toLowerCase() === "/register";
      setIsSignUp(isSignupRoute);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Resize listener for desktop layout threshold
  useEffect(() => {
    const handleResize = () => {
      const desktop = window.innerWidth >= 1024;
      setIsDesktop(desktop);
      setGoogleBtnWidth(
        String(
          desktop ? 360 : Math.max(240, Math.min(360, window.innerWidth - 44))
        )
      );
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Listen for dark mode toggle on root html element
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDarkMode(document.documentElement.classList.contains("dark"));
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"]
    });
    return () => observer.disconnect();
  }, []);

  // Load remembered email for login
  useEffect(() => {
    const savedEmail = localStorage.getItem("remembered_email");
    if (savedEmail) {
      setLoginEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  // Password strength checker helper
  const getPasswordStrength = (pass) => {
    let score = 0;
    if (!pass) return { score: 0, text: "", color: "" };
    if (pass.length >= 6) score += 1;
    if (pass.length >= 10) score += 1;
    if (/[A-Z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;

    if (score <= 2) return { score, text: "Weak", color: "bg-red-500" };
    if (score <= 4) return { score, text: "Medium", color: "bg-orange-500" };
    return { score, text: "Strong", color: "bg-emerald-500" };
  };

  const passwordStrength = getPasswordStrength(signupPassword);

  // Merge guest cart & wishlist on successful authentication
  const mergeGuestData = async (receivedToken) => {
    const guestCart = JSON.parse(localStorage.getItem("cart") || "{}");
    for (const key in guestCart) {
      const [itemId, size] = key.split("_");
      const qty = guestCart[key];
      try {
        await axios.post(
          `${backendUrl}/api/cart/add`,
          { itemId, size, qty },
          { headers: { Authorization: `Bearer ${receivedToken}` } }
        );
      } catch (mergeErr) {
        console.error("Cart merge error:", mergeErr);
      }
    }
    localStorage.removeItem("cart");

    const guestWishlist = JSON.parse(localStorage.getItem("wishlist") || "[]");
    if (guestWishlist.length > 0) {
      try {
        const currentWishlistRes = await axios.post(
          `${backendUrl}/api/wishlist/get`,
          {},
          { headers: { Authorization: `Bearer ${receivedToken}` } }
        );
        if (currentWishlistRes.data.success) {
          const serverWishlistIds = currentWishlistRes.data.wishlist || [];
          const toMerge = guestWishlist.filter((id) => !serverWishlistIds.includes(id));

          for (const productId of toMerge) {
            await axios.post(
              `${backendUrl}/api/wishlist/toggle`,
              { productId },
              { headers: { Authorization: `Bearer ${receivedToken}` } }
            );
          }
        }
      } catch (mergeWishErr) {
        console.error("Wishlist merge error:", mergeWishErr);
      }
    }
    localStorage.removeItem("wishlist");
  };

  // Redirect upon token acquisition
  useEffect(() => {
    if (token) {
      const from = location.state?.from;
      if (from) {
        const path =
          typeof from === "string"
            ? from
            : `${from.pathname || "/"}${from.search || ""}${from.hash || ""}`;
        const targetState = typeof from === "object" ? from.state : undefined;
        navigate(path, { replace: true, state: targetState });
      } else {
        navigate("/", { replace: true });
      }
    }
  }, [token, navigate, location.state]);

  // Mode switcher handler with smooth zero-lag history update
  const handleToggleMode = (targetIsSignUp) => {
    if (targetIsSignUp === isSignUp) return;
    setIsSignUp(targetIsSignUp);
    const targetPath = targetIsSignUp ? "/signup" : "/login";
    window.history.pushState(null, "", targetPath);
  };

  // Login submission
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoadingSubmit(true);

    try {
      const response = await axios.post(`${backendUrl}/api/user/login`, {
        email: loginEmail,
        password: loginPassword
      });

      if (response.data.success) {
        const receivedToken = response.data.token;
        setToken(receivedToken);
        localStorage.setItem("token", receivedToken);
        localStorage.setItem("role", "customer");
        setAuthToken(receivedToken);
        setAuthRole("customer");

        if (rememberMe) {
          localStorage.setItem("remembered_email", loginEmail);
        } else {
          localStorage.removeItem("remembered_email");
        }

        await mergeGuestData(receivedToken);
        toast.success("Logged in successfully 🚀");
      } else {
        toast.error(response.data.message || "Invalid login credentials");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed. Please verify credentials.");
    } finally {
      setLoadingSubmit(false);
    }
  };

  // Signup submission
  const handleSignupSubmit = async (e) => {
    e.preventDefault();

    if (signupPassword !== signupConfirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    if (!termsAccepted) {
      toast.error("Please accept the Terms of Service & Privacy Policy");
      return;
    }

    setLoadingSubmit(true);

    try {
      const response = await axios.post(`${backendUrl}/api/user/register`, {
        name: signupName,
        email: signupEmail,
        password: signupPassword
      });

      if (response.data.success) {
        const receivedToken = response.data.token;
        setToken(receivedToken);
        localStorage.setItem("token", receivedToken);
        localStorage.setItem("role", "customer");
        setAuthToken(receivedToken);
        setAuthRole("customer");

        await mergeGuestData(receivedToken);
        toast.success("Account created successfully 🚀");
      } else {
        toast.error(response.data.message || "Registration failed");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Account creation failed. Please try again.");
    } finally {
      setLoadingSubmit(false);
    }
  };

  // Google OAuth Success
  const handleGoogleSuccess = async (googleResponse) => {
    setGoogleLoading(true);
    try {
      const response = await axios.post(`${backendUrl}/api/user/google-login`, {
        idToken: googleResponse.credential
      });

      if (response.data.success) {
        const receivedToken = response.data.token;
        setToken(receivedToken);
        localStorage.setItem("token", receivedToken);
        localStorage.setItem("role", "customer");
        setAuthToken(receivedToken);
        setAuthRole("customer");

        await mergeGuestData(receivedToken);
        toast.success(
          isSignUp ? "Signed up successfully with Google!" : "Successfully logged in with Google!"
        );
      } else {
        toast.error(response.data.message || "Google Authentication failed");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Google verification failed on server");
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
      <div className="min-h-[calc(100dvh-64px)] lg:h-[calc(100vh-64px)] lg:max-h-[calc(100vh-64px)] overflow-x-clip lg:overflow-hidden bg-white dark:bg-[#151823] lg:bg-slate-50 lg:dark:bg-[#09090B] px-0 lg:px-6 py-0 lg:py-2 transition-colors duration-300 flex flex-col lg:flex-row lg:items-center lg:justify-center relative font-sans">
        {/* Dynamic Ambient Background Rays (desktop only) */}
        <div className="hidden lg:block absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] dark:bg-[radial-gradient(#242A3B_1px,transparent_1px)] bg-[size:28px_28px] opacity-60 dark:opacity-40 pointer-events-none z-0" />
        <div className="hidden lg:block absolute -top-24 left-1/4 w-[600px] h-[600px] bg-blue-500/10 dark:bg-blue-600/10 rounded-full blur-[140px] pointer-events-none z-0" />
        <div className="hidden lg:block absolute -bottom-24 right-1/4 w-[600px] h-[600px] bg-indigo-500/10 dark:bg-indigo-600/10 rounded-full blur-[140px] pointer-events-none z-0" />

        {/* ================= MAIN CONTAINER ================= */}
        <div className="mx-auto relative w-full flex-1 lg:flex-none lg:max-w-[1160px] lg:h-[calc(100vh-68px)] lg:max-h-[675px] overflow-x-clip lg:overflow-hidden lg:rounded-xl lg:border lg:border-slate-200/90 lg:dark:border-[#242A3B] bg-white dark:bg-[#151823] lg:backdrop-blur-2xl lg:shadow-2xl lg:dark:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] z-10 transform-gpu">
          
          {/* ================= PANEL 1: VISUAL SHOWCASE (SLIDES LEFT <-> RIGHT) ================= */}
          <motion.div
            initial={false}
            animate={{
              x: isDesktop ? (isSignUp ? "100%" : "0%") : "0%"
            }}
            transition={{
              duration: 0.65,
              ease: [0.16, 1, 0.3, 1]
            }}
            style={{ willChange: "transform" }}
            className={`hidden lg:block absolute top-0 bottom-0 left-0 w-1/2 z-20 h-full overflow-hidden bg-slate-900 dark:bg-[#0F1117] transform-gpu shadow-2xl select-none transition-colors duration-300 ${
              isSignUp
                ? "border-l border-slate-800 dark:border-[#242A3B]"
                : "border-r border-slate-800 dark:border-[#242A3B]"
            }`}
          >
            {/* Grid background & ambient glow */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#242A3B15_1px,transparent_1px),linear-gradient(to_bottom,#242A3B15_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] h-[320px] bg-blue-500/10 rounded-full blur-[90px] pointer-events-none" />

            {/* Seamless cross-fading visuals without unmounting */}
            <div className="relative w-full h-full overflow-hidden">
              {/* Visual 1: Logistics SVG Van */}
              <div
                className={`absolute inset-0 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] transform-gpu ${
                  !isSignUp ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"
                }`}
              >
                <DeliveryVanVisualizer active={!isSignUp} />
              </div>

              {/* Visual 2: Brand Showcase */}
              <div
                className={`absolute inset-0 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] transform-gpu ${
                  isSignUp ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"
                }`}
              >
                <BrandShowcaseVisualizer />
              </div>
            </div>
          </motion.div>

          {/* ================= PANEL 2: AUTHENTICATION FORMS (SLIDES RIGHT <-> LEFT) ================= */}
          <motion.div
            initial={false}
            animate={{
              x: isDesktop ? (isSignUp ? "0%" : "100%") : "0%"
            }}
            transition={{
              duration: 0.65,
              ease: [0.16, 1, 0.3, 1]
            }}
            style={{ willChange: "transform" }}
            className="w-full lg:w-1/2 lg:h-full lg:absolute lg:top-0 lg:bottom-0 lg:left-0 z-10 lg:overflow-y-auto overflow-x-clip flex flex-col items-center justify-start lg:justify-center px-5 pt-6 pb-10 sm:px-8 lg:p-7 xl:p-8 bg-white dark:bg-[#151823] transform-gpu"
          >
            <div className="w-full max-w-[420px] lg:max-w-[380px] lg:my-auto">
              
              {/* Modern Segmented Pill Switcher */}
              <div className="flex items-center p-1 rounded-[6px] bg-slate-100 dark:bg-[#1B2030] border border-slate-200/80 dark:border-[#242A3B] mb-5 lg:mb-3 select-none">
                <button
                  type="button"
                  onClick={() => handleToggleMode(false)}
                  className={`flex-1 py-2.5 lg:py-1.5 px-3 rounded-[4px] text-[13px] lg:text-xs font-bold transition-all duration-200 cursor-pointer relative ${
                    !isSignUp
                      ? "text-white"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  {!isSignUp && (
                    <motion.div
                      layoutId="activeAuthPill"
                      className="absolute inset-0 bg-blue-600 rounded-[4px] shadow-xs"
                      transition={{ type: "spring", stiffness: 500, damping: 35 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center justify-center gap-1.5">
                    Sign In
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleMode(true)}
                  className={`flex-1 py-2.5 lg:py-1.5 px-3 rounded-[4px] text-[13px] lg:text-xs font-bold transition-all duration-200 cursor-pointer relative ${
                    isSignUp
                      ? "text-white"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  {isSignUp && (
                    <motion.div
                      layoutId="activeAuthPill"
                      className="absolute inset-0 bg-blue-600 rounded-[4px] shadow-xs"
                      transition={{ type: "spring", stiffness: 500, damping: 35 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center justify-center gap-1.5">
                    Create Account
                  </span>
                </button>
              </div>

              {/* Hardware-Accelerated Form Carousel (Both forms stay mounted, zero iframe reload) */}
              <div className="relative w-full overflow-x-clip">
                <div
                  className="flex w-[200%] items-start transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] transform-gpu"
                  style={{
                    transform: isSignUp ? "translateX(-50%)" : "translateX(0%)",
                    willChange: "transform"
                  }}
                >
                  {/* ================= SLIDE 1: LOGIN FORM ================= */}
                  <div
                    className={`w-1/2 pr-0 lg:pr-2.5 transition-opacity duration-300 transform-gpu ${
                      !isSignUp ? "opacity-100 h-auto" : "opacity-0 pointer-events-none h-0 overflow-hidden lg:h-auto lg:overflow-visible"
                    }`}
                  >
                    <div className="space-y-4 lg:space-y-3 text-left">
                      {/* Header Title */}
                      <div className="space-y-1">
                        <div className="hidden lg:flex items-center gap-2">
                          <Logo variant="icon" className="h-6 w-6" />
                          <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                            CartNOW Portal
                          </span>
                        </div>
                        <h2 className="text-[26px] lg:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
                          Welcome Back
                        </h2>
                        <p className="text-[13.5px] lg:text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                          Log in to manage orders, wishlists &amp; fast checkout
                        </p>
                      </div>

                      {/* Google OAuth Login Button */}
                      <div className="relative min-h-[44px] w-full flex items-center justify-center overflow-visible py-0.5">
                        {googleLoading && (
                          <div className="absolute inset-0 bg-white/90 dark:bg-[#151823]/90 flex items-center justify-center z-20 rounded-md border border-slate-200 dark:border-[#242A3B]">
                            <Loader2 size={15} className="animate-spin text-blue-600 dark:text-blue-400" />
                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 ml-2">
                              Authenticating Google...
                            </span>
                          </div>
                        )}
                        <GoogleLogin
                          onSuccess={handleGoogleSuccess}
                          onError={() => toast.error("Google Authentication failed")}
                          theme={isDarkMode ? "filled_black" : "outline"}
                          shape="rectangular"
                          size="large"
                          width={googleBtnWidth}
                        />
                      </div>

                      {/* Divider */}
                      <div className="flex items-center gap-3 py-0.5">
                        <div className="flex-1 border-t border-slate-200 dark:border-[#242A3B]" />
                        <span className="text-[10.5px] lg:text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                          Or continue with email
                        </span>
                        <div className="flex-1 border-t border-slate-200 dark:border-[#242A3B]" />
                      </div>

                      {/* Email + Password Form */}
                      <form onSubmit={handleLoginSubmit} className="space-y-3.5 lg:space-y-2.5">
                        {/* Email Input */}
                        <div className="space-y-1.5 lg:space-y-1">
                          <label className="block text-[11px] lg:text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                            Email Address
                          </label>
                          <div className="relative flex items-center">
                            <Mail size={16} className="absolute left-3.5 text-slate-400 dark:text-slate-500 pointer-events-none" />
                            <input
                              type="email"
                              placeholder="name@company.com"
                              value={loginEmail}
                              onChange={(e) => setLoginEmail(e.target.value)}
                              className="w-full rounded-[6px] border border-slate-200 dark:border-[#242A3B] bg-slate-50 dark:bg-[#1B2030] pl-10 pr-3.5 py-3 lg:py-2 text-sm lg:text-xs text-slate-900 dark:text-white outline-none transition duration-200 focus:border-blue-600 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-[#151823] placeholder:text-slate-400 dark:placeholder:text-slate-500"
                              required
                            />
                          </div>
                        </div>

                        {/* Password Input */}
                        <div className="space-y-1.5 lg:space-y-1">
                          <div className="flex items-center justify-between">
                            <label className="block text-[11px] lg:text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                              Password
                            </label>
                            <Link
                              to="/forgot-password"
                              className="text-xs lg:text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
                            >
                              Forgot Password?
                            </Link>
                          </div>
                          <div className="relative flex items-center">
                            <Lock size={16} className="absolute left-3.5 text-slate-400 dark:text-slate-500 pointer-events-none" />
                            <input
                              type={showLoginPassword ? "text" : "password"}
                              placeholder="Enter account password"
                              value={loginPassword}
                              onChange={(e) => setLoginPassword(e.target.value)}
                              className="w-full rounded-[6px] border border-slate-200 dark:border-[#242A3B] bg-slate-50 dark:bg-[#1B2030] pl-10 pr-10 py-3 lg:py-2 text-sm lg:text-xs text-slate-900 dark:text-white outline-none transition duration-200 focus:border-blue-600 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-[#151823] placeholder:text-slate-400 dark:placeholder:text-slate-500"
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowLoginPassword(!showLoginPassword)}
                              className="absolute right-3 text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors p-1 cursor-pointer"
                            >
                              {showLoginPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </div>
                        </div>

                        {/* Remember Me Checkbox */}
                        <div className="flex items-center justify-between pt-0.5">
                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={rememberMe}
                              onChange={(e) => setRememberMe(e.target.checked)}
                              className="h-4 w-4 lg:h-3.5 lg:w-3.5 rounded-sm border-slate-300 dark:border-[#242A3B] bg-slate-100 dark:bg-[#1B2030] text-blue-600 dark:text-blue-500 focus:ring-0 accent-blue-600 dark:accent-blue-500 cursor-pointer"
                            />
                            <span className="text-xs lg:text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                              Remember Me
                            </span>
                          </label>

                          <div className="flex items-center gap-1 text-[11px] lg:text-[9.5px] font-semibold text-emerald-600 dark:text-emerald-400">
                            <ShieldCheck size={13} />
                            <span>SSL Encrypted</span>
                          </div>
                        </div>

                        {/* Submit Button */}
                        <motion.button
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.99 }}
                          type="submit"
                          disabled={loadingSubmit}
                          className="w-full flex items-center justify-center gap-2 rounded-[6px] bg-blue-600 hover:bg-blue-700 py-3.5 lg:py-2.5 text-[13.5px] lg:text-xs font-extrabold uppercase tracking-wider text-white transition duration-200 cursor-pointer shadow-md shadow-blue-600/20 disabled:opacity-75 disabled:cursor-not-allowed"
                        >
                          {loadingSubmit ? (
                            <>
                              <Loader2 size={15} className="animate-spin text-white" />
                              <span>Signing In...</span>
                            </>
                          ) : (
                            <>
                              <span>Sign In</span>
                              <ArrowRight size={15} />
                            </>
                          )}
                        </motion.button>
                      </form>

                      {/* Signup Switch Link */}
                      <p className="text-center text-[13px] lg:text-[11px] text-slate-600 dark:text-slate-400 font-medium pt-0.5">
                        New to CartNOW?
                        <button
                          type="button"
                          onClick={() => handleToggleMode(true)}
                          className="ml-1 font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline cursor-pointer"
                        >
                          Create an Account
                        </button>
                      </p>

                      {/* Partner Access: Seller & Deliveryman Links */}
                      <div className="pt-3 lg:pt-2 border-t border-slate-200 dark:border-[#242A3B]">
                        <div className="flex items-center justify-between mb-2 lg:mb-1.5">
                          <span className="text-[11px] lg:text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Partner Access
                          </span>
                          <span className="text-[11px] lg:text-[10px] text-slate-400 dark:text-slate-500">
                            Looking to partner?
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2.5 lg:gap-2">
                          <a
                            href="https://cartnow-seller.vercel.app/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex items-center gap-2 px-3 py-2.5 lg:px-2.5 lg:py-1.5 rounded-[6px] border border-slate-200 dark:border-[#242A3B] bg-slate-50/80 dark:bg-[#1B2030]/60 hover:border-blue-400 dark:hover:border-blue-500/60 transition-all duration-200 cursor-pointer"
                          >
                            <div className="h-7 w-7 lg:h-6 lg:w-6 rounded-[5px] bg-slate-200/70 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                              <Store size={14} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-xs lg:text-[10.5px] font-bold text-slate-800 dark:text-slate-200 flex items-center justify-between">
                                <span className="truncate">Seller Hub</span>
                                <ExternalLink size={10} className="opacity-40 shrink-0" />
                              </div>
                              <p className="text-[10px] lg:text-[9px] text-slate-500 dark:text-slate-400 truncate">
                                Merchant Login
                              </p>
                            </div>
                          </a>

                          <a
                            href="https://cart-now-deliveryagent.vercel.app/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex items-center gap-2 px-3 py-2.5 lg:px-2.5 lg:py-1.5 rounded-[6px] border border-slate-200 dark:border-[#242A3B] bg-slate-50/80 dark:bg-[#1B2030]/60 hover:border-blue-400 dark:hover:border-blue-500/60 transition-all duration-200 cursor-pointer"
                          >
                            <div className="h-7 w-7 lg:h-6 lg:w-6 rounded-[5px] bg-slate-200/70 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                              <Truck size={14} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-xs lg:text-[10.5px] font-bold text-slate-800 dark:text-slate-200 flex items-center justify-between">
                                <span className="truncate">Delivery Man</span>
                                <ExternalLink size={10} className="opacity-40 shrink-0" />
                              </div>
                              <p className="text-[10px] lg:text-[9px] text-slate-500 dark:text-slate-400 truncate">
                                Rider Portal
                              </p>
                            </div>
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ================= SLIDE 2: SIGNUP FORM ================= */}
                  <div
                    className={`w-1/2 pl-0 lg:pl-2.5 transition-opacity duration-300 transform-gpu ${
                      isSignUp ? "opacity-100 h-auto" : "opacity-0 pointer-events-none h-0 overflow-hidden lg:h-auto lg:overflow-visible"
                    }`}
                  >
                    <div className="space-y-3.5 lg:space-y-2.5 text-left">
                      {/* Header Title */}
                      <div className="space-y-1">
                        <div className="hidden lg:flex items-center gap-2">
                          <Logo variant="icon" className="h-6 w-6" />
                          <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                            CartNOW Portal
                          </span>
                        </div>
                        <h2 className="text-[26px] lg:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
                          Create Account
                        </h2>
                        <p className="text-[13.5px] lg:text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                          Join us for fast ordering &amp; live tracking
                        </p>
                      </div>

                      {/* Google Signup Button */}
                      <div className="relative min-h-[44px] w-full flex items-center justify-center overflow-visible py-0.5">
                        {googleLoading && (
                          <div className="absolute inset-0 bg-white/90 dark:bg-[#151823]/90 flex items-center justify-center z-20 rounded-md border border-slate-200 dark:border-[#242A3B]">
                            <Loader2 size={15} className="animate-spin text-blue-600 dark:text-blue-400" />
                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 ml-2">
                              Connecting Google...
                            </span>
                          </div>
                        )}
                        <GoogleLogin
                          onSuccess={handleGoogleSuccess}
                          onError={() => toast.error("Google registration failed")}
                          theme={isDarkMode ? "filled_black" : "outline"}
                          shape="rectangular"
                          size="large"
                          width={googleBtnWidth}
                        />
                      </div>

                      {/* Divider */}
                      <div className="flex items-center gap-3 py-0.5">
                        <div className="flex-1 border-t border-slate-200 dark:border-[#242A3B]" />
                        <span className="text-[10.5px] lg:text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                          Or register with email
                        </span>
                        <div className="flex-1 border-t border-slate-200 dark:border-[#242A3B]" />
                      </div>

                      {/* Signup Form */}
                      <form onSubmit={handleSignupSubmit} className="space-y-3 lg:space-y-2">
                        {/* Name */}
                        <div className="space-y-1">
                          <label className="block text-[11px] lg:text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                            Full Name
                          </label>
                          <div className="relative flex items-center">
                            <User size={15} className="absolute left-3.5 text-slate-400 dark:text-slate-500 pointer-events-none" />
                            <input
                              type="text"
                              placeholder="John Doe"
                              value={signupName}
                              onChange={(e) => setSignupName(e.target.value)}
                              className="w-full rounded-[6px] border border-slate-200 dark:border-[#242A3B] bg-slate-50 dark:bg-[#1B2030] pl-10 pr-3.5 py-3 lg:py-2 text-sm lg:text-xs text-slate-900 dark:text-white outline-none transition duration-200 focus:border-blue-600 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-[#151823] placeholder:text-slate-400 dark:placeholder:text-slate-500"
                              required
                            />
                          </div>
                        </div>

                        {/* Email */}
                        <div className="space-y-1">
                          <label className="block text-[11px] lg:text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                            Email Address
                          </label>
                          <div className="relative flex items-center">
                            <Mail size={15} className="absolute left-3.5 text-slate-400 dark:text-slate-500 pointer-events-none" />
                            <input
                              type="email"
                              placeholder="name@company.com"
                              value={signupEmail}
                              onChange={(e) => setSignupEmail(e.target.value)}
                              className="w-full rounded-[6px] border border-slate-200 dark:border-[#242A3B] bg-slate-50 dark:bg-[#1B2030] pl-10 pr-3.5 py-3 lg:py-2 text-sm lg:text-xs text-slate-900 dark:text-white outline-none transition duration-200 focus:border-blue-600 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-[#151823] placeholder:text-slate-400 dark:placeholder:text-slate-500"
                              required
                            />
                          </div>
                        </div>

                        {/* Password Field */}
                        <div className="space-y-1">
                          <label className="block text-[11px] lg:text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                            Password
                          </label>
                          <div className="relative flex items-center">
                            <Lock size={15} className="absolute left-3.5 text-slate-400 dark:text-slate-500 pointer-events-none" />
                            <input
                              type={showSignupPassword ? "text" : "password"}
                              placeholder="Create a password"
                              value={signupPassword}
                              onChange={(e) => setSignupPassword(e.target.value)}
                              className="w-full rounded-[6px] border border-slate-200 dark:border-[#242A3B] bg-slate-50 dark:bg-[#1B2030] pl-10 pr-10 py-3 lg:py-2 text-sm lg:text-xs text-slate-900 dark:text-white outline-none transition duration-200 focus:border-blue-600 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-[#151823] placeholder:text-slate-400 dark:placeholder:text-slate-500"
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowSignupPassword(!showSignupPassword)}
                              className="absolute right-3 text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors p-1 cursor-pointer"
                            >
                              {showSignupPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </div>

                          {signupPassword && (
                            <div className="space-y-0.5 pt-0.5">
                              <div className="flex justify-between items-center text-[10.5px] lg:text-[9px] font-bold">
                                <span className="text-slate-500">Strength:</span>
                                <span
                                  className={
                                    passwordStrength.text === "Strong"
                                      ? "text-emerald-500 dark:text-emerald-400"
                                      : passwordStrength.text === "Medium"
                                      ? "text-orange-500 dark:text-orange-400"
                                      : "text-red-500 dark:text-red-400"
                                  }
                                >
                                  {passwordStrength.text}
                                </span>
                              </div>
                              <div className="h-1 w-full bg-slate-200 dark:bg-[#1B2030] rounded-full overflow-hidden">
                                <div
                                  className={`h-full ${passwordStrength.color} transition-all duration-300`}
                                  style={{ width: `${(passwordStrength.score / 5) * 100}%` }}
                                />
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Confirm Password */}
                        <div className="space-y-1">
                          <label className="block text-[11px] lg:text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                            Confirm Password
                          </label>
                          <div className="relative flex items-center">
                            <Lock size={15} className="absolute left-3.5 text-slate-400 dark:text-slate-500 pointer-events-none" />
                            <input
                              type={showSignupConfirmPassword ? "text" : "password"}
                              placeholder="Verify password"
                              value={signupConfirmPassword}
                              onChange={(e) => setSignupConfirmPassword(e.target.value)}
                              className="w-full rounded-[6px] border border-slate-200 dark:border-[#242A3B] bg-slate-50 dark:bg-[#1B2030] pl-10 pr-10 py-3 lg:py-2 text-sm lg:text-xs text-slate-900 dark:text-white outline-none transition duration-200 focus:border-blue-600 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-[#151823] placeholder:text-slate-400 dark:placeholder:text-slate-500"
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowSignupConfirmPassword(!showSignupConfirmPassword)}
                              className="absolute right-3 text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors p-1 cursor-pointer"
                            >
                              {showSignupConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </div>
                        </div>

                        {/* Terms Checkbox */}
                        <div className="flex items-start pt-0.5">
                          <input
                            id="terms"
                            type="checkbox"
                            checked={termsAccepted}
                            onChange={(e) => setTermsAccepted(e.target.checked)}
                            className="mt-0.5 h-4 w-4 lg:h-3.5 lg:w-3.5 rounded-sm border-slate-300 dark:border-[#242A3B] bg-slate-100 dark:bg-[#1B2030] text-blue-600 dark:text-blue-500 focus:ring-0 accent-blue-600 dark:accent-blue-500 cursor-pointer"
                          />
                          <label
                            htmlFor="terms"
                            className="ml-2 block text-xs lg:text-[10px] font-semibold text-slate-600 dark:text-slate-400 select-none cursor-pointer leading-normal"
                          >
                            I accept the{" "}
                            <a href="/terms" className="text-blue-600 dark:text-blue-400 hover:underline">
                              Terms
                            </a>{" "}
                            &amp;{" "}
                            <a href="/privacy" className="text-blue-600 dark:text-blue-400 hover:underline">
                              Privacy Policy
                            </a>
                          </label>
                        </div>

                        {/* Submit Btn */}
                        <motion.button
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.99 }}
                          type="submit"
                          disabled={loadingSubmit}
                          className="w-full flex items-center justify-center gap-2 rounded-[6px] bg-blue-600 hover:bg-blue-700 py-3.5 lg:py-2.5 text-[13.5px] lg:text-xs font-extrabold uppercase tracking-wider text-white transition duration-200 cursor-pointer shadow-md shadow-blue-600/20 disabled:opacity-75"
                        >
                          {loadingSubmit ? (
                            <>
                              <Loader2 size={15} className="animate-spin text-white" />
                              <span>Creating Account...</span>
                            </>
                          ) : (
                            <>
                              <span>Create Account</span>
                              <ArrowRight size={15} />
                            </>
                          )}
                        </motion.button>
                      </form>

                      {/* Login Switch Link */}
                      <p className="text-center text-[13px] lg:text-[11px] text-slate-600 dark:text-slate-400 font-medium pt-0.5">
                        Already have an account?
                        <button
                          type="button"
                          onClick={() => handleToggleMode(false)}
                          className="ml-1 font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline cursor-pointer"
                        >
                          Sign In
                        </button>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </motion.div>

        </div>
      </div>
    </GoogleOAuthProvider>
  );
};

export default Auth;
