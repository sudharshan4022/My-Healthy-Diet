import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Mail,
  Phone,
  User,
  Lock,
  Sparkles,
  ArrowLeft,
  CheckCircle,
  KeyRound,
  Eye,
  EyeOff,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  X,
  ShieldCheck,
  ArrowRight,
  RefreshCw
} from "lucide-react";

interface LoginScreenProps {
  onSuccess: () => void;
}

type AuthView = "login" | "register";

export default function LoginScreen({ onSuccess }: LoginScreenProps) {
  const [view, setView] = useState<AuthView>("login");
  
  // Login fields
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  
  // Registration fields
  const [regUserId, setRegUserId] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regMobile, setRegMobile] = useState("");
  const [regPassword, setRegPassword] = useState("");
  
  // Forgot Password Modal States
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState<"request" | "verify" | "success">("request");
  const [forgotMethod, setForgotMethod] = useState<"email" | "mobile">("email");
  const [forgotTarget, setForgotTarget] = useState("");
  const [forgotOtp, setForgotOtp] = useState("");
  const [forgotNewPassword, setForgotNewPassword] = useState("");
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState("");
  const [forgotOtpSentTo, setForgotOtpSentTo] = useState("");
  const [forgotCountdown, setForgotCountdown] = useState(60);
  const [showForgotNewPassword, setShowForgotNewPassword] = useState(false);

  // Alerts and UI states
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Forgot password specific alerts
  const [forgotError, setForgotError] = useState<string | null>(null);
  const [forgotSuccess, setForgotSuccess] = useState<string | null>(null);
  const [isForgotSubmitting, setIsForgotSubmitting] = useState(false);

  // Auto-detect identifier type for cool visual feedback on login screen
  const getIdentifierIcon = () => {
    if (!identifier) return <User className="w-4 h-4 text-slate-400" />;
    if (identifier.includes("@") || identifier.endsWith(".com")) {
      return <Mail className="w-4 h-4 text-emerald-400" />;
    }
    if (/^\+?[0-9]{4,15}$/.test(identifier.replace(/[\s-]/g, ""))) {
      return <Phone className="w-4 h-4 text-indigo-400" />;
    }
    return <User className="w-4 h-4 text-amber-400" />;
  };

  const getIdentifierPlaceholder = () => {
    return "Enter Email, Mobile, or User ID";
  };

  // OTP Countdown timer for Forgot Password modal
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isForgotModalOpen && forgotStep === "verify" && forgotCountdown > 0) {
      timer = setTimeout(() => setForgotCountdown(forgotCountdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [isForgotModalOpen, forgotStep, forgotCountdown]);

  // Handle Login submission
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!identifier.trim()) {
      setError("Please enter your Email, Mobile Number, or User ID.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setIsSubmitting(true);
    // Simulate authentication
    setTimeout(() => {
      setIsSubmitting(false);
      localStorage.setItem("my_health_profile_identifier", identifier);
      onSuccess();
    }, 1200);
  };

  // Handle Registration submission
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!regUserId.trim()) {
      setError("User ID is required.");
      return;
    }
    if (!regEmail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!regMobile.trim()) {
      setError("Mobile number is required.");
      return;
    }
    if (regPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSuccess("Account registered successfully! You can now log in.");
      setIdentifier(regUserId);
      setView("login");
    }, 1250);
  };

  // Handle triggering forgot password modal
  const openForgotModal = () => {
    setForgotStep("request");
    setForgotTarget("");
    setForgotOtp("");
    setForgotNewPassword("");
    setForgotConfirmPassword("");
    setForgotError(null);
    setForgotSuccess(null);
    setIsForgotModalOpen(true);
  };

  // Handle sending verification OTP simulation inside modal
  const handleModalSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError(null);
    setForgotSuccess(null);

    if (!forgotTarget.trim()) {
      setForgotError(`Please enter your registered ${forgotMethod === "email" ? "Email" : "Mobile number"}.`);
      return;
    }

    if (forgotMethod === "email" && !forgotTarget.includes("@")) {
      setForgotError("Please enter a valid email address.");
      return;
    }

    setIsForgotSubmitting(true);
    setTimeout(() => {
      setIsForgotSubmitting(false);
      setForgotOtpSentTo(forgotTarget);
      setForgotCountdown(60);
      setForgotStep("verify");
      setForgotSuccess(`A secure 6-digit verification code has been dispatched to ${forgotTarget}`);
    }, 1500);
  };

  // Handle verification and resetting password inside modal
  const handleModalResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError(null);

    if (forgotOtp.length < 4) {
      setForgotError("Please enter the verification OTP sent to your device.");
      return;
    }
    if (forgotNewPassword.length < 6) {
      setForgotError("New password must be at least 6 characters.");
      return;
    }
    if (forgotNewPassword !== forgotConfirmPassword) {
      setForgotError("Passwords do not match.");
      return;
    }

    setIsForgotSubmitting(true);
    setTimeout(() => {
      setIsForgotSubmitting(false);
      setForgotStep("success");
      setForgotSuccess("Your password has been successfully reset!");
    }, 1600);
  };

  return (
    <div className="relative w-full max-w-md" id="auth-main-wrapper">
      {/* Primary Login Card */}
      <div className="w-full bg-slate-950 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-6 relative overflow-hidden shadow-2xl" id="custom-login-container">
        {/* Visual background ambient lights */}
        <div className="absolute -top-16 -left-16 w-36 h-36 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-16 -right-16 w-36 h-36 bg-indigo-500/10 rounded-full blur-3xl" />

        {/* Header section */}
        <div className="text-center relative z-10">
          <div className="w-14 h-14 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-center mx-auto text-emerald-400 shadow-inner">
            <Sparkles className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight mt-4" id="login-title">
            {view === "login" ? "Sign In" : "Create Account"}
          </h2>
          <p className="text-xs text-slate-400 mt-1.5 leading-normal">
            {view === "login" 
              ? "Access your personalized diet charts & adaptive fitness planners" 
              : "Register your secure biometrics credentials offline"}
          </p>
        </div>

        {/* Alerts & Messages */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-2xl flex items-start gap-2 text-rose-300 text-xs font-semibold"
              id="login-error-alert"
            >
              <AlertCircle className="w-4.5 h-4.5 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </motion.div>
          )}

          {success && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-start gap-2 text-emerald-300 text-xs font-semibold"
              id="login-success-alert"
            >
              <CheckCircle2 className="w-4.5 h-4.5 text-emerald-400 shrink-0 mt-0.5" />
              <span>{success}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* LOGIN FORM */}
        {view === "login" && (
          <form onSubmit={handleLoginSubmit} className="space-y-4 relative z-10" id="login-form">
            <div className="space-y-2">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Identifier (Email / Mobile / User ID)
              </label>
              <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-xl px-3 py-3 transition-colors focus-within:border-emerald-500">
                {getIdentifierIcon()}
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={getIdentifierPlaceholder()}
                  className="w-full bg-transparent text-sm font-semibold text-white focus:outline-none placeholder-slate-500"
                  id="login-identifier-input"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Password
                </label>
                <button
                  type="button"
                  onClick={openForgotModal}
                  className="text-[10px] font-black text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer flex items-center gap-1"
                  id="forgot-password-link"
                >
                  <KeyRound className="w-3 h-3" />
                  Forgot Password?
                </button>
              </div>
              
              <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-xl px-3 py-3 transition-colors focus-within:border-emerald-500">
                <Lock className="w-4 h-4 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter secure password"
                  className="w-full bg-transparent text-sm font-semibold text-white focus:outline-none placeholder-slate-500"
                  id="login-password-input"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="p-0.5 text-slate-400 hover:text-white cursor-pointer"
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 mt-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold rounded-xl transition-all shadow-md shadow-emerald-500/10 flex items-center justify-center gap-2 cursor-pointer text-xs uppercase tracking-wider disabled:opacity-50"
              id="login-submit-button"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Verifying Credentials...</span>
                </>
              ) : (
                "Sign In & Connect"
              )}
            </button>

            <div className="text-center pt-2">
              <span className="text-xs text-slate-400">Don't have an account? </span>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setSuccess(null);
                  setView("register");
                }}
                className="text-xs font-bold text-emerald-400 hover:text-emerald-300 cursor-pointer underline"
                id="goto-register-btn"
              >
                Sign Up Free
              </button>
            </div>
          </form>
        )}

        {/* REGISTER FORM */}
        {view === "register" && (
          <form onSubmit={handleRegisterSubmit} className="space-y-4 relative z-10" id="register-form">
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Create Unique User ID
              </label>
              <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 transition-colors focus-within:border-emerald-500">
                <User className="w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={regUserId}
                  onChange={(e) => setRegUserId(e.target.value)}
                  placeholder="e.g. healthy_diet_99"
                  className="w-full bg-transparent text-xs font-semibold text-white focus:outline-none placeholder-slate-600"
                  id="register-userid-input"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Email Address
              </label>
              <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 transition-colors focus-within:border-emerald-500">
                <Mail className="w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className="w-full bg-transparent text-xs font-semibold text-white focus:outline-none placeholder-slate-600"
                  id="register-email-input"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Mobile Number
              </label>
              <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 transition-colors focus-within:border-emerald-500">
                <Phone className="w-4 h-4 text-slate-400" />
                <input
                  type="tel"
                  required
                  value={regMobile}
                  onChange={(e) => setRegMobile(e.target.value)}
                  placeholder="e.g. +91 98765 43210"
                  className="w-full bg-transparent text-xs font-semibold text-white focus:outline-none placeholder-slate-600"
                  id="register-mobile-input"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Password
              </label>
              <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 transition-colors focus-within:border-emerald-500">
                <Lock className="w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full bg-transparent text-xs font-semibold text-white focus:outline-none placeholder-slate-600"
                  id="register-password-input"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 mt-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold rounded-xl transition-all shadow-md shadow-emerald-500/10 flex items-center justify-center gap-2 cursor-pointer text-xs uppercase tracking-wider disabled:opacity-50"
              id="register-submit-button"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Provisioning Account...</span>
                </>
              ) : (
                "Register Account"
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setError(null);
                setSuccess(null);
                setView("login");
              }}
              className="w-full py-2.5 text-xs text-slate-400 hover:text-white flex items-center justify-center gap-1 cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Login</span>
            </button>
          </form>
        )}

        {/* Footer info */}
        <div className="border-t border-slate-900/60 pt-4 text-center">
          <p className="text-[10px] text-slate-500 font-bold tracking-wider flex items-center justify-center gap-1.5 uppercase">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Secure Biometric Gateway Activated</span>
          </p>
        </div>
      </div>

      {/* DEDICATED FORGOT PASSWORD OVERLAY MODAL */}
      <AnimatePresence>
        {isForgotModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" id="forgot-password-modal-container">
            {/* Dark glass backdrop filter */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsForgotModalOpen(false)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
              id="forgot-modal-backdrop"
            />

            {/* Modal Body Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 space-y-6 relative overflow-hidden shadow-2xl z-10"
              id="forgot-modal-card"
            >
              {/* Close Button */}
              <button
                onClick={() => setIsForgotModalOpen(false)}
                className="absolute top-5 right-5 text-slate-400 hover:text-white bg-slate-800/50 hover:bg-slate-800 p-1.5 rounded-full transition-all cursor-pointer"
                aria-label="Close modal"
                id="close-forgot-modal"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Step indicator pipeline */}
              <div className="flex items-center gap-2 border-b border-slate-800 pb-4">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black ${
                  forgotStep === "request" 
                    ? "bg-emerald-500 text-slate-950" 
                    : "bg-emerald-950 text-emerald-400"
                }`}>
                  1
                </div>
                <div className="h-0.5 bg-slate-800 flex-1" />
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black ${
                  forgotStep === "verify" 
                    ? "bg-emerald-500 text-slate-950" 
                    : forgotStep === "success" 
                    ? "bg-emerald-950 text-emerald-400" 
                    : "bg-slate-800 text-slate-500"
                }`}>
                  2
                </div>
                <div className="h-0.5 bg-slate-800 flex-1" />
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black ${
                  forgotStep === "success" 
                    ? "bg-emerald-500 text-slate-950" 
                    : "bg-slate-800 text-slate-500"
                }`}>
                  3
                </div>
              </div>

              {/* Modal header labels */}
              <div className="text-center">
                <h3 className="text-lg font-black text-white tracking-tight">
                  {forgotStep === "request" && "Password Recovery Option"}
                  {forgotStep === "verify" && "Verify Secure Token"}
                  {forgotStep === "success" && "Password Reset Successful!"}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {forgotStep === "request" && "Choose a destination below to dispatch your security verification OTP."}
                  {forgotStep === "verify" && `Enter the simulation key sent to your contact point.`}
                  {forgotStep === "success" && "Your credentials have been successfully updated in our database."}
                </p>
              </div>

              {/* Modal Alert Box */}
              <AnimatePresence mode="wait">
                {forgotError && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-start gap-2 text-rose-300 text-xs"
                    id="forgot-modal-error"
                  >
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>{forgotError}</span>
                  </motion.div>
                )}

                {forgotSuccess && (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-start gap-2 text-emerald-300 text-xs"
                    id="forgot-modal-success"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{forgotSuccess}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* STEP 1: INPUT DESTINATION (EMAIL/MOBILE) */}
              {forgotStep === "request" && (
                <form onSubmit={handleModalSendOtp} className="space-y-4" id="forgot-step1-form">
                  <div className="space-y-2">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      OTP Destination Channel
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setForgotMethod("email");
                          setForgotTarget("");
                          setForgotError(null);
                        }}
                        className={`p-3 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                          forgotMethod === "email"
                            ? "border-emerald-500 bg-emerald-500/5 text-emerald-400"
                            : "border-slate-850 bg-slate-900/40 text-slate-400 hover:text-slate-200 hover:border-slate-800"
                        }`}
                        id="modal-choose-email"
                      >
                        <Mail className="w-4 h-4" />
                        <span className="text-[10px] font-bold">Email Address</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setForgotMethod("mobile");
                          setForgotTarget("");
                          setForgotError(null);
                        }}
                        className={`p-3 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1 ${
                          forgotMethod === "mobile"
                            ? "border-emerald-500 bg-emerald-500/5 text-emerald-400"
                            : "border-slate-850 bg-slate-900/40 text-slate-400 hover:text-slate-200 hover:border-slate-800"
                        }`}
                        id="modal-choose-mobile"
                      >
                        <Smartphone className="w-4 h-4" />
                        <span className="text-[10px] font-bold">Mobile Phone</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      {forgotMethod === "email" ? "Registered Email Address" : "Registered Mobile Number"}
                    </label>
                    <div className="flex items-center gap-3 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 transition-colors focus-within:border-emerald-500">
                      {forgotMethod === "email" ? (
                        <Mail className="w-4 h-4 text-slate-400" />
                      ) : (
                        <Phone className="w-4 h-4 text-slate-400" />
                      )}
                      <input
                        type={forgotMethod === "email" ? "email" : "text"}
                        required
                        value={forgotTarget}
                        onChange={(e) => setForgotTarget(e.target.value)}
                        placeholder={forgotMethod === "email" ? "Enter your email (e.g. user@domain.com)" : "Enter mobile number"}
                        className="w-full bg-transparent text-xs font-semibold text-white focus:outline-none placeholder-slate-600"
                        id="modal-target-input"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isForgotSubmitting}
                    className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer text-xs uppercase tracking-wider disabled:opacity-50"
                    id="modal-send-otp-btn"
                  >
                    {isForgotSubmitting ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Sending secure OTP...</span>
                      </>
                    ) : (
                      <>
                        <span>Generate & Dispatch OTP</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              )}

              {/* STEP 2: VERIFICATION & RESET PASSWORD */}
              {forgotStep === "verify" && (
                <form onSubmit={handleModalResetSubmit} className="space-y-4" id="forgot-step2-form">
                  <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-center text-xs">
                    <p className="text-slate-300">
                      Dispatched OTP to <strong className="text-emerald-400 font-mono">{forgotOtpSentTo}</strong>
                    </p>
                    <p className="text-[10px] text-emerald-400/80 font-bold font-mono mt-1">
                      [Simulation Code: enter any 6 digits (e.g., 123456)]
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        Enter 6-Digit Verification OTP
                      </label>
                      <span className="text-[9px] font-mono font-bold text-slate-500">
                        {forgotCountdown > 0 ? `Resend code in ${forgotCountdown}s` : "Code expired?"}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 transition-colors focus-within:border-emerald-500">
                      <KeyRound className="w-4 h-4 text-emerald-400" />
                      <input
                        type="text"
                        maxLength={6}
                        required
                        value={forgotOtp}
                        onChange={(e) => setForgotOtp(e.target.value.replace(/[^0-9]/g, ""))}
                        placeholder="e.g. 123456"
                        className="w-full bg-transparent text-xs font-bold tracking-widest text-white focus:outline-none placeholder-slate-600"
                        id="modal-otp-input"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Create New Password
                    </label>
                    <div className="flex items-center gap-3 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 transition-colors focus-within:border-emerald-500">
                      <Lock className="w-4 h-4 text-slate-400" />
                      <input
                        type={showForgotNewPassword ? "text" : "password"}
                        required
                        value={forgotNewPassword}
                        onChange={(e) => setForgotNewPassword(e.target.value)}
                        placeholder="At least 6 characters"
                        className="w-full bg-transparent text-xs font-semibold text-white focus:outline-none placeholder-slate-600"
                        id="modal-new-pass"
                      />
                      <button
                        type="button"
                        onClick={() => setShowForgotNewPassword(!showForgotNewPassword)}
                        className="text-slate-400 hover:text-white"
                      >
                        {showForgotNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Confirm New Password
                    </label>
                    <div className="flex items-center gap-3 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 transition-colors focus-within:border-emerald-500">
                      <Lock className="w-4 h-4 text-slate-400" />
                      <input
                        type="password"
                        required
                        value={forgotConfirmPassword}
                        onChange={(e) => setForgotConfirmPassword(e.target.value)}
                        placeholder="Retype password"
                        className="w-full bg-transparent text-xs font-semibold text-white focus:outline-none placeholder-slate-600"
                        id="modal-confirm-pass"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isForgotSubmitting}
                    className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer text-xs uppercase tracking-wider disabled:opacity-50"
                    id="modal-reset-submit-btn"
                  >
                    {isForgotSubmitting ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Resetting password vault...</span>
                      </>
                    ) : (
                      "Verify Code & Reset Password"
                    )}
                  </button>

                  {/* Resend simulated code controls */}
                  <div className="flex justify-between items-center text-[11px] pt-1.5 text-slate-400 font-semibold">
                    <button
                      type="button"
                      disabled={forgotCountdown > 0}
                      onClick={() => {
                        setForgotCountdown(60);
                        setForgotSuccess("A new 6-digit OTP security key was transmitted!");
                      }}
                      className="text-emerald-400 disabled:text-slate-600 cursor-pointer disabled:cursor-not-allowed"
                    >
                      Resend OTP code
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setForgotStep("request");
                        setForgotError(null);
                        setForgotSuccess(null);
                      }}
                      className="hover:text-white"
                    >
                      Change Contact Info
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 3: RESET PASSWORD SUCCESS */}
              {forgotStep === "success" && (
                <div className="space-y-6 text-center" id="forgot-step3-form">
                  <div className="w-16 h-16 bg-emerald-500/15 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto text-emerald-400 animate-bounce">
                    <CheckCircle className="w-8 h-8" />
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm text-slate-300 font-medium">
                      Your security passcode was safely modified. Log in with your new credentials on the next view.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setIsForgotModalOpen(false);
                      // Auto populate email input with whatever reset target was if it matches format
                      if (forgotMethod === "email" && forgotTarget.includes("@")) {
                        setIdentifier(forgotTarget);
                      }
                    }}
                    className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold rounded-xl transition-all shadow-md cursor-pointer text-xs uppercase tracking-wider"
                    id="modal-close-success-btn"
                  >
                    Return to Login Page
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
