import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck, Zap, Headphones, Star, X, Send, Info, CreditCard, Clock, CheckCircle, Plus, Minus, Languages, Loader2, ChevronUp, ChevronDown, HelpCircle, ImagePlus, LogIn, Flame, Trophy, Sparkles, Crown, Image as ImageIcon, Gamepad2 } from "lucide-react";
import { SiteLogo } from "@/components/ControlledChaos/SiteLogo";
import { useGames } from "@/components/ControlledChaos/GamesContext";
import { useSettings } from "@/components/ControlledChaos/SettingsContext";

import { GlobalStyles } from "@/components/ControlledChaos/GlobalStyles";
import { BrutalButton } from "@/components/ControlledChaos/BrutalButton";
import { useLang } from "@/components/ControlledChaos/LangContext";
import { useLogin } from "@/components/ControlledChaos/LoginContext";
import { useOrders } from "@/components/ControlledChaos/OrderContext";
import { VideoTutorialModal } from "@/components/ControlledChaos/VideoTutorialModal";
import { useWallet } from "@/components/ControlledChaos/WalletContext";
import { useMonthlyStore } from "@/components/ControlledChaos/MonthlyStoreContext";
import { GemIcon } from "@/components/ControlledChaos/GemIcon";
import { formatGems } from "@/lib/utils";
import { UserOrderChatModal } from "@/components/ControlledChaos/UserOrderChatModal";
import { MessageSquare, Tag, Menu } from "lucide-react";
import { NavDropdown } from "@/components/ControlledChaos/NavDropdown";
import { useCoupons, Coupon } from "@/components/ControlledChaos/CouponContext";

const PKG_IMAGES = [
  "https://images.unsplash.com/photo-1621761191319-c6fb62004040?w=400&q=80", 
  "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=400&q=80", 
  "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&q=80", 
  "https://images.unsplash.com/photo-1633356122102-3fe601e05bd2?w=400&q=80", 
  "https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?w=400&q=80", 
  "https://images.unsplash.com/photo-1635322966219-b75ed372eb01?w=400&q=80", 
];

const DEFAULT_FIELD_CONFIG = {
  fields: [
    { key: "playerId", label: "Player ID", placeholder: "أدخل ID الخاص بك", required: true },
  ],
  chargingInfo: ["يتم الشحن مباشرة بعد تأكيد الدفع"],
  chargingMethod: "Vodafone Cash / InstaPay",
  deliveryTime: "10 - 30 دقيقة",
};

export function slugify(name: string) {
  if (!name) return "";
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, "-") // Matches Unicode letters and numbers
    .replace(/(^-|-$)/g, "");
}

