import React, { useState, useRef } from "react";
import { X, Mail, Phone, Loader2, CheckCircle, LogIn, Plus, Minus, Info, ChevronUp, ChevronDown, Copy, Check, User } from "lucide-react";
import { useLogin } from "./LoginContext";
import { useLang } from "./LangContext";
import { useWallet } from "./WalletContext";
import { useAdminFinance } from "./AdminFinanceContext";
import { auth, isFirebaseConfigured } from "@/lib/firebase";
import { signInWithPopup, GoogleAuthProvider } from "firebase/auth";

export function LoginModal() {
  const { isLoginOpen, closeLogin, login } = useLogin();
  const { t, lang } = useLang();
  const { createGiftCode } = useWallet();
  const { crmUsers, addCrmUser } = useAdminFinance();
  const [giftCodeGenerated, setGiftCodeGenerated] = useState<string>("");

  const [loginMethod, setLoginMethod] = useState<"email" | "phone">("email");
  const [inputValue, setInputValue] = useState("");
  const [username, setUsername] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");
  const [copied, setCopied] = useState(false);
  const [pendingUserData, setPendingUserData] = useState<any>(null);
  const termsScrollRef = useRef<HTMLDivElement>(null);
  const modalScrollRef = useRef<HTMLDivElement>(null);

  if (!isLoginOpen) return null;


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue || !username || !agreedToTerms) return;
    
    setStatus("loading");
    // Simulate API call
    setTimeout(() => {
      const existingUser = crmUsers.find(u => u.contact === inputValue);
      const newUserData = {
        name: username,
        contact: inputValue,
        method: loginMethod,
        date: new Date().toLocaleDateString()
      };

      if (existingUser) {
        // Log in directly, skip gift
        login("user", { ...newUserData, id: existingUser.id });
        setStatus("idle");
        setInputValue("");
        setUsername("");
        setAgreedToTerms(false);
        setShowTerms(false);
      } else {
        const newCode = "WELCOME";
        setGiftCodeGenerated(newCode);
        setStatus("success");
        setPendingUserData(newUserData);
      }
    }, 1500);
  };

  const handleGoogleLogin = async () => {
    setStatus("loading");
    
    if (isFirebaseConfigured && auth) {
      try {
        const provider = new GoogleAuthProvider();
        const result = await signInWithPopup(auth, provider);
        const user = result.user;
        
        const existingUser = crmUsers.find(u => u.contact === user.email);
        const newUserData = {
          name: user.displayName || user.email?.split("@")[0] || "Google User",
          contact: user.email || "",
          method: "google" as const,
          date: new Date(user.metadata.creationTime || Date.now()).toLocaleDateString(),
          avatar: user.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.uid}`
        };

        if (existingUser) {
          // If returning user, LoginContext listener will handle the session
          // We just need to close the modal
          closeLogin();
          setStatus("idle");
        } else {
          // If new user, show the welcome gift!
          // We won't close the modal yet.
          const newCode = "WELCOME";
          setGiftCodeGenerated(newCode);
          setStatus("success");
          setPendingUserData({ ...newUserData, id: user.uid });
        }
      } catch (error) {
        console.error("Google login failed", error);
        setStatus("idle");
      }
      return;
    }

    // Fallback Mock Behavior
    setTimeout(() => {
      const mockGoogleContact = "google_account@gmail.com";
      const existingUser = crmUsers.find(u => u.contact === mockGoogleContact);
      const newUserData = {
        name: "Google User",
        contact: mockGoogleContact,
        method: "google" as const,
        date: new Date().toLocaleDateString()
      };

      if (existingUser) {
        login("user", { ...newUserData, id: existingUser.id });
        setStatus("idle");
      } else {
        const newCode = "WELCOME";
        setGiftCodeGenerated(newCode);
        setStatus("success");
        setPendingUserData(newUserData);
      }
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={() => status !== "loading" && closeLogin()}
      />

      {status === "success" ? (
        <div className="relative w-full max-w-sm mx-auto flex flex-col items-center justify-end min-h-[450px] animate-in fade-in duration-300 mt-10" style={{ perspective: '1000px' }}>
          
          <style>{`
            @keyframes envFlapOpen {
              0% { transform: rotateX(0deg); z-index: 30; }
              49% { transform: rotateX(90deg); z-index: 30; }
              50% { transform: rotateX(90deg); z-index: 5; }
              100% { transform: rotateX(180deg); z-index: 5; }
            }
            @keyframes envTicketSlide {
              0% { transform: translateY(0); opacity: 0; }
              20% { transform: translateY(0); opacity: 1; }
              100% { transform: translateY(-210px); opacity: 1; }
            }
            .anim-flap {
              animation: envFlapOpen 0.8s forwards ease-in-out 0.2s;
              transform-origin: top;
              transform-style: preserve-3d;
            }
            .anim-ticket {
              animation: envTicketSlide 1.2s forwards cubic-bezier(0.2, 0.8, 0.2, 1) 0.8s;
            }
          `}</style>

          {/* Confetti Decorations */}
          <div className="absolute inset-0 pointer-events-none z-0">
             <div className="absolute top-10 left-4 w-4 h-4 bg-red-500 rotate-12 animate-bounce shadow-sm" style={{ animationDelay: '0.1s' }} />
             <div className="absolute top-4 right-10 w-3 h-3 bg-[var(--c-purple)] rounded-full animate-bounce shadow-sm" style={{ animationDelay: '0.3s' }} />
             <div className="absolute top-20 -right-4 w-5 h-5 bg-[var(--c-lime)] rotate-45 animate-pulse border-2 border-black" />
             <div className="absolute top-1/2 -left-8 w-3 h-6 bg-[var(--c-orange)] -rotate-12 animate-pulse border-2 border-black" />
             <div className="absolute bottom-1/2 -right-6 w-4 h-4 bg-pink-500 rounded-full animate-bounce shadow-sm" style={{ animationDelay: '0.5s' }} />
          </div>

          <div className="relative w-[320px] h-[220px] mt-32">
             {/* BACK OF ENVELOPE (Darker yellow) */}
             <div className="absolute inset-0 bg-[#d99700] border-4 border-black rounded-b-2xl shadow-[8px_8px_0px_#000] z-0" />

             {/* TICKET (Starts inside, slides up) */}
             <div className="absolute left-[5%] right-[5%] bottom-[10px] z-10 anim-ticket opacity-0">
                <div className="w-full bg-[#fffbf0] border-4 border-black rounded-xl p-5 flex flex-col items-center shadow-[0_-5px_15px_rgba(0,0,0,0.1)] relative">
                   {/* Ticket Cutouts */}
                   <div className="absolute -left-4 top-1/2 -translate-y-1/2 w-6 h-6 bg-transparent rounded-full border-r-4 border-black" />
                   <div className="absolute -right-4 top-1/2 -translate-y-1/2 w-6 h-6 bg-transparent rounded-full border-l-4 border-black" />
                   
                   <p className="text-[#b084ff] text-4xl font-black leading-none mb-1 tracking-tighter">20 GEMS</p>
                   <p className="font-black text-xs uppercase opacity-60 mb-4">{t("Welcome Gift", "هدية الترحيب")}</p>
                   
                   <div className="w-full border-t-4 border-dashed border-black/20 pt-4">
                      <div className="bg-white border-4 border-black px-4 py-3 w-full text-center overflow-hidden">
                        <span className="font-black tracking-[0.2em] text-xl md:text-2xl text-black truncate">{giftCodeGenerated}</span>
                      </div>
                   </div>
                </div>
             </div>

             {/* FRONT OF ENVELOPE POCKET */}
             <div className="absolute inset-0 bg-[#ffca28] border-4 border-t-0 border-black rounded-b-2xl z-20 flex flex-col items-center justify-end pb-4 px-4 pointer-events-auto shadow-inner">
                 <div className="absolute top-0 left-0 w-full border-t-4 border-black" />
                 
                 <h3 className="text-xl font-black uppercase mb-1 text-black">
                    {t("You're Eligible!", "أنت مؤهل الآن!")}
                 </h3>
                 <p className="font-bold text-[10px] md:text-xs mb-4 opacity-80 text-black leading-tight text-center">
                    {t("Claim your welcome gift code to get free gems before you start.", "احصل على كود هديتك الترحيبية لجواهر مجانية قبل البدء.")}
                 </p>
                 
                 <button 
                    onClick={() => {
                      navigator.clipboard.writeText(giftCodeGenerated);
                      setCopied(true);
                      setTimeout(() => {
                        setCopied(false);
                        const finalId = `AL-${Math.floor(10000 + Math.random() * 90000)}`;
                        login("user", { ...pendingUserData, id: finalId });
                        addCrmUser({
                          id: finalId,
                          name: pendingUserData.name,
                          contact: pendingUserData.contact,
                          totalPosts: 0,
                          totalPurchases: 0,
                          totalSpent: 0,
                          avgSpending: 0,
                          middlemanUses: 0,
                          rating: "NORMAL",
                          joinDate: pendingUserData.date
                        });
                        setStatus("idle");
                        setPendingUserData(null);
                        setInputValue("");
                        setUsername("");
                        setAgreedToTerms(false);
                        setShowTerms(false);
                      }, 1200);
                    }}
                    className={`w-full py-3 font-black text-sm md:text-base uppercase transition-all flex items-center justify-center gap-2 border-4 border-black ${copied ? 'bg-green-500 text-white translate-y-1 translate-x-1' : 'bg-[var(--c-ink)] text-[var(--c-lime)] shadow-[4px_4px_0px_white] hover:translate-x-1 hover:translate-y-1 hover:shadow-none'}`}
                 >
                    {copied ? <CheckCircle className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                    {copied ? t("Claimed!", "تم الحصول عليها!") : t("Claim Voucher", "الحصول على القسيمة")}
                 </button>
                 
                 <button
                    onClick={() => {
                      const finalId = `AL-${Math.floor(10000 + Math.random() * 90000)}`;
                      login("user", { ...pendingUserData, id: finalId });
                      addCrmUser({
                        id: finalId,
                        name: pendingUserData.name,
                        contact: pendingUserData.contact,
                        totalPosts: 0,
                        totalPurchases: 0,
                        totalSpent: 0,
                        avgSpending: 0,
                        middlemanUses: 0,
                        rating: "NORMAL",
                        joinDate: pendingUserData.date
                      });
                      setStatus("idle");
                      setPendingUserData(null);
                      setInputValue("");
                      setUsername("");
                      setAgreedToTerms(false);
                      setShowTerms(false);
                    }}
                    className="mt-3 text-[10px] md:text-xs font-black uppercase opacity-60 hover:opacity-100 hover:text-red-600 transition-colors text-black"
                 >
                    {t("Skip for now", "تخطي الآن")}
                 </button>
             </div>

             {/* ENVELOPE FLAP */}
             <div className="absolute top-0 left-0 w-full h-[120px] bg-[#ffca28] border-4 border-black rounded-b-full z-30 anim-flap pointer-events-none flex flex-col items-center justify-end pb-2">
                <div className="w-10 h-10 rounded-full border-4 border-black bg-red-500 flex items-center justify-center mb-1 shadow-sm">
                   <div className="w-4 h-4 bg-white rounded-full opacity-30" />
                </div>
             </div>
          </div>
        </div>
      ) : (
        <div className="relative w-full max-w-md mx-auto animate-in fade-in zoom-in duration-300">
          {/* Shadow */}
          <div className="absolute inset-0 bg-[var(--c-orange)] translate-x-3 translate-y-3 border-4 border-[var(--c-ink)]" />

          <div className="relative border-4 border-[var(--c-ink)] p-6 md:p-8" style={{ backgroundColor: "var(--c-bg)", color: "var(--c-ink)" }}>
            {/* Close */}
            {status !== "loading" && (
              <button
                onClick={closeLogin}
                className="absolute top-4 left-4 w-10 h-10 border-4 border-[var(--c-ink)] flex items-center justify-center bg-white hover:bg-[var(--c-ink)] hover:text-[var(--c-bg)] transition-colors z-[60] shadow-[3px_3px_0px_#000]"
              >
                <X className="w-5 h-5" />
              </button>
            )}

            <div 
              ref={modalScrollRef}
              data-lenis-prevent
              className="max-h-[70vh] py-4 overflow-y-auto scroll-smooth touch-pan-y pointer-events-auto custom-scrollbar pr-2"
            >
              <div className="mb-6 mt-4">
                <h3 className="text-4xl font-black uppercase mb-2 leading-none">
                  <span className="font-marker text-[var(--c-purple)]">{t("LOG IN", "تسجيل")}</span><br />
                  {t("TO YOUR ACCOUNT", "الدخول")}
                </h3>
                <p className="text-sm font-bold uppercase tracking-widest opacity-50">
                  {t("Access your orders and favorites", "الوصول لطلباتك ومفضلتك")}
                </p>
              </div>

              <div className="space-y-6">
                {/* Unified Access Area */}
                <div className="space-y-3">
                  {/* Social Login */}
                  <button 
                    onClick={handleGoogleLogin}
                    disabled={status === "loading"}
                    className="w-full flex items-center justify-center gap-3 border-4 border-[var(--c-ink)] px-4 py-3 text-sm font-black uppercase hover:bg-black/10 transition-all font-bold"
                  >
                    {status === "loading" ? (
                       <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
                        {t("Continue with Google", "المتابعة باستخدام جوجل")}
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => login("guest")}
                    disabled={status === "loading"}
                    className="w-full border-4 border-[var(--c-ink)] bg-[var(--c-lime)] px-6 py-4 text-sm font-black uppercase flex items-center justify-center gap-2 hover:bg-black hover:text-[var(--c-lime)] transition-all shadow-[6px_6px_0px_var(--c-ink)] active:translate-x-1 active:translate-y-1 active:shadow-none"
                  >
                    <User className="w-4 h-4" /> {t("Continue as Guest", "المتابعة كضيف")}
                  </button>
                </div>

                <div className="relative flex items-center justify-center">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t-2 border-[var(--c-ink)] opacity-20"></div>
                  </div>
                  <span className="relative px-4 text-xs font-black uppercase tracking-widest" style={{ backgroundColor: "var(--c-bg)" }}>
                    {t("OR USE EMAIL/PHONE", "أو استخدم البريد/الهاتف")}
                  </span>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Tabs */}
                  <div className="flex border-4 border-[var(--c-ink)] p-1 bg-[var(--c-ink)]/5">
                    <button
                      type="button"
                      onClick={() => setLoginMethod("email")}
                      className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-black uppercase transition-colors ${loginMethod === "email" ? "bg-[var(--c-ink)] text-[var(--c-bg)]" : "hover:bg-[var(--c-ink)]/10"}`}
                    >
                      <Mail className="w-4 h-4" /> {t("Email", "بريد إلكتروني")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setLoginMethod("phone")}
                      className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-black uppercase transition-colors ${loginMethod === "phone" ? "bg-[var(--c-ink)] text-[var(--c-bg)]" : "hover:bg-[var(--c-ink)]/10"}`}
                    >
                      <Phone className="w-4 h-4" /> {t("Phone", "رقم الهاتف")}
                    </button>
                  </div>

                  {/* Username Input */}
                  <div>
                    <label className="block text-sm font-black uppercase mb-1">
                      {t("Username", "اسم المستخدم")} *
                    </label>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder={t("Enter your username", "أدخل اسم المستخدم")}
                      className={`w-full border-4 border-[var(--c-ink)] px-4 py-3 text-lg font-bold bg-transparent focus:outline-none focus:border-[var(--c-orange)] transition-colors ${lang === "ar" ? "text-right" : "text-left"}`}
                      disabled={status === "loading"}
                      required
                    />
                  </div>

                  {/* Input */}
                  <div>
                    <label className="block text-sm font-black uppercase mb-1">
                      {loginMethod === "email" ? t("Email Address", "البريد الإلكتروني") : t("Phone Number", "رقم الهاتف")} *
                    </label>
                    <input
                      type={loginMethod === "email" ? "email" : "tel"}
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      placeholder={loginMethod === "email" ? t("Enter your email", "أدخل بريدك الإلكتروني") : t("Enter your phone", "أدخل رقم الهاتف")}
                      className={`w-full border-4 border-[var(--c-ink)] px-4 py-3 text-lg font-bold bg-transparent focus:outline-none focus:border-[var(--c-orange)] transition-colors ${lang === "ar" ? "text-right" : "text-left"}`}
                      disabled={status === "loading"}
                      required
                    />
                  </div>

                  <div className="flex items-start gap-3 mt-4">
                    <button
                      type="button"
                      onClick={() => setAgreedToTerms(!agreedToTerms)}
                      className={`mt-1 shrink-0 w-6 h-6 border-4 border-[var(--c-ink)] flex items-center justify-center transition-colors ${agreedToTerms ? "bg-[var(--c-ink)] text-[var(--c-bg)]" : "bg-transparent"}`}
                    >
                      {agreedToTerms && <Check className="w-4 h-4" />}
                    </button>
                    <div className="text-xs font-bold leading-tight">
                      {lang === "ar" ? (
                        <>أوافق على <button type="button" onClick={() => setShowTerms(!showTerms)} className="underline font-black hover:text-[var(--c-orange)]">شروط الخدمة وسياسة الخصوصية</button></>
                      ) : (
                        <>I agree to the <button type="button" onClick={() => setShowTerms(!showTerms)} className="underline font-black hover:text-[var(--c-orange)]">Terms of Service & Privacy Policy</button></>
                      )}
                    </div>
                  </div>

                  {showTerms && (
                    <div className="bg-black/5 border-4 border-[var(--c-ink)] p-4 text-xs font-bold h-32 overflow-y-auto custom-scrollbar">
                      <p className="mb-2">1. All sales are final. No refunds on digital goods.</p>
                      <p className="mb-2">2. Accounts involved in fraudulent activity will be banned.</p>
                      <p className="mb-2">3. We process data according to international privacy laws.</p>
                      <p>4. Delivery times may vary during peak hours.</p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={status === "loading" || !inputValue || !username || !agreedToTerms}
                    className={`w-full bg-[var(--c-ink)] text-[var(--c-bg)] px-6 py-4 text-lg font-black uppercase flex items-center justify-center gap-2 transition-all ${
                      status === "loading" || !inputValue || !username || !agreedToTerms 
                        ? "opacity-40 cursor-not-allowed" 
                        : "hover:opacity-90 hover:shadow-[4px_4px_0px_var(--c-orange)] hover:translate-x-[-2px] hover:translate-y-[-2px]"
                    }`}
                  >
                    {status === "loading" ? (
                      <Loader2 className="w-6 h-6 animate-spin" />
                    ) : (
                      <>
                        <LogIn className="w-5 h-5" /> {t("Log In", "تسجيل الدخول")}
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

}