export default function GameDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { games } = useGames();
  const { settings } = useSettings();

  // Find by slugified name OR by direct ID (fallback)
  const game = games.find((g) => slugify(g.name) === slug || g.id === slug);
  const { savedAccounts, isLoggedIn, userData, openLogin } = useLogin();
  const { addOrder, addChatMessage } = useOrders();
  const { balance, spendGems } = useWallet();
  const { status: monthlyStatus, discount: monthlyDiscount, activeGames: monthlyActiveGames, selectedGameId: monthlySelectedGameId } = useMonthlyStore();
  // Only apply monthly discount to the specific game the user selected
  const isMonthlyActive = monthlyStatus === 'confirmed' && (
    monthlySelectedGameId === game?.id ||
    monthlySelectedGameId === slugify(game?.name || '')
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPkg, setSelectedPkg] = useState<any | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [playerName, setPlayerName] = useState("");
  const [showInfo, setShowInfo] = useState(false);
  const { lang, toggleLang, t } = useLang();
  const [paymentMethod, setPaymentMethod] = useState(settings.paymentAccounts[0]?.id || "other");
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const [quantity, setQuantity] = useState(1);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);
  const [senderValue, setSenderValue] = useState("");
  const MAX_QUANTITY = 22;
  const checkoutScrollRef = React.useRef<HTMLDivElement>(null);

  const [orderCheck, setOrderCheck] = useState<{isOpen: boolean, step: "checking"|"success", orderId: string}>({
    isOpen: false,
    step: "checking",
    orderId: ""
  });
  
  const [checkoutStep, setCheckoutStep] = useState(1);
  const [transferProof, setTransferProof] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [chatOrderId, setChatOrderId] = useState<string | null>(null);

  const [isOtherModalOpen, setIsOtherModalOpen] = useState(false);
  const [otherCountry, setOtherCountry] = useState("");
  const [otherCountryCode, setOtherCountryCode] = useState("");
  const [otherMethod, setOtherMethod] = useState("");
  const [otherMethodInput, setOtherMethodInput] = useState("");
  const [isCountryDropdownOpen, setIsCountryDropdownOpen] = useState(false);
  const [isSuggestionsOpen, setIsSuggestionsOpen] = useState(false);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { validateCoupon } = useCoupons();
  const [couponCodeInput, setCouponCodeInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState("");

  const [showGemWarning, setShowGemWarning] = useState(false);
  const [missingGems, setMissingGems] = useState(0);

  if (!game) {
    return (
      <>
        <GlobalStyles />
        <div className="min-h-screen flex flex-col items-center justify-center" style={{ backgroundColor: "var(--c-bg)", color: "var(--c-ink)" }}>
          <h1 className="text-6xl font-black uppercase mb-4">Game Not Found</h1>
          <Link to="/games">
            <BrutalButton>Back to Games</BrutalButton>
          </Link>
        </div>
      </>
    );
  }

  const gameSavedAccounts = savedAccounts.filter(acc => 
    acc.game.toLowerCase() === game.name.toLowerCase()
  );

  const fieldConfig = game.fieldConfig || DEFAULT_FIELD_CONFIG;
  const packages = game.packages || [];


  const formatPrice = (price: string | number) => {
    const num = typeof price === 'number' ? price : (parseInt(String(price).replace(/\D/g, ""), 10) || 0);
    if (lang === 'ar') {
      return `${num} ${settings.currencySymbol || "ج.م"}`;
    }
    return `${settings.currencySymbol || "ج.م"}${num}`;
  };

  const ARAB_COUNTRIES = [
    { name: "مصر", flag: "🇪🇬", code: "eg", suffix: "(الدولة المستضيفة)" },
    { name: "فلسطين", flag: "🇵🇸", code: "ps", suffix: "فلسطين حرة.. إدعم القضية" },
    { name: "السعودية", flag: "🇸🇦", code: "sa" },
    { name: "الإمارات", flag: "🇦🇪", code: "ae" },
    { name: "الكويت", flag: "🇰🇼", code: "kw" },
    { name: "قطر", flag: "🇶🇦", code: "qa" },
    { name: "البحرين", flag: "🇧🇭", code: "bh" },
    { name: "عمان", flag: "🇴🇲", code: "om" },
    { name: "الأردن", flag: "🇯🇴", code: "jo" },
    { name: "لبنان", flag: "🇱🇧", code: "lb" },
    { name: "سوريا", flag: "🇸🇾", code: "sy" },
    { name: "العراق", flag: "🇮🇶", code: "iq" },
    { name: "ليبيا", flag: "🇱🇾", code: "ly" },
    { name: "تونس", flag: "🇹🇳", code: "tn" },
    { name: "الجزائر", flag: "🇩🇿", code: "dz" },
    { name: "المغرب", flag: "🇲🇦", code: "ma" },
    { name: "اليمن", flag: "🇾🇪", code: "ye" },
    { name: "السودان", flag: "🇸🇩", code: "sd" }
  ];

  const BrutalFlag = ({ code, className = "" }: { code: string; className?: string }) => (
    <div className={`w-6 h-6 rounded-full overflow-hidden border-2 border-[var(--c-ink)] shadow-[2px_2px_0px_var(--c-ink)] shrink-0 bg-white inline-flex items-center justify-center ${className}`}>
      <img 
        src={`https://flagcdn.com/w80/${code.toLowerCase()}.png`} 
        alt={code}
        className={`w-full h-full object-cover ${code.toLowerCase() === 'ps' ? 'object-left scale-125' : 'object-center scale-150'}`}
      />
    </div>
  );

  const PAYMENT_SUGGESTIONS = [
    "Vodafone Cash", "InstaPay", "STC Pay", "Urpay", "Zain Cash", "PayPal", "Apple Pay", "Google Pay", "Fawry", "Mada", "Aman", "Orange Money", "Etisalat Cash", "Sadaq", "CashU"
  ];

  const openModal = (pkg: any) => {
    setSelectedPkg(pkg);
    setFormData({});
    setPlayerName("");
    setQuantity(1);
    setCheckoutStep(1);
    setTransferProof(null);
    setIsVerifying(false);
    setSenderValue("");
    setSenderValue("");
    setCouponCodeInput("");
    setAppliedCoupon(null);
    setCouponError("");
    setCheckoutStep(0); // Start with Choice step
    setShowGemWarning(false);
    setMissingGems(0);
    setModalOpen(true);
  };

  const handleApplyCoupon = () => {
    setCouponError("");
    const coupon = validateCoupon(couponCodeInput);
    if (coupon) {
      setAppliedCoupon(coupon);
      setCouponCodeInput("");
    } else {
      setCouponError(t("Invalid or expired coupon", "كود غير صحيح أو منتهي الصلاحية"));
    }
  };

  const calculateFinalPrice = (basePrice: number) => {
    if (!appliedCoupon) return basePrice;
    if (appliedCoupon.type === "percentage") {
      return Math.round(basePrice * (1 - appliedCoupon.discount / 100));
    } else {
      return Math.max(0, basePrice - appliedCoupon.discount);
    }
  };


  const handleProofUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setTransferProof(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const copyPaymentInfo = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const submitOrder = () => {
    if (!selectedPkg || !isLoggedIn || !userData || !transferProof) return;
    
    setIsVerifying(true);
    
    const baseUnitPrice = selectedPkg.discountedPrice !== undefined ? selectedPkg.discountedPrice : (typeof selectedPkg.price === 'number' ? selectedPkg.price : (parseInt(selectedPkg.price.replace(/\D/g, ""), 10) || 0));
    const totalBasePrice = baseUnitPrice * quantity;
    const finalPrice = calculateFinalPrice(totalBasePrice);

    const orderId = addOrder({
      userId: userData.name,
      userName: userData.name,
      userContact: userData.contact,
      gameId: game.name,
      gameName: game.name,
      packageName: selectedPkg.name,
      packagePrice: baseUnitPrice,
      quantity: quantity,
      totalPrice: finalPrice,
      fields: formData,
      paymentMethod: paymentMethod === "other" ? `${otherMethod} (${otherCountry})` : (settings.paymentAccounts.find(a => a.id === paymentMethod)?.name || paymentMethod),
      senderInfo: senderValue,
      screenshot: transferProof,
      type: 'standard',
      couponCode: appliedCoupon?.code,
      couponDiscount: appliedCoupon ? (totalBasePrice - finalPrice) : undefined
    });

    // Verification animation delay
    setTimeout(() => {
      setIsVerifying(false);
      setCheckoutStep(4);
      setOrderCheck(prev => ({ ...prev, orderId }));
    }, 3000);
  };

  const submitServiceOrder = () => {
    if (!selectedPkg || !isLoggedIn || !userData) return;
    
    setIsVerifying(true);
    
    const baseUnitPrice = selectedPkg.discountedPrice !== undefined ? selectedPkg.discountedPrice : (typeof selectedPkg.price === 'number' ? selectedPkg.price : (parseInt(selectedPkg.price.replace(/\D/g, ""), 10) || 0));
    const totalBasePrice = baseUnitPrice * quantity;
    const finalPrice = calculateFinalPrice(totalBasePrice);

    const orderId = addOrder({
      userId: userData.id || userData.name,
      userName: userData.name,
      userContact: userData.contact,
      gameId: game.name,
      gameName: game.name,
      packageName: selectedPkg.name,
      packagePrice: baseUnitPrice,
      quantity: quantity,
      totalPrice: finalPrice,
      fields: formData,
      paymentMethod: "Service Inquiry (Chat)",
      senderInfo: "N/A",
      screenshot: transferProof || undefined,
      type: 'service',
      couponCode: appliedCoupon?.code,
      couponDiscount: appliedCoupon ? (totalBasePrice - finalPrice) : undefined
    });

    // Automatically add initial messages to the chat
    setTimeout(() => {
      // 1. Initial System/User info
      let infoText = `Order Details:\n`;
      Object.entries(formData).forEach(([k, v]) => {
        infoText += `- ${k}: ${v}\n`;
      });
      addChatMessage(orderId, 'user', infoText);

      // 2. Admin Welcome / Automated Questions
      const welcomeText = lang === 'ar' 
        ? `مرحباً ${userData.name}! لقد استلمنا طلبك لخدمة ${game.nameAr || game.name}. يرجى الانتظار قليلاً وسيقوم أحد مسؤولينا بالتواصل معك هنا. هل لديك أي تفاصيل إضافية تود تزويدنا بها؟`
        : `Hello ${userData.name}! We've received your request for ${game.name}. An admin will join the chat shortly. Do you have any additional details to provide?`;
      
      addChatMessage(orderId, 'admin', welcomeText);
    }, 500);

    // Verification animation delay
    setTimeout(() => {
      setIsVerifying(false);
      setCheckoutStep(4);
      setOrderCheck(prev => ({ ...prev, orderId }));
    }, 2000);
  };

  const submitGemOrder = () => {
    if (!selectedPkg || !isLoggedIn || !userData) return;
    
    const baseUnitPrice = selectedPkg.discountedPrice !== undefined ? selectedPkg.discountedPrice : (typeof selectedPkg.price === 'number' ? selectedPkg.price : (parseInt(selectedPkg.price.replace(/\D/g, ""), 10) || 0));
    const totalBasePrice = baseUnitPrice * quantity;
    const finalPrice = calculateFinalPrice(totalBasePrice);
    
    // Calculation: 50 Gems = 45 EGP -> 1 Gem = 0.9 EGP
    // Price in Gems = Price in EGP / 0.9
    const finalPriceInGems = Math.ceil(finalPrice / 0.9); 
    
    if (balance < finalPriceInGems) {
      setMissingGems(finalPriceInGems - balance);
      setShowGemWarning(true);
      return;
    }

    if (spendGems(finalPriceInGems, `Purchase ${selectedPkg.name} for ${game.name}`)) {
      setIsVerifying(true);
      const orderId = addOrder({
        userId: userData.id || userData.name,
        userName: userData.name,
        userContact: userData.contact,
        gameId: game.name,
        gameName: game.name,
        packageName: selectedPkg.name,
        packagePrice: baseUnitPrice,
        quantity: quantity,
        totalPrice: finalPriceInGems,
        fields: formData,
        paymentMethod: "Gems Wallet",
        senderInfo: "N/A",
        screenshot: "SYSTEM_GEM_PAYMENT",
        type: 'standard',
        couponCode: appliedCoupon?.code,
        couponDiscount: appliedCoupon ? (totalBasePrice - finalPrice) : undefined
      });

      // Show processing state for a moment then success
      setTimeout(() => {
        setIsVerifying(false);
        setCheckoutStep(4);
        setOrderCheck(prev => ({ ...prev, orderId }));
      }, 1500);
    }
  };

  const scrollCheckout = (offset: number) => {
    if (checkoutScrollRef.current) {
      checkoutScrollRef.current.scrollBy({ top: offset, behavior: 'smooth' });
    }
  };

  const isFormValid = 
    isLoggedIn && 
    agreedToTerms && 
    (selectedPkg?.isSpecial || fieldConfig.fields.filter((f) => f.required).every((f) => formData[f.key]?.trim()));

  return (
    <>
      <GlobalStyles />
      <div className="min-h-screen relative overflow-hidden" style={{ backgroundColor: "var(--c-bg)", color: "var(--c-ink)" }}>
        {/* Full Page Decorative Logos (Watermarks) */}
        <div className="absolute inset-0 z-0 pointer-events-none opacity-40">
           <div className="absolute top-[5%] -left-10 md:top-[10%] md:-left-20 rotate-[15deg]">
             <img src="/loader-smile.png" alt="" className="w-48 h-48 md:w-80 md:h-80 object-contain drop-shadow-[0_0_15px_rgba(204,255,0,0.5)]" />
           </div>
           <div className="absolute top-[35%] -right-10 md:-right-20 -rotate-[20deg]">
             <img src="/loader-surprise.png" alt="" className="w-56 h-56 md:w-96 md:h-96 object-contain drop-shadow-[0_0_15px_rgba(176,132,255,0.5)]" />
           </div>
           <div className="absolute top-[65%] left-[10%] md:left-[20%] rotate-[35deg]">
             <img src="/review-bg.png" alt="" className="w-40 h-40 md:w-72 md:h-72 object-contain drop-shadow-[0_0_15px_rgba(255,94,0,0.5)]" />
           </div>
           <div className="absolute top-[85%] right-[20%] md:right-1/3 -rotate-[10deg] opacity-70">
              <SiteLogo className="w-32 h-32 md:w-64 md:h-64" />
           </div>
        </div>
        {/* Header */}
        <div className="border-b-4 border-[var(--c-ink)] px-4 py-3 md:px-8 md:py-5 flex items-center justify-between">
          <div className="flex items-center gap-2 md:gap-4">
            <NavDropdown />
            <Link to="/games" className="flex items-center gap-1.5 text-sm font-bold uppercase hover:text-[var(--c-orange)] transition-colors">
              <ArrowLeft className="w-4 h-4" /> {t("Back", "رجوع")}
            </Link>
            <div className="hidden md:flex items-center gap-2 ml-2" dir="ltr">
              <SiteLogo className="w-5 h-5" defaultClassName="w-5 h-5 text-[var(--c-lime)]" />
              <span className="text-lg font-black uppercase">AL LORD STORE</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={toggleLang} className="flex items-center gap-1 hover:text-[var(--c-lime)] transition-colors cursor-pointer text-sm font-bold uppercase">
              <Languages className="w-4 h-4" />
              {lang === "en" ? "عربي" : "EN"}
            </button>
            {isLoggedIn && (
              <Link
                to="/buy-gems"
                className="flex flex-row items-center gap-1.5 border-2 px-2 py-1 transition-all text-xs font-black hover:-translate-y-0.5 cursor-pointer bg-[#b084ff] text-black border-black shadow-[2px_2px_0px_#000] hover:shadow-[3px_3px_0px_#000]"
              >
                 <span>{formatGems(balance)}</span>
                 <GemIcon size={13} />
              </Link>
            )}
          </div>
        </div>

        {/* Compact Game Header */}
        <div className="relative bg-[var(--c-ink)] text-white overflow-hidden border-b-4 border-[var(--c-ink)]">
          <div className="absolute inset-0 opacity-20 bg-cover bg-center mix-blend-luminosity blur-sm" style={{ backgroundImage: `url(${game.image})` }} />
          <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-black/90 to-black/40" />
            <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center p-6 md:p-10 gap-4 md:gap-6">
              <img src={game.image} alt={game.name} className="w-24 h-24 md:w-40 md:h-40 rounded-xl md:rounded-2xl object-cover shadow-2xl shrink-0" />
              <div className="flex-1">
                <div className="flex items-center gap-3 flex-wrap mb-2">
                  <h1 className="text-4xl md:text-6xl font-black uppercase text-white tracking-tighter drop-shadow-md">{game.name}</h1>
                  {game.badge && game.badge.text && (
                    <div className={`${game.badge.color || 'bg-red-500'} text-white px-2 py-1 md:px-4 md:py-1.5 border-4 border-white shadow-[4px_4px_0px_#000] rotate-2 flex items-center gap-2 animate-pulse rounded-sm`}>
                      {game.badge.icon === 'Flame' && <Flame className="w-3 h-3 md:w-5 md:h-5" />}
                      {game.badge.icon === 'Star' && <Star className="w-3 h-3 md:w-5 md:h-5 fill-current" />}
                      {game.badge.icon === 'Trophy' && <Trophy className="w-3 h-3 md:w-5 md:h-5" />}
                      {game.badge.icon === 'Sparkles' && <Sparkles className="w-3 h-3 md:w-5 md:h-5" />}
                      {game.badge.icon === 'ShieldCheck' && <ShieldCheck className="w-3 h-3 md:w-5 md:h-5" />}
                      <span className="font-black uppercase text-[10px] md:text-base tracking-widest">{game.badge.text}</span>
                    </div>
                  )}
                </div>
                <p className="text-sm md:text-xl text-white/80 max-w-3xl font-bold leading-tight">{t(game.desc, game.descAr || game.desc)}</p>
              </div>
           </div>
        </div>

        {/* Packages */}
        <div className={`max-w-7xl mx-auto px-6 py-12 relative ${
          game.section === 'social' ? 'bg-[radial-gradient(#b084ff_1px,transparent_1px)] [background-size:20px_20px]' : 
          game.section === 'subscriptions' ? 'bg-gradient-to-br from-transparent to-[var(--c-lime)]/5' : 
          game.section === 'special' ? 'border-x-8 border-black shadow-[20px_0px_0px_#000]' : ''
        }`}>

          <div className="flex flex-col md:flex-row md:items-end gap-6 mb-10 relative z-10">
            <div className="flex-1">
              <h2 className="text-4xl md:text-6xl font-black uppercase mb-2">
                <span className={`font-marker ${
                  game.section === 'social' ? 'text-[#b084ff]' : 
                  game.section === 'subscriptions' ? 'text-[var(--c-lime)]' : 
                  game.section === 'special' ? 'text-red-600' : 'text-[var(--c-orange)]'
                }`}>{t("PACKAGES", "الحزم")}</span> {t("AVAILABLE", "المتاحة")}
              </h2>
              <p className="text-sm font-bold uppercase tracking-widest opacity-50">
                {game.section === 'social' ? t("BOOST YOUR SOCIAL PRESENCE", "عزز تواجدك الاجتماعي الآن") : 
                 game.section === 'subscriptions' ? t("PREMIUM ENTERTAINMENT AWAITS", "ترفيه بريميوم في انتظارك") :
                 game.section === 'special' ? t("ELITE CUSTOM SERVICES", "خدمات خاصة حصرية لك") :
                 t("CHOOSE THE RIGHT PACKAGE AND TOP UP NOW", "اختر الحزمة المناسبة واشحن الآن")}
              </p>
            </div>
            
            {game.tutorialVideoUrl && (
              <button 
                onClick={() => setIsTutorialOpen(true)}
                className="flex items-center gap-3 bg-white border-4 border-black px-6 py-3 shadow-[6px_6px_0px_var(--c-lime)] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all group shrink-0"
              >
                <div className="w-8 h-8 rounded-full bg-[var(--c-lime)] flex items-center justify-center border-2 border-black group-hover:animate-bounce">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <p className="text-[10px] font-black uppercase leading-none opacity-50">{t("Need Help?", "تحتاج مساعدة؟")}</p>
                  <p className="text-xs font-black uppercase leading-none mt-1">{t("Watch Tutorial", "شاهد شرح الشحن")}</p>
                </div>
              </button>
            )}
          </div>

          {/* Official Statements / Announcements */}
          {game.statements && game.statements.length > 0 && game.statements.some(s => s.trim()) && (
            <div className="mb-10 space-y-3">
              {game.statements.filter(s => s.trim()).map((statement, idx) => (
                <div key={idx} className="bg-[var(--c-ink)] text-white border-4 border-black p-4 shadow-[6px_6px_0px_var(--c-lime)] flex items-start gap-4 animate-in slide-in-from-left duration-500" style={{ animationDelay: `${idx * 150}ms` }}>
                  <div className="w-8 h-8 rounded-full bg-[var(--c-lime)] flex items-center justify-center shrink-0 border-2 border-white">
                    <Info className="w-5 h-5 text-black" />
                  </div>
                  <p className="font-bold text-sm md:text-base py-1">{statement}</p>
                </div>
              ))}
            </div>
          )}

          {packages.length === 0 ? (
            <div className="bg-white border-8 border-black p-12 text-center shadow-[15px_15px_0px_var(--c-orange)] rotate-1">
              <Info className="w-16 h-16 text-[var(--c-orange)] mx-auto mb-6 animate-pulse" />
              <h3 className="text-3xl font-black uppercase mb-4">
                {game.noPackagesMessage || (lang === 'ar' ? 'عذراً، لا توجد حزم متاحة حالياً لهذه اللعبة. تواصل معنا لمزيد من التفاصيل.' : 'Sorry, no packages available for this game right now. Contact us for details.')}
              </h3>
              <BrutalButton onClick={() => window.open(`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(t("Hello, I want to inquire about packages for " + game.name, "مرحباً، أود الاستفسار عن حزم لعبة " + game.name))}`, "_blank")}>
                {t("Contact Support 💬", "تواصل مع الدعم 💬")}
              </BrutalButton>
            </div>
          ) : (
            <div className="space-y-16">
              {Object.entries(packages.reduce((acc: any, pkg: any) => {
                let section = pkg.gameSection || "Standard Packages";
                // Normalize Exclusive sections to one key
                if (section === 'EXCLUSIVE' || section === 'Exclusive Packages' || section === 'العروض الحصرية') {
                  section = 'EXCLUSIVE_NORMALIZED';
                }
                if(!acc[section]) acc[section] = [];
                acc[section].push(pkg);
                return acc;
              }, {})).map(([sectionName, sectionPackages]: [string, any]) => (
                 <div key={sectionName} className="animate-in slide-in-from-bottom-4 duration-500">
                    {sectionName === 'EXCLUSIVE_NORMALIZED' || sectionName === 'Exclusive Packages' || sectionName === 'العروض الحصرية' ? (
                      <div className="mb-10 text-center md:text-left rtl:md:text-right">
                         <h3 className="text-4xl md:text-6xl font-black uppercase mb-2 tracking-tighter">
                            {lang === 'ar' ? (
                               <>باقات <span className="text-[var(--c-lime)]">حصرية</span></>
                            ) : (
                               <>Exclusive <span className="text-[var(--c-lime)]">Packages</span></>
                            )}
                         </h3>
                         <p className="text-sm md:text-lg font-bold opacity-50 uppercase tracking-widest max-w-2xl">
                            {t("Premium subscriptions and exclusive special cards", "اشتراكات بريميوم وبطاقات خاصة حصرية")}
                         </p>
                      </div>
                    ) : (
                       <h3 className={`text-2xl md:text-3xl font-black uppercase mb-6 ${lang === 'ar' ? 'border-r-8 pr-4' : 'border-l-8 pl-4'} border-black`}>
                         {sectionName === 'Standard Packages' ? t("Standard Packages", "باقات قياسية") : sectionName}
                       </h3>
                    )}
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-6">
                     {sectionPackages.map((pkg: any, i: number) => {
                       const totalDiscount = (game.discount || 0) + (pkg.discount || 0) + (isMonthlyActive ? (monthlyDiscount || 0) : 0);
                       const unitPrice = typeof pkg.price === 'number' ? pkg.price : (parseInt(pkg.price.replace(/\D/g, ""), 10) || 0);
                       const discountedPrice = Math.round(unitPrice * (1 - totalDiscount / 100));

                       // Section-specific Styles
                       let cardClass = "relative bg-white border-2 md:border-4 border-[var(--c-ink)] group-hover:-translate-y-1 transition-transform duration-300 flex flex-col h-full";
                       let shadowClass = "absolute inset-0 translate-x-1.5 translate-y-1.5 md:translate-x-2 md:translate-y-2 border-2 md:border-4 border-[var(--c-ink)]";
                       let imageWrapperClass = "aspect-square bg-cover bg-center relative border-b-2 md:border-b-4 border-[var(--c-ink)]";
                       
                       if (game.section === 'social') {
                         cardClass = "relative bg-white border-4 border-black rounded-[2rem] group-hover:-rotate-1 transition-transform duration-300 flex flex-col h-full overflow-hidden";
                         shadowClass = "absolute inset-0 translate-x-2 translate-y-2 border-4 border-black rounded-[2rem] bg-[#b084ff]";
                         imageWrapperClass = "aspect-square bg-cover bg-center relative border-b-4 border-black rounded-b-[2rem]";
                       } else if (game.section === 'subscriptions') {
                         cardClass = "relative bg-white border-4 border-black group-hover:translate-x-1 transition-transform duration-300 flex flex-col h-full [clip-path:polygon(0%_0%,100%_0%,100%_85%,85%_100%,0%_100%)]";
                         shadowClass = "absolute inset-0 translate-x-2 translate-y-2 border-4 border-black bg-[var(--c-lime)] [clip-path:polygon(0%_0%,100%_0%,100%_85%,85%_100%,0%_100%)]";
                         imageWrapperClass = "aspect-video bg-cover bg-center relative border-b-4 border-black";
                       } else if (game.section === 'special' || pkg.paymentMethod === 'contact') {
                         cardClass = "relative bg-zinc-900 text-white border-4 border-black group-hover:scale-[1.02] transition-transform duration-300 flex flex-col h-full";
                         shadowClass = "absolute inset-0 translate-x-2 translate-y-2 border-4 border-black bg-zinc-700";
                         imageWrapperClass = "aspect-square bg-cover bg-center relative border-b-4 border-black grayscale group-hover:grayscale-0 transition-all";
                       } else {
                          shadowClass += ` ${pkg.popular ? "bg-[var(--c-orange)]" : game.color}`;
                       }

                       return (
                         <button 
                           key={pkg.id || i} 
                           onClick={(e) => {
                              if(pkg.paymentMethod === 'contact') {
                                 e.stopPropagation();
                                 window.open(`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(t("Hello, I want to order " + pkg.name + " for " + game.name, "مرحباً، أود طلب " + (pkg.nameAr || pkg.name) + " للعبة " + game.name))}`, "_blank");
                              } else {
                                 openModal({...pkg, unitPrice, discountedPrice, totalDiscount});
                              }
                           }}
                           className="group relative w-full text-left outline-none flex flex-col"
                         >
                           <div className={shadowClass} />
                           <div className={cardClass}>
                             {pkg.paymentMethod === 'contact' && (
                               <div className="absolute inset-0 z-40 flex items-center justify-center pointer-events-none overflow-hidden">
                                  <div className="border-[6px] md:border-[10px] border-red-600 text-red-600 px-4 py-1 md:px-10 md:py-4 -rotate-[25deg] scale-110 md:scale-125 bg-white/10 backdrop-blur-[2px] font-black uppercase tracking-tighter flex flex-col items-center select-none shadow-[0_0_20px_rgba(220,38,38,0.3)]">
                                    <span className="text-2xl md:text-7xl leading-none">{t("SOLD OUT", "نفذت")}</span>
                                    <div className="h-1 md:h-2 w-full bg-red-600 my-1 md:my-2 opacity-50"></div>
                                    <span className="text-[8px] md:text-base font-bold opacity-80">{t("CONTACT US", "تواصل معنا")}</span>
                                  </div>
                               </div>
                             )}

                             {pkg.popular && (
                               <div className="absolute top-0 right-0 bg-[var(--c-ink)] text-[var(--c-bg)] px-1.5 py-0.5 md:px-2 md:py-1 text-[8px] md:text-[10px] font-black uppercase flex items-center gap-1 z-10">
                                 <Star className="w-2 h-2 md:w-3 md:h-3" /> {t("POPULAR", "مميز")}
                               </div>
                             )}
                             
                                <div className="absolute top-0 left-0 z-20 pointer-events-none -translate-x-1 -translate-y-1 md:-translate-x-2 md:-translate-y-2">
                                  <div className="bg-red-600 text-white flex flex-col items-center justify-center px-1.5 py-0.5 md:px-2 md:py-1 border-2 border-black shadow-[2px_2px_0px_rgba(0,0,0,0.3)] relative min-w-[30px] md:min-w-[50px]">
                                    <span className="text-[7px] md:text-[8px] font-black tracking-tighter leading-none mb-0 md:mb-0.5 opacity-80">{t("SALE", "خصم")}</span>
                                    <span className="text-[10px] md:text-sm font-black leading-none">-{totalDiscount}%</span>
                                    {isMonthlyActive && monthlyActiveGames.includes(slugify(game.name)) && (
                                      <span className="text-[5px] md:text-[8px] font-black uppercase text-white/90 mt-0.5">{t("SPECIAL DISCOUNT", "خصم متجر الشهري")}</span>
                                    )}
                                  </div>
                                </div>

                             <div className={imageWrapperClass} style={{ backgroundImage: `url(${pkg.image || PKG_IMAGES[i % PKG_IMAGES.length]})` }}>
                               <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors" />
                               {game.section === 'social' && (
                                 <div className="absolute bottom-4 right-4 w-8 h-8 rounded-full bg-white border-2 border-black flex items-center justify-center shadow-[2px_2px_0px_#000]">
                                    <Zap className="w-4 h-4 text-[#b084ff]" />
                                 </div>
                               )}
                             </div>
                             
                             <div className={`p-3 md:p-5 flex-1 flex flex-col justify-between ${game.section && game.section !== 'games' && game.section !== 'special' || pkg.paymentMethod === 'contact' ? 'bg-black text-white' : ''}`}>
                               <div>
                                 <h3 className={`text-xs md:text-base font-black uppercase mb-2 md:mb-3 line-clamp-2 leading-tight ${game.section === 'social' ? 'text-[#b084ff]' : (game.section === 'subscriptions' ? 'text-[var(--c-lime)]' : '')}`}>
                                   {lang === 'ar' ? (pkg.nameAr || pkg.name) : pkg.name}
                                 </h3>
                                 <div className="flex flex-col items-start gap-1">
                                   <div className="flex items-center gap-1.5 flex-wrap">
                                     <span className={`text-sm md:text-2xl font-black price-text ${game.section && game.section !== 'games' && game.section !== 'special' || pkg.paymentMethod === 'contact' ? 'text-[var(--c-lime)]' : ''}`}>
                                       {formatGems(Math.ceil(discountedPrice / 0.9))}
                                     </span>
                                     <GemIcon className="w-3 h-3 md:w-5 md:h-5 text-[#b084ff] shrink-0" />
                                     {totalDiscount > 0 && pkg.paymentMethod !== 'contact' && (
                                       <span className="text-[10px] md:text-sm font-bold line-through opacity-40">{formatPrice(unitPrice)}</span>
                                     )}
                                   </div>
                                   <span className="text-[8px] md:text-[10px] font-bold opacity-50 uppercase tracking-tighter">
                                     ≈ {formatPrice(discountedPrice)}
                                   </span>
                                 </div>
                               </div>
                               
                               <div className="mt-3">
                                  {pkg.paymentMethod === 'contact' ? (
                                     <div className="bg-[#25D366] text-white flex items-center justify-center gap-1.5 py-1.5 md:py-2 border-2 border-white/20 font-black text-[8px] md:text-[10px] uppercase group-hover:bg-white group-hover:text-[#25D366] transition-colors">
                                        <MessageSquare className="w-3 h-3" /> {t("Order via WhatsApp", "اطلب عبر واتساب")}
                                     </div>
                                  ) : (
                                     <div className="flex items-center gap-1.5 text-[8px] font-black uppercase text-white/50">
                                        <Plus className="w-3 h-3 text-[var(--c-lime)]" /> {t("Express Delivery", "تسليم سريع")}
                                     </div>
                                  )}
                               </div>
                             </div>
                           </div>
                         </button>
                       );
                     })}
                   </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Special Bundles Section */}
        {game.specialPackages && game.specialPackages.length > 0 && (
          <div className="max-w-7xl mx-auto px-6 py-12 relative border-t-8 border-black border-dashed mt-12">
            <div className="flex flex-col md:flex-row md:items-end gap-6 mb-10 relative z-10">
              <div className="flex-1">
                <h2 className="text-4xl md:text-6xl font-black uppercase mb-2">
                  <span className="font-marker text-[var(--c-lime)]">{t("EXCLUSIVE", "باقات")}</span> {t("BUNDLES", "حصرية")}
                </h2>
                <p className="text-sm font-bold uppercase tracking-widest opacity-50">
                  {t("PREMIUM SUBSCRIPTIONS & SPECIAL PASSES", "اشتراكات بريميوم وبطاقات خاصة حصرية")}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {game.specialPackages.map((pkg: any, i: number) => {
                const totalDiscount = (game.discount || 0) + (pkg.discount || 0) + (isMonthlyActive ? (monthlyDiscount || 0) : 0);
                const unitPrice = typeof pkg.price === 'number' ? pkg.price : (parseInt(pkg.price.replace(/\D/g, ""), 10) || 0);
                const discountedPrice = Math.round(unitPrice * (1 - totalDiscount / 100));

                return (
                  <button 
                    key={pkg.id || i} 
                    onClick={() => openModal({...pkg, unitPrice, discountedPrice, totalDiscount, isSpecial: true})}
                    className="group relative w-full text-left outline-none"
                  >
                    <div className="absolute inset-0 translate-x-2 translate-y-2 border-4 border-black bg-black" />
                    <div className="relative bg-zinc-900 text-white border-4 border-black group-hover:-translate-y-1 transition-transform duration-300 flex flex-col h-full overflow-hidden">
                      <div className="aspect-video bg-cover bg-center relative border-b-4 border-black" style={{ backgroundImage: `url(${pkg.image || PKG_IMAGES[i % PKG_IMAGES.length]})` }}>
                        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors" />
                        <div className="absolute top-4 right-4 bg-[var(--c-lime)] text-black px-3 py-1 font-black text-[10px] uppercase border-2 border-black shadow-[2px_2px_0px_#000]">
                          {t("EXCLUSIVE", "حصري")}
                        </div>
                      </div>
                      
                      <div className="p-4 flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="text-xl md:text-3xl font-black uppercase mb-2 line-clamp-1 text-[var(--c-lime)]">
                            {lang === 'ar' ? (pkg.nameAr || pkg.name) : pkg.name}
                          </h3>
                          <p className="text-xs md:text-base font-bold opacity-70 line-clamp-2 mb-4 leading-tight">
                            {t(pkg.description, pkg.descriptionAr)}
                          </p>
                          <div className="flex items-baseline gap-4">
                            <span className="text-2xl md:text-5xl font-black price-text !text-[var(--c-lime)]">{formatPrice(discountedPrice)}</span>
                            {totalDiscount > 0 && (
                              <span className="text-xs md:text-xl font-bold line-through opacity-40">{formatPrice(unitPrice)}</span>
                            )}
                          </div>
                        </div>
                        
                        <div className="mt-6 flex gap-2">
                          <div className="flex-1 flex items-center justify-center gap-2 bg-[var(--c-lime)] text-black py-3 font-black uppercase text-xs border-2 border-black shadow-[4px_4px_0px_#000] group-hover:shadow-none group-hover:translate-x-1 group-hover:translate-y-1 transition-all">
                             <MessageSquare className="w-4 h-4" /> {t("Order via Chat", "اطلب عبر الدردشة")}
                          </div>
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              window.open(`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(t("Hello, I want to order " + pkg.name + " for " + game.name, "مرحباً، أود طلب " + (pkg.nameAr || pkg.name) + " للعبة " + game.name))}`, "_blank");
                            }}
                            className="w-12 h-auto flex items-center justify-center bg-[#25D366] text-white border-2 border-black shadow-[4px_4px_0px_#000] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all"
                            title="WhatsApp"
                          >
                             <Headphones className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) }

        {/* Related Products */}
        {(() => {
          const relatedGames = games.filter(g => (g.section || "games") === (game.section || "games") && g.id !== game.id).slice(0, 6);
          if (relatedGames.length === 0) return null;
          
          return (
            <div className="max-w-7xl mx-auto px-6 pb-20 pt-10 border-t-8 border-black border-dashed mt-12 mb-12">
              <div className="flex items-center gap-4 mb-10">
                <div className="w-12 h-12 bg-black flex items-center justify-center -rotate-3 shadow-[4px_4px_0px_var(--c-orange)]">
                  <Sparkles className="w-6 h-6 text-[var(--c-orange)]" />
                </div>
                <div>
                  <h3 className="text-3xl md:text-5xl font-black uppercase tracking-tighter">{t("Related Products", "منتجات قد تعجبك")}</h3>
                  <p className="text-xs font-bold uppercase tracking-widest opacity-50">{t("Explore more in this category", "استكشف المزيد في هذا القسم")}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
                {relatedGames.map((rg) => (
                  <Link 
                    key={rg.id} 
                    to={`/game/${slugify(rg.name)}`}
                    className="group relative aspect-square overflow-hidden rounded-2xl md:rounded-3xl shadow-[4px_4px_0px_#000] hover:shadow-[8px_8px_0px_var(--c-lime)] hover:-translate-y-1 transition-all duration-300 bg-white border-4 border-black"
                  >
                    <img src={rg.image} className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-all duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="absolute bottom-2 left-2 right-2 bg-black text-white p-1 text-[8px] md:text-[10px] font-black uppercase text-center translate-y-4 group-hover:translate-y-0 transition-transform opacity-0 group-hover:opacity-100">
                      {rg.name}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          );
        })()}

        {/* Order Modal */}
        {modalOpen && selectedPkg && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setModalOpen(false)} />
            <div className="relative w-full max-w-md my-auto">
              <div className="absolute inset-0 bg-[var(--c-lime)] translate-x-3 translate-y-3 border-4 border-[var(--c-ink)]" />
              <div className="relative border-4 border-[var(--c-ink)] p-4 md:p-6 flex flex-col max-h-[90vh]" style={{ backgroundColor: "var(--c-bg)" }}>
                <div className="shrink-0 mb-4 z-10">
                  <div className="relative border-4 border-[var(--c-ink)] overflow-hidden shadow-[4px_4px_0px_var(--c-ink)]">
                    <button onClick={() => setModalOpen(false)} className={`absolute top-2 ${lang === 'ar' ? 'left-2' : 'right-2'} w-8 h-8 border-2 border-[var(--c-ink)] flex items-center justify-center hover:bg-[var(--c-ink)] hover:text-[var(--c-bg)] transition-colors z-30 bg-white shadow-[2px_2px_0px_#000]`}>
                      <X className="w-4 h-4" />
                    </button>
                    <div className={`${game.color} p-3 md:p-4`}>
                      <p className="text-[10px] md:text-xs font-bold uppercase opacity-70 mb-1">{game.name}</p>
                      <p className="text-xl md:text-2xl font-black leading-none truncate">{lang === 'ar' ? (selectedPkg.nameAr || selectedPkg.name) : selectedPkg.name}</p>
                      <div className="flex items-center gap-3 mt-3">
                        {(() => {
                           const unitPrice = selectedPkg.discountedPrice !== undefined ? selectedPkg.discountedPrice : (typeof selectedPkg.price === 'number' ? selectedPkg.price : (parseInt(selectedPkg.price.replace(/\D/g, ""), 10) || 0));
                           const totalBase = unitPrice * quantity;
                           const finalPrice = calculateFinalPrice(totalBase);
                           const isDiscounted = appliedCoupon || (selectedPkg.totalDiscount > 0);
                           
                           const gemsPrice = Math.ceil(finalPrice / 0.9);
                           const baseGemsPrice = Math.ceil(totalBase / 0.9);

                           return (
                             <div className="flex flex-col gap-2">
                               <div className="flex items-center gap-3">
                                 {isDiscounted && (
                                   <span className="text-xs line-through opacity-40 font-bold">
                                     {formatPrice(totalBase)}
                                   </span>
                                 )}
                                 <div className="relative inline-block px-4 py-2 bg-[var(--c-lime)] text-black font-black text-xl border-4 border-black rotate-[1deg] shadow-[4px_4px_0px_#000] [clip-path:polygon(0%_0%,100%_5%,95%_100%,5%_95%,0%_0%)]">
                                   <div className="flex items-center gap-1.5">
                                      <span>{formatGems(gemsPrice)}</span>
                                      <GemIcon size={18} />
                                   </div>
                                 </div>
                               </div>
                               <p className="text-[10px] font-bold opacity-50 uppercase tracking-widest flex items-center gap-1">
                                 <span>≈ {formatPrice(finalPrice)}</span>
                                 {isDiscounted && <span className="bg-red-500 text-white px-1 rounded-sm text-[8px]">-{Math.round((1 - finalPrice/totalBase) * 100)}% OFF</span>}
                               </p>
                             </div>
                           );
                        })()}
                      </div>
                    </div>
                  </div>
                </div>

                <div ref={checkoutScrollRef} className="flex-1 overflow-y-auto pt-1 pb-8 text-[var(--c-ink)] relative [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                  {checkoutStep === 0 && (
                    <div className="animate-in fade-in slide-in-from-bottom duration-300 py-4">
                      <h3 className="text-xl font-black uppercase mb-6 text-center">{t("How would you like to purchase?", "كيف تود إتمام عملية الشراء؟")}</h3>
                      <div className="space-y-4">
                        <button 
                          onClick={() => setCheckoutStep(1)}
                          className="w-full bg-white border-4 border-black p-6 flex items-center justify-between group hover:bg-[var(--c-lime)] transition-all shadow-[6px_6px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-black text-white flex items-center justify-center border-2 border-black group-hover:bg-white group-hover:text-black">
                              <Gamepad2 className="w-6 h-6" />
                            </div>
                            <div className="text-left rtl:text-right">
                              <p className="font-black uppercase text-lg leading-none">{t("Charge via ID", "شحن عبر ID")}</p>
                              <p className="text-xs font-bold opacity-50 mt-1 uppercase">{t("Automatic / Semi-Auto delivery", "تسليم آلي / شبه آلي")}</p>
                            </div>
                          </div>
                          <ArrowLeft className="w-6 h-6 rotate-180" />
                        </button>

                        <button 
                          onClick={() => setCheckoutStep(5)}
                          className="w-full bg-white border-4 border-black p-6 flex items-center justify-between group hover:bg-[#25D366] hover:text-white transition-all shadow-[6px_6px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-[#25D366] text-white flex items-center justify-center border-2 border-black group-hover:bg-white group-hover:text-[#25D366]">
                              <Headphones className="w-6 h-6" />
                            </div>
                            <div className="text-left rtl:text-right">
                              <p className="font-black uppercase text-lg leading-none">{t("Contact Us", "تواصل معنا")}</p>
                              <p className="text-xs font-bold opacity-50 mt-1 uppercase">{t("Direct support and private dealing", "دعم مباشر وتعامل خاص")}</p>
                            </div>
                          </div>
                          <ArrowLeft className="w-6 h-6 rotate-180" />
                        </button>
                      </div>
                    </div>
                  )}

                  {selectedPkg.description && checkoutStep !== 0 && (
                    <div className="mb-6 p-4 border-4 border-black bg-black text-[var(--c-lime)] shadow-[4px_4px_0px_#000]">
                       <div className="flex items-center gap-2 mb-2">
                         <Star className="w-4 h-4 fill-current" />
                         <span className="text-[10px] font-black uppercase">{t("Bundle Details", "تفاصيل الباقة")}</span>
                       </div>
                       <p className="text-xs font-bold leading-tight">
                         {t(selectedPkg.description, selectedPkg.descriptionAr)}
                       </p>
                    </div>
                  )}

                  {checkoutStep === 1 && (
                    <div className="animate-in fade-in slide-in-from-right duration-300">
                      <div className="border-4 border-[var(--c-ink)] p-4 mb-6 bg-[var(--c-lime)]/10">
                        <div className="flex justify-between items-center cursor-pointer select-none" onClick={() => setShowInfo(!showInfo)}>
                          <div className="flex items-center gap-2">
                            <div className="flex items-center justify-center w-7 h-7 rounded-full bg-[var(--c-orange)] animate-bounce"> <Info className="w-5 h-5 text-white" /> </div>
                            <span className="text-sm font-black uppercase">{t("Charging Info", "معلومات الشحن")}</span>
                          </div>
                          {showInfo ? <Minus className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                        </div>
                        {showInfo && (
                          <div className="mt-4 pt-4 border-t-4 border-[var(--c-ink)]">
                            <ul className="space-y-2">
                              {fieldConfig.chargingInfo.map((info: string, idx: number) => (
                                <li key={idx} className="flex items-start gap-2 text-sm font-bold"> <CheckCircle className="w-4 h-4 mt-0.5 shrink-0 text-[var(--c-orange)]" /> {info} </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      {!selectedPkg.isSpecial ? (
                        <>

                      <div className="mb-6 p-4 border-4 border-[var(--c-ink)] bg-white shadow-[4px_4px_0px_var(--c-ink)]">
                        <label className="block text-sm font-black uppercase mb-3 text-[var(--c-purple)]">{t("Choose Quantity", "اختر الكمية")}</label>
                        <div className="flex items-center gap-4">
                          <button onClick={() => setQuantity(q => Math.max(1, q - 1))} disabled={quantity <= 1} className="w-12 h-12 flex items-center justify-center bg-[var(--c-orange)] border-4 border-[var(--c-ink)] text-[var(--c-ink)] font-black text-xl hover:bg-[var(--c-lime)] transition-colors disabled:opacity-30"> <Minus className="w-6 h-6" /> </button>
                          <div className="flex-1 text-center border-x-4 border-[var(--c-ink)]/10"> <span className="text-3xl font-black">{quantity}</span> </div>
                          <button onClick={() => setQuantity(q => Math.min(MAX_QUANTITY, q + 1))} disabled={quantity >= MAX_QUANTITY} className="w-12 h-12 flex items-center justify-center bg-[var(--c-orange)] border-4 border-[var(--c-ink)] text-[var(--c-ink)] font-black text-xl hover:bg-[var(--c-lime)] transition-colors disabled:opacity-30"> <Plus className="w-6 h-6" /> </button>
                        </div>
                      </div>

                      <div className="space-y-6 mb-8">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {fieldConfig.fields.map((field: any, idx: number) => {
                            const isHalfWidth = field.key.toLowerCase().includes('id') || field.key.toLowerCase().includes('zone') || field.key.toLowerCase().includes('server');
                            const gameSavedAccounts = savedAccounts.filter(acc => acc.game.toLowerCase() === game.name.toLowerCase());
                            const isIdField = field.label.toLowerCase().includes('id') || field.label.toLowerCase().includes('player') || field.label.toLowerCase().includes('account');
                            
                            return (
                              <div key={field.key} className={`${isHalfWidth ? 'sm:col-span-1' : 'sm:col-span-2'} relative`}>
                                <div className="flex items-center justify-between mb-2">
                                  <label className="block text-sm font-black uppercase"> {field.label} {field.required && "*"} </label>
                                </div>
                                
                                {field.type === 'select' ? (
                                  <select 
                                    value={formData[field.key] || ""} 
                                    onChange={(e) => setFormData((prev) => ({ ...prev, [field.key]: e.target.value }))}
                                    className="w-full border-4 border-black px-4 py-3 text-lg font-bold bg-white outline-none focus:border-[var(--c-orange)] appearance-none cursor-pointer shadow-[4px_4px_0px_#000]"
                                  >
                                    <option value="">{field.placeholder || t("Select option...", "اختر خياراً...")}</option>
                                    {field.options?.map((opt: any) => (
                                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                                    ))}
                                  </select>
                                ) : (
                                  <input 
                                    type="text" 
                                    value={formData[field.key] || ""} 
                                    onChange={(e) => setFormData((prev) => ({ ...prev, [field.key]: e.target.value }))} 
                                    placeholder={field.placeholder} 
                                    className="w-full border-4 border-black px-4 py-3 text-lg font-bold bg-transparent outline-none focus:border-[var(--c-orange)] shadow-[4px_4px_0px_#000]" 
                                  />
                                )}
                              </div>
                            )
                          })}
                          <div className="sm:col-span-2 bg-black/5 p-4 border-2 border-black border-dashed">
                            <label className="block text-[10px] font-black uppercase mb-1 opacity-60">{t("Player Name (Optional)", "اسم اللاعب (اختياري - لتأكيد الحساب)")}</label>
                            <input type="text" value={playerName} onChange={(e) => setPlayerName(e.target.value)} placeholder={t("e.g. AL LORD", "مثال: اللورد")} className="w-full bg-transparent border-b-2 border-black p-2 font-black text-sm outline-none" />
                          </div>
                        </div>
                      </div>
                      <div className="mb-8 p-4 border-4 border-black bg-white shadow-[4px_4px_0px_#000]">
                        <label className="block text-sm font-black uppercase mb-3 flex items-center gap-2">
                          <Tag className="w-4 h-4 text-[var(--c-purple)]" />
                          {t("Have a Promo Code?", "هل لديك كود خصم؟")}
                        </label>
                        
                        {appliedCoupon ? (
                          <div className="flex items-center justify-between bg-[var(--c-lime)] p-3 border-4 border-black shadow-[4px_4px_0px_#000] rotate-1">
                            <div className="flex items-center gap-2">
                              <CheckCircle className="w-5 h-5" />
                              <span className="font-black uppercase tracking-wider">{appliedCoupon.code}</span>
                              <div className="bg-black text-white px-2 py-0.5 text-[10px] font-black rounded-sm">
                                {appliedCoupon.type === 'percentage' ? `-${appliedCoupon.discount}%` : `-${formatPrice(appliedCoupon.discount)}`}
                              </div>
                            </div>
                            <button onClick={() => setAppliedCoupon(null)} className="w-8 h-8 flex items-center justify-center bg-white border-2 border-black hover:bg-red-500 hover:text-white transition-colors">
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-stretch border-4 border-black shadow-[4px_4px_0px_#000] bg-white overflow-hidden">
                            <input 
                              type="text" 
                              value={couponCodeInput} 
                              onChange={(e) => setCouponCodeInput(e.target.value.toUpperCase())}
                              placeholder={t("Enter code...", "أدخل الكود...")}
                              className="flex-1 min-w-0 bg-transparent px-4 py-3 font-black text-sm outline-none uppercase"
                            />
                            <button 
                              onClick={handleApplyCoupon}
                              disabled={!couponCodeInput.trim()}
                              className="bg-black text-white px-6 font-black text-sm uppercase hover:bg-[var(--c-orange)] disabled:opacity-30 transition-colors border-l-4 border-black shrink-0"
                            >
                              {t("Apply", "تطبيق")}
                            </button>
                          </div>
                        )}
                        {couponError && <p className="text-red-500 text-[10px] font-bold mt-2 uppercase">{couponError}</p>}
                      </div>
                      </>
                      ) : (
                        <div className="mb-8 p-6 border-4 border-black bg-[var(--c-lime)]/10 shadow-[4px_4px_0px_#000]">
                           <div className="flex items-center gap-3 mb-4">
                              <div className="w-10 h-10 rounded-full bg-[var(--c-lime)] flex items-center justify-center border-2 border-black">
                                 <Sparkles className="w-6 h-6" />
                              </div>
                              <h3 className="text-xl font-black uppercase">{t("Exclusive Inquiry", "استفسار عن عرض حصري")}</h3>
                           </div>
                           <p className="text-sm font-bold opacity-70 mb-4 leading-relaxed">
                              {t("This package is one of our special exclusive offers. To order, please use the chat or contact us via WhatsApp directly. Our team will handle your request immediately.", "هذه الباقة من عروضنا الحصرية الخاصة. للطلب، يرجى استخدام الدردشة أو التواصل عبر واتساب مباشرة. فريقنا سيتعامل مع طلبك فوراً.")}
                           </p>
                           <div className="bg-white border-2 border-black p-3 text-xs font-black uppercase flex items-center gap-2">
                              <Info className="w-4 h-4 text-[var(--c-orange)]" />
                              {t("No fields required. Just contact support.", "لا يتطلب ملء بيانات. فقط تواصل مع الدعم.")}
                           </div>
                        </div>
                      )}

                      <div className="mt-8 mb-8">
                        <button onClick={() => setAgreedToTerms(!agreedToTerms)} className={`w-full p-4 border-4 transition-all flex items-start gap-4 text-left ${agreedToTerms ? "bg-[var(--c-lime)] translate-x-1 translate-y-1 shadow-none" : "bg-white shadow-[4px_4px_0px_var(--c-ink)] hover:bg-[var(--c-lime)]/10"}`}>
                          <div className={`mt-1 w-6 h-6 shrink-0 border-4 border-[var(--c-ink)] flex items-center justify-center ${agreedToTerms ? 'bg-[var(--c-ink)]' : 'bg-white'}`}> {agreedToTerms && <CheckCircle className="w-4 h-4 text-white" />} </div>
                          <div className="text-xs font-bold leading-tight"> {lang === "ar" ? (<>أوافق على <span className="underline font-black">شروط الخدمة</span>، <span className="underline font-black">سياسة الخصوصية</span>، وحقوق المستخدم والموقع.</>) : (<>I agree to the <span className="underline font-black">Terms of Service</span>, <span className="underline font-black">Privacy Policy</span>, and User/Site Rights.</>)} </div>
                        </button>
                      </div>

                      {!isLoggedIn ? (
                        <button onClick={openLogin} className="w-full bg-[var(--c-purple)] text-white px-6 py-5 text-xl font-black uppercase flex items-center justify-center gap-2 transition-all shadow-[6px_6px_0px_var(--c-ink)] hover:translate-x-1 hover:translate-y-1 hover:shadow-none mb-8">
                          <LogIn className="w-6 h-6" /> {t("Login to Order", "سجل دخولك لطلب الشحن")}
                        </button>
                      ) : (
                        <div className="space-y-4">
                          {(() => {
                             const unitPrice = selectedPkg.discountedPrice !== undefined ? selectedPkg.discountedPrice : (typeof selectedPkg.price === 'number' ? selectedPkg.price : (parseInt(selectedPkg.price.replace(/\D/g, ""), 10) || 0));
                             const totalBase = unitPrice * quantity;
                             const gemsPrice = Math.ceil(totalBase / 0.9);
                             const hasEnough = balance >= gemsPrice;

                              if ((game.section && game.section !== 'games') || selectedPkg.isSpecial) {
                               return (
                                 <div className="flex flex-col gap-3">
                                   <button 
                                     onClick={submitServiceOrder} 
                                     disabled={!isFormValid || isVerifying} 
                                     className={`w-full bg-[#101010] text-white px-6 py-5 text-xl font-black uppercase flex items-center justify-center gap-2 transition-all shadow-[6px_6px_0px_#b084ff] hover:translate-x-1 hover:translate-y-1 hover:shadow-none ${(!isFormValid || isVerifying) ? "opacity-30 cursor-not-allowed grayscale" : "hover:bg-[#b084ff]"}`}
                                   >
                                     {isVerifying ? <Loader2 className="w-6 h-6 animate-spin" /> : <Send className="w-6 h-6" />} 
                                     {isVerifying ? t("Processing...", "جاري الطلب...") : t("Request via Chat", "طلب عبر الدردشة")}
                                   </button>
                                   <button 
                                     onClick={() => window.open(`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(t("Hello, I am interested in " + (selectedPkg?.nameAr || selectedPkg?.name) + " for " + game.name, "مرحباً، أنا مهتم بـ " + (selectedPkg?.nameAr || selectedPkg?.name) + " للعبة " + game.name))}`, "_blank")}
                                     className="w-full bg-[#25D366] text-white py-4 px-6 text-lg font-black uppercase flex items-center justify-center gap-2 border-4 border-black shadow-[6px_6px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all"
                                   >
                                     <Headphones className="w-6 h-6" /> {t("WhatsApp Contact", "تواصل عبر واتساب")}
                                   </button>
                                 </div>
                               );
                             }

                             return (
                               <>
                                 <button 
                                   onClick={submitGemOrder} 
                                   disabled={!isFormValid || isVerifying} 
                                   className={`w-full bg-[#101010] text-white px-6 py-5 text-xl font-black uppercase flex items-center justify-center gap-2 transition-all shadow-[6px_6px_0px_#b084ff] hover:translate-x-1 hover:translate-y-1 hover:shadow-none ${(!isFormValid || isVerifying) ? "opacity-30 cursor-not-allowed grayscale" : "hover:bg-[#b084ff]"}`}
                                 >
                                   {isVerifying ? <Loader2 className="w-6 h-6 animate-spin" /> : <GemIcon size={24} />} 
                                   {isVerifying ? t("Processing...", "جاري الدفع...") : `${t("Pay with Gems", "ادفع بالجواهر")} (${formatGems(gemsPrice)})`}
                                 </button>
                                 
                                 <button 
                                   onClick={() => setCheckoutStep(2)} 
                                   disabled={!isFormValid || isVerifying} 
                                   className="w-full bg-white text-black px-6 py-4 text-lg font-black uppercase flex items-center justify-center gap-2 border-4 border-black shadow-[6px_6px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all"
                                 >
                                   <CreditCard className="w-6 h-6" /> {t("Other Payment Methods", "وسائل دفع أخرى")}
                                 </button>
                               </>
                             );
                          })()}
                        </div>
                      )}
                    </div>
                  )}

                  {checkoutStep === 2 && (
                    <div className="animate-in fade-in slide-in-from-right duration-300">
                      <button onClick={() => setCheckoutStep(1)} className="flex items-center gap-2 text-xs font-black uppercase mb-6 hover:text-[var(--c-orange)]">
                        <ArrowLeft className="w-4 h-4" /> {t("Back to Info", "العودة للبيانات")}
                      </button>

                      <div className="space-y-6">
                        <div className="bg-white border-4 border-black p-4 shadow-[4px_4px_0px_#000]">
                          <label className="block text-[10px] font-black uppercase opacity-60 mb-2">{t("1. Select Payment Method", "1. اختر وسيلة الدفع")}</label>
                          <div className="grid grid-cols-1 gap-2">
                            {settings.paymentAccounts.map(acc => (
                              <button 
                                key={acc.id}
                                onClick={() => setPaymentMethod(acc.id)}
                                className={`flex items-center justify-between p-4 border-4 transition-all ${paymentMethod === acc.id ? "bg-[var(--c-lime)] border-black translate-x-1 translate-y-1 shadow-none" : "bg-white border-black shadow-[4px_4px_0px_#000] hover:bg-black/5"}`}
                              >
                                <span className="font-black uppercase">{acc.name}</span>
                                {paymentMethod === acc.id && <CheckCircle className="w-5 h-5" />}
                              </button>
                            ))}
                          </div>
                        </div>

                        {paymentMethod && (
                          <div className="bg-black text-white p-6 border-4 border-black shadow-[8px_8px_0px_var(--c-lime)] animate-in slide-in-from-top duration-300">
                            <label className="block text-[10px] font-black uppercase opacity-50 mb-3">{t("2. Transfer Details", "2. تفاصيل التحويل")}</label>
                            {(() => {
                              const acc = settings.paymentAccounts.find(a => a.id === paymentMethod);
                              if (!acc) return null;
                              return (
                                <div className="space-y-4">
                                  <div className="flex items-center justify-between bg-white/10 p-3 border-2 border-white/20">
                                    <div className="min-w-0">
                                      <p className="text-[10px] uppercase opacity-50">{acc.name}</p>
                                      <p className="text-xl font-black tracking-wider truncate">{acc.value}</p>
                                    </div>
                                    <button onClick={() => copyPaymentInfo(acc.value, 'acc')} className="p-2 hover:bg-white/20 transition-colors shrink-0">
                                      {copiedId === 'acc' ? <CheckCircle className="w-5 h-5 text-[var(--c-lime)]" /> : <Zap className="w-5 h-5" />}
                                    </button>
                                  </div>
                                  <p className="text-[10px] font-bold opacity-70 leading-relaxed uppercase">
                                    {t("Transfer the exact amount and upload the screenshot below for verification.", "قم بتحويل المبلغ المطلوب بالضبط وارفع صورة التحويل أدناه للتأكيد.")}
                                  </p>
                                </div>
                              );
                            })()}
                          </div>
                        )}

                        <div className="bg-white border-4 border-black p-4 shadow-[4px_4px_0px_#000]">
                          <label className="block text-[10px] font-black uppercase opacity-60 mb-4">{t("3. Upload Screenshot", "3. ارفع صورة التحويل")}</label>
                          <div className="relative group">
                            <input type="file" id="transfer-proof" onChange={handleProofUpload} className="hidden" accept="image/*" />
                            <label htmlFor="transfer-proof" className={`flex flex-col items-center justify-center p-8 border-4 border-dashed cursor-pointer transition-all ${transferProof ? "bg-[var(--c-lime)]/10 border-[var(--c-lime)]" : "bg-black/5 border-black/20 hover:bg-black/10 hover:border-black"}`}>
                              {transferProof ? (
                                <div className="text-center">
                                  <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-2" />
                                  <span className="text-xs font-black uppercase">{t("Image Selected", "تم اختيار الصورة")}</span>
                                </div>
                              ) : (
                                <div className="text-center">
                                  <ImagePlus className="w-12 h-12 opacity-30 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                                  <span className="text-xs font-black uppercase">{t("Click to Upload", "اضغط للرفع")}</span>
                                </div>
                              )}
                            </label>
                          </div>
                        </div>

                        <button 
                          onClick={submitOrder}
                          disabled={!transferProof || isVerifying}
                          className={`w-full bg-black text-white p-6 text-xl font-black uppercase shadow-[6px_6px_0px_var(--c-lime)] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all disabled:opacity-30 disabled:grayscale ${isVerifying ? "cursor-wait" : ""}`}
                        >
                          {isVerifying ? <Loader2 className="w-6 h-6 animate-spin mx-auto" /> : t("Confirm & Submit", "تأكيد وإرسال الطلب")}
                        </button>
                      </div>
                    </div>
                  )}

                  {checkoutStep === 4 && (
                    <div className="animate-in fade-in zoom-in duration-500 text-center py-8">
                       <div className="w-24 h-24 bg-[var(--c-lime)] border-4 border-black rounded-full flex items-center justify-center mx-auto mb-6 shadow-[8px_8px_0px_#000] rotate-3">
                          <CheckCircle className="w-14 h-14 text-black" />
                       </div>
                       
                       <h3 className="text-2xl font-black uppercase mb-2 tracking-tighter">{t("Request Received!", "تم استلام طلبك بنجاح!")}</h3>
                       <p className="text-sm font-bold opacity-70 mb-8 max-w-xs mx-auto">
                         {game.section && game.section !== 'games' 
                           ? t("Your service inquiry is being reviewed. Please stay online in the chat for the next 20 minutes.", "طلبك قيد المراجعة الآن. يرجى البقاء متصلاً في الدردشة خلال الـ 20 دقيقة القادمة.")
                           : t("The admin is verifying your payment. You'll receive a notification once the credits are added to your account.", "المسؤول يقوم بمراجعة عملية الدفع الآن. ستتلقى إشعاراً فور إضافة الرصيد إلى حسابك.")}
                       </p>
                       
                       <div className="bg-black/5 border-4 border-black border-dashed p-4 mb-8">
                           <p className="text-[10px] font-black uppercase opacity-60 mb-1">{t("Order Tracking ID", "رقم تتبع الطلب")}</p>
                           <p className="text-xl font-black tracking-[0.2em]">{orderCheck.orderId}</p>
                       </div>

                       <div className="flex flex-col gap-4">
                         {((game.section && game.section !== 'games') || selectedPkg?.isSpecial) && (
                           <div className="flex flex-col gap-3">
                             <button 
                               onClick={() => setChatOrderId(orderCheck.orderId)}
                               className="w-full bg-[var(--c-purple)] text-white py-4 px-6 font-black uppercase border-4 border-black shadow-[6px_6px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-3"
                             >
                               <MessageSquare className="w-6 h-6" />
                               {t("Open Chat Now", "افتح المحادثة الآن")}
                             </button>
                             <button 
                               onClick={() => window.open(`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(t("My Order ID is: ", "رقم طلبي هو: ") + orderCheck.orderId)}`, "_blank")}
                               className="w-full bg-[#25D366] text-white py-4 px-6 font-black uppercase border-4 border-black shadow-[6px_6px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-3"
                             >
                               <Headphones className="w-6 h-6" />
                               {t("Follow up on WhatsApp", "متابعة عبر واتساب")}
                             </button>
                           </div>
                         )}
                         <button onClick={() => setModalOpen(false)} className="w-full bg-black text-white px-6 py-4 font-black uppercase shadow-[6px_6px_0px_var(--c-lime)] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all">{t("Close & Track", "إغلاق ومتابعة")}</button>
                       </div>
                    </div>
                  )}

                  {checkoutStep === 5 && (
                    <div className="animate-in fade-in slide-in-from-right duration-300 py-4">
                      <button onClick={() => setCheckoutStep(0)} className="flex items-center gap-2 text-xs font-black uppercase mb-6 hover:text-[var(--c-orange)]">
                        <ArrowLeft className="w-4 h-4" /> {t("Back to Choice", "العودة للاختيار")}
                      </button>
                      <h3 className="text-xl font-black uppercase mb-6 text-center">{t("Choose Contact Channel", "اختر قناة التواصل")}</h3>
                      <div className="grid grid-cols-1 gap-4">
                        <button 
                          onClick={() => window.open(`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(t("Hello, I want to order " + (selectedPkg.nameAr || selectedPkg.name) + " for " + game.name, "مرحباً، أود طلب " + (selectedPkg.nameAr || selectedPkg.name) + " للعبة " + game.name))}`, "_blank")}
                          className="w-full bg-[#25D366] text-white border-4 border-black p-6 flex items-center justify-between group shadow-[6px_6px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-white text-[#25D366] flex items-center justify-center border-2 border-black">
                              <Headphones className="w-6 h-6" />
                            </div>
                            <div className="text-left rtl:text-right">
                              <p className="font-black uppercase text-lg leading-none">{t("WhatsApp Messenger", "تواصل عبر واتساب")}</p>
                              <p className="text-[10px] font-bold opacity-70 mt-1 uppercase">{t("External Chat App", "تطبيق خارجي")}</p>
                            </div>
                          </div>
                          <ArrowLeft className="w-6 h-6 rotate-180" />
                        </button>

                        <button 
                          onClick={() => {
                            if(!isLoggedIn) {
                              openLogin();
                            } else {
                              submitServiceOrder();
                            }
                          }}
                          className="w-full bg-white border-4 border-black p-6 flex items-center justify-between group shadow-[6px_6px_0px_[var(--c-purple)]] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-[var(--c-purple)] text-white flex items-center justify-center border-2 border-black">
                              <MessageSquare className="w-6 h-6" />
                            </div>
                            <div className="text-left rtl:text-right">
                              <p className="font-black uppercase text-lg leading-none text-black">{t("Live Site Chat", "تواصل داخل الموقع")}</p>
                              <p className="text-[10px] font-bold opacity-50 mt-1 uppercase text-black">{t("Internal Support System", "نظام دعم داخلي")}</p>
                            </div>
                          </div>
                          <ArrowLeft className="w-6 h-6 rotate-180 text-black" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Gem Warning Modal Overlay */}
            {showGemWarning && (
              <div className="absolute inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px]">
                <div className="relative w-full max-w-sm animate-in zoom-in duration-300">
                  <div className="absolute inset-0 bg-red-600 translate-x-2 translate-y-2 border-4 border-black" />
                  <div className="relative bg-white border-4 border-black p-6 text-center">
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-red-600">
                      <Info className="w-10 h-10 text-red-600 animate-pulse" />
                    </div>
                    <h3 className="text-xl font-black uppercase mb-2">{t("Insufficient Gems", "رصيد جواهر غير كافٍ")}</h3>
                    <p className="text-sm font-bold opacity-70 mb-6">
                      {lang === 'ar' 
                        ? `ينقصك ${missingGems} جوهرة لإتمام هذا الطلب. يرجى شحن رصيدك أولاً.`
                        : `You are missing ${missingGems} gems to complete this order. Please recharge your balance first.`}
                    </p>
                    <div className="flex flex-col gap-3">
                      <Link 
                        to="/buy-gems"
                        className="w-full bg-[var(--c-orange)] text-white py-4 font-black uppercase border-4 border-black shadow-[4px_4px_0px_#000] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all"
                      >
                        {t("Recharge Gems Now", "شحن الجواهر الآن")}
                      </Link>
                      <button 
                        onClick={() => setShowGemWarning(false)}
                        className="w-full bg-black/5 py-3 font-black uppercase text-xs hover:bg-black/10 transition-colors"
                      >
                        {t("Maybe Later", "ربما لاحقاً")}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Tutorial Video Modal */}
      {game.tutorialVideoUrl && (
        <VideoTutorialModal 
          isOpen={isTutorialOpen}
          onClose={() => setIsTutorialOpen(false)}
          videoUrl={game.tutorialVideoUrl}
          gameName={game.name}
        />
      )}

      {chatOrderId && (
        <UserOrderChatModal 
          orderId={chatOrderId} 
          onClose={() => setChatOrderId(null)} 
        />
      )}
    </>
  );
}
