"use client"
import React, { useState, useEffect } from 'react';
import { Fingerprint, KeySquare, FileText, CheckCircle2, ShieldCheck, ArrowRight, ArrowLeft, AlertCircle, ShieldAlert, Info, AlertTriangle, LayoutDashboard, History, LogIn, LogOut, Check, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// --- IMPORTAZIONI FIREBASE ---
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut, User } from "firebase/auth";
import { getFirestore, collection, query, where, getDocs, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore";

// --- CONFIGURAZIONE FIREBASE ---
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

// ============================================================================
// STILI GLOBALI E COMPONENTI UI (Puro Tailwind, nessuna dipendenza NextUI)
// ============================================================================

const inputStyles = {
  inputWrapper: "bg-[#18181b] border-[#27272a] hover:border-[#3f3f46] focus-within:border-[#2563eb] transition-all rounded-xl shadow-sm h-14",
  label: "text-zinc-400 font-semibold tracking-wider text-xs",
  input: "text-white text-base font-medium"
};

const cardOptionStyles = {
  base: "inline-flex m-0 bg-[#18181b] hover:bg-[#27272a] items-center justify-between flex-row-reverse w-full cursor-pointer rounded-xl border transition-all p-4",
  label: "text-zinc-300 font-medium text-sm",
};

const smallCardOptionStyles = {
  base: "inline-flex m-0 bg-[#18181b] hover:bg-[#27272a] items-center rounded-xl border transition-all p-3 flex-1",
  label: "text-zinc-300 font-medium text-sm pl-2", 
};

const Spinner = ({ size = "md", color = "current" }: any) => {
  const sizeClasses: Record<string, string> = { sm: "w-4 h-4", md: "w-6 h-6", lg: "w-8 h-8" };
  const colorClasses: Record<string, string> = {
    primary: "text-[#2563eb]",
    white: "text-white",
    current: "text-current"
  };
  return (
    <svg className={`animate-spin ${sizeClasses[size] || sizeClasses.md} ${colorClasses[color] || "text-[#2563eb]"}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  );
};

const Chip = ({ children, color = "default", className = "" }: any) => {
  const colors: Record<string, string> = {
    success: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    danger: "bg-red-500/10 text-red-500 border-red-500/20",
    warning: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
    primary: "bg-[#2563eb]/10 text-[#2563eb] border-[#2563eb]/20",
    default: "bg-zinc-800 text-zinc-300 border-zinc-700"
  };
  const colorClass = colors[color] || colors.default;
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${colorClass} ${className}`}>
      {children}
    </span>
  );
};

const Button = ({ children, onPress, onClick, isDisabled, isLoading, startContent, endContent, className = "", fullWidth, variant }: any) => {
  let baseStyle = "flex items-center justify-center gap-2 rounded-xl font-bold uppercase tracking-widest text-[10px] transition-all duration-200 active:scale-95";
  if (fullWidth) baseStyle += " w-full";
  if (isDisabled || isLoading) baseStyle += " opacity-50 cursor-not-allowed pointer-events-none";

  let variantStyle = "bg-[#2563eb] text-white hover:bg-[#1d4ed8]"; 
  if (variant === "flat") {
    if (className.includes("text-red-500")) {
      variantStyle = "bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20";
    } else {
      variantStyle = "bg-[#2563eb]/10 text-[#2563eb] hover:bg-[#2563eb]/20 border border-[#2563eb]/20";
    }
  } else if (variant === "light") {
    variantStyle = "bg-transparent text-zinc-400 hover:text-white hover:bg-white/5";
  }

  const finalClass = className.includes("bg-") || className.includes("text-") 
    ? `${baseStyle} ${className}` 
    : `${baseStyle} ${variantStyle} ${className}`;

  return (
    <button onClick={onPress || onClick} disabled={isDisabled || isLoading} className={finalClass}>
      {isLoading ? <Spinner size="sm" color="white" /> : startContent}
      {!isLoading && children}
      {endContent}
    </button>
  );
};

const Input = ({ label, placeholder, value, onValueChange, type = "text", isRequired, classNames, className = "", readOnly, isInvalid, errorMessage, max, min, maxLength }: any) => (
  <div className={`flex flex-col gap-1.5 w-full text-left ${className}`}>
    {label && (
      <label className="text-zinc-400 font-semibold tracking-wider text-xs">
        {label} {isRequired && <span className="text-red-500">*</span>}
      </label>
    )}
    <div className={`bg-[#18181b] border ${isInvalid ? 'border-red-500' : 'border-[#27272a] focus-within:border-[#2563eb]'} transition-all rounded-xl shadow-sm h-14 flex items-center overflow-hidden ${classNames?.inputWrapper || ""} ${readOnly ? "opacity-70 cursor-not-allowed" : ""}`}>
       <input
         type={type}
         readOnly={readOnly}
         required={isRequired}
         placeholder={placeholder}
         value={value}
         max={max}
         min={min}
         maxLength={maxLength}
         onChange={(e) => onValueChange && onValueChange(e.target.value)}
         className="w-full h-full bg-transparent px-4 text-white text-base font-medium placeholder:text-zinc-600 outline-none"
       />
    </div>
    {isInvalid && errorMessage && (
      <span className="text-red-500 text-xs mt-1 font-medium text-left">{errorMessage}</span>
    )}
  </div>
);

const Textarea = ({ label, placeholder, value, onValueChange, isRequired, minRows = 4, classNames, className = "" }: any) => (
  <div className={`flex flex-col gap-1.5 w-full text-left ${className}`}>
    {label && (
      <label className="text-zinc-400 font-semibold tracking-wider text-xs font-secondary">
        {label} {isRequired && <span className="text-red-500">*</span>}
      </label>
    )}
    <div className="bg-[#18181b] border border-[#27272a] focus-within:border-[#2563eb] transition-all rounded-xl shadow-sm p-4">
      <textarea
        required={isRequired}
        placeholder={placeholder}
        value={value}
        rows={minRows}
        onChange={(e) => onValueChange && onValueChange(e.target.value)}
        className="w-full bg-transparent text-white text-base font-medium placeholder:text-zinc-600 outline-none resize-y"
      />
    </div>
  </div>
);

const Progress = ({ value }: any) => (
  <div className="w-full bg-[#27272a] rounded-full h-2 overflow-hidden">
    <div className="bg-[#2563eb] h-full transition-all duration-300 ease-out" style={{ width: `${value}%` }}></div>
  </div>
);

const Divider = ({ className = "" }: { className?: string }) => <hr className={`border-t border-[#27272a] w-full ${className}`} />;

const RadioGroup = ({ value, onValueChange, children, className = "", orientation = "vertical" }: any) => {
  const directionClass = orientation === "horizontal" ? "flex flex-row gap-4" : "flex flex-col gap-3";
  return (
    <div className={`${directionClass} ${className}`}>
      {React.Children.map(children, (child: any) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child as React.ReactElement<any>, {
            checked: (child.props as any).value === value,
            onValueChange: onValueChange
          });
        }
        return child;
      })}
    </div>
  );
};

const Radio = ({ checked, onValueChange, children, classNames, value }: any) => {
  const isSelected = checked;
  return (
    <div 
      onClick={() => onValueChange && onValueChange(value)} 
      className={`inline-flex m-0 bg-[#18181b] hover:bg-[#27272a] items-center justify-between flex-row-reverse w-full cursor-pointer rounded-xl border transition-all p-4 ${isSelected ? 'border-[#2563eb] bg-[#2563eb]/5' : 'border-[#27272a]'} ${classNames?.base || ''}`}
    >
      <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${isSelected ? 'border-[#2563eb]' : 'border-zinc-500'}`}>
        {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-[#2563eb]"></div>}
      </div>
      <span className={`text-zinc-300 font-medium text-sm transition-colors ${isSelected ? 'text-white font-semibold' : ''} ${classNames?.label || ''}`}>
        {children}
      </span>
    </div>
  );
};

function CustomAlert({ status = "default", title, description, icon: Icon, isLoading = false }: any) {
  const styles = {
    danger: "bg-red-500/10 border-red-500/20 text-red-500",
    accent: "bg-blue-500/10 border-blue-500/20 text-blue-400",
    warning: "bg-yellow-500/10 border-yellow-500/20 text-yellow-500",
    success: "bg-emerald-500/10 border-emerald-500/20 text-emerald-500",
    default: "bg-[#18181b] border-[#27272a] text-zinc-300"
  };

  return (
    <div className={`p-5 rounded-xl border flex gap-4 items-start ${styles[status as keyof typeof styles]}`}>
      <div className="mt-0.5 shrink-0">
        {isLoading ? <Spinner size="sm" color="current" /> : (Icon ? <Icon size={20} /> : <Info size={20} />)}
      </div>
      <div className="flex flex-col gap-1.5 text-left">
        <span className="font-bold text-base text-white">{title}</span>
        {description && <span className="text-sm opacity-80 leading-relaxed text-zinc-300">{description}</span>}
      </div>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function FormConcorso({ view = 'bando', setView }: { view?: string, setView?: (v: string) => void }) {
  const [mounted, setMounted] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  
  // STATI BLACKLIST ESTESI
  const [isCheckingBlacklist, setIsCheckingBlacklist] = useState(false);
  const [isBlacklisted, setIsBlacklisted] = useState(false);
  const [blacklistDocId, setBlacklistDocId] = useState("");
  const [blacklistData, setBlacklistData] = useState<any>(null);
  const [appelloText, setAppelloText] = useState("");
  const [isSendingAppeal, setIsSendingAppeal] = useState(false);
  const [appealError, setAppealError] = useState<string | null>(null);

  // STATI COOLDOWN
  const [isCooldown, setIsCooldown] = useState(false);
  const [nextAllowedDate, setNextAllowedDate] = useState<Date | null>(null);

  const [step, setStep] = useState(1);
  const [idBando, setIdBando] = useState("PDS-B-....");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // STATO DASHBOARD E STORICO
  const [storico, setStorico] = useState<any[]>([]);
  const [isLoadingStorico, setIsLoadingStorico] = useState(false);
  const [dashboardTab, setDashboardTab] = useState<'overview' | 'history' | 're-admission'>('overview');

  // Gestione Richieste Riammissione per Admin
  const [richiesteRiammissione, setRichiesteRiammissione] = useState<any[]>([]);
  const [isLoadingRichieste, setIsLoadingRichieste] = useState(false);

  const [formData, setFormData] = useState({
    nome: "", dataNascita: "", carichi: "", idoneita: "", patente: "", titolo: "",
    discordId: "", discordUser: "", etaOoc: "", motivazione: "", 
    q1: "", q2: "", q3: "", q4: "", q5: "", q6: ""
  });

  // FUNZIONI DI NAVIGAZIONE STEP
  const nextStep = () => setStep((prev) => Math.min(prev + 1, 3));
  const prevStep = () => setStep((prev) => Math.max(prev - 1, 1));

  // --- VALIDAZIONI RIGOROSE ---
  const isNomeValido = formData.nome.trim().split(/\s+/).length >= 2 && /^[a-zA-ZÀ-ÿ\s']+$/.test(formData.nome);
  
  const calculateAgeIT = (dateString: string) => {
    if (dateString.length !== 10) return 0;
    const parts = dateString.split('/');
    if (parts.length !== 3) return 0;
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10);
    const year = parseInt(parts[2], 10);
    
    const birthDate = new Date(year, month - 1, day);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const etaReale = calculateAgeIT(formData.dataNascita);
  const isDataValida = formData.dataNascita !== "" && formData.dataNascita.length === 10 && etaReale >= 18 && etaReale <= 80;

  const isEtaOocValida = formData.etaOoc !== "" && parseInt(formData.etaOoc) >= 16;

  const isStep1Valid = isNomeValido && isDataValida && formData.carichi !== "" && formData.idoneita !== "" && formData.patente !== "" && formData.titolo !== "";
  const isStep2Valid = formData.discordId !== "" && isEtaOocValida && formData.motivazione.trim() !== "";
  const isStep3Valid = formData.q1 !== "" && formData.q2 !== "" && formData.q3 !== "" && formData.q4 !== "" && formData.q5.trim() !== "" && formData.q6 !== "";

  const canGoNext = (step === 1 && isStep1Valid) || (step === 2 && isStep2Valid);
  const canSubmit = step === 3 && isStep3Valid;

  // Controllo ruolo Admin
  const isAdmin = currentUser && currentUser.email && [
    "ryze63131@gmail.com", 
    "admin@polizia-iprp.it"
  ].includes(currentUser.email.toLowerCase());

  const fetchStorico = async (emailTarget: string) => {
    setIsLoadingStorico(true);
    try {
      const q = query(collection(db, "candidature"), where("email", "==", emailTarget));
      const querySnapshot = await getDocs(q);
      const pratiche: any[] = [];
      querySnapshot.forEach((doc) => {
        pratiche.push({ id: doc.id, ...doc.data() });
      });
      
      pratiche.sort((a, b) => new Date(b.dataCreazione).getTime() - new Date(a.dataCreazione).getTime());
      setStorico(pratiche);

      // --- LOGICA COOLDOWN 5 GIORNI ---
      if (pratiche.length > 0) {
        const lastSubmissionDate = new Date(pratiche[0].dataCreazione);
        const fiveDaysInMs = 5 * 24 * 60 * 60 * 1000; // 5 giorni in millisecondi
        const timeSinceLast = new Date().getTime() - lastSubmissionDate.getTime();

        if (timeSinceLast < fiveDaysInMs) {
          setIsCooldown(true);
          setNextAllowedDate(new Date(lastSubmissionDate.getTime() + fiveDaysInMs));
        } else {
          setIsCooldown(false);
          setNextAllowedDate(null);
        }
      } else {
        setIsCooldown(false);
        setNextAllowedDate(null);
      }

    } catch (error) {
      console.error("Errore recupero storico:", error);
    }
    setIsLoadingStorico(false);
  };

  const triggerBlacklistCheck = async (email: string) => {
    setIsCheckingBlacklist(true);
    try {
      const q = query(collection(db, "blacklist-email"), where("Email", "==", email));
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        const docSnap = querySnapshot.docs[0];
        setBlacklistDocId(docSnap.id);
        setBlacklistData(docSnap.data());
        setIsBlacklisted(true);
      } else {
        setIsBlacklisted(false);
        setBlacklistDocId("");
        setBlacklistData(null);
      }
    } catch (error) {
      console.error("Errore controllo blacklist:", error);
    }
    setIsCheckingBlacklist(false);
  };

  const fetchRichiesteRiammissione = async () => {
    if (!isAdmin) return;
    setIsLoadingRichieste(true);
    try {
      const q = query(collection(db, "blacklist-email"), where("StatoRiammissione", "==", "In attesa"));
      const querySnapshot = await getDocs(q);
      const richieste: any[] = [];
      querySnapshot.forEach((doc) => {
        richieste.push({ id: doc.id, ...doc.data() });
      });
      setRichiesteRiammissione(richieste);
    } catch (error) {
      console.error("Errore recupero richieste:", error);
    }
    setIsLoadingRichieste(false);
  };

  const handleSendReAdmission = async () => {
    if (!appelloText.trim() || !blacklistDocId) return;
    setIsSendingAppeal(true);
    setAppealError(null);
    try {
      await updateDoc(doc(db, "blacklist-email", blacklistDocId), {
        StatoRiammissione: "In attesa",
        Appello: appelloText
      });
      setBlacklistData((prev: any) => ({
        ...prev,
        StatoRiammissione: "In attesa",
        Appello: appelloText
      }));
    } catch (error: any) {
      console.error("Errore invio riammissione:", error);
      setAppealError("Errore Permessi Firestore: Non sei autorizzato. Verifica le Regole del tuo database Firebase.");
    }
    setIsSendingAppeal(false);
  };

  const handleApproveReAdmission = async (idDocumento: string) => {
    try {
      await deleteDoc(doc(db, "blacklist-email", idDocumento));
      setRichiesteRiammissione(prev => prev.filter(item => item.id !== idDocumento));
      if (currentUser && currentUser.email) {
        await triggerBlacklistCheck(currentUser.email);
      }
    } catch (error) {
      console.error("Errore approvazione:", error);
    }
  };

  const handleRejectReAdmission = async (idDocumento: string) => {
    try {
      await updateDoc(doc(db, "blacklist-email", idDocumento), {
        StatoRiammissione: "Rifiutata"
      });
      setRichiesteRiammissione(prev => prev.filter(item => item.id !== idDocumento));
    } catch (error) {
      console.error("Errore rifiuto definitivo:", error);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      sessionStorage.setItem("pds_auth_logged", "true");
    } catch (error: any) {
      if (error.code !== 'auth/cancelled-popup-request' && error.code !== 'auth/popup-closed-by-user') {
        console.error("Errore login Google:", error);
      }
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      sessionStorage.removeItem("pds_auth_logged");
      window.location.reload();
    } catch (error) {
      console.error("Errore logout:", error);
    }
  };

  const handleSwitchAccount = async () => {
    try {
      await signOut(auth);
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({
        prompt: 'select_account' 
      });
      await signInWithPopup(auth, provider);
    } catch (error: any) {
      if (error.code !== 'auth/cancelled-popup-request' && error.code !== 'auth/popup-closed-by-user') {
        console.error("Errore durante il cambio account:", error);
      }
    }
  };

  useEffect(() => {
    setMounted(true);
    const currentCount = parseInt(localStorage.getItem('pds_bando_counter') || '1', 10);
    setIdBando(`PDS-B-${currentCount.toString().padStart(4, '0')}`);

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user && user.email) {
        await triggerBlacklistCheck(user.email);
        await fetchStorico(user.email);
      } else {
        // Reset totale degli stati se l'utente si è disconnesso
        setIsBlacklisted(false);
        setBlacklistDocId("");
        setBlacklistData(null);
        setStorico([]);
        setIsCooldown(false);
      }
      setIsCheckingAuth(false);
    });

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === 'DISCORD_TOKEN') {
        const accessToken = event.data.token;
        fetch("https://discord.com/api/users/@me", {
          headers: { Authorization: `Bearer ${accessToken}` }
        })
        .then(res => res.json())
        .then(data => {
          if (data.id) {
            setFormData(prev => ({ ...prev, discordId: data.id, discordUser: data.username }));
          }
        })
        .catch(err => {
          console.error("Errore recupero utente Discord", err);
          setErrorMsg("Impossibile convalidare Discord. Riprova.");
        });
      }
    };
    window.addEventListener('message', handleMessage);

    const hash = window.location.hash;
    if (hash && hash.includes("access_token")) {
      const params = new URLSearchParams(hash.substring(1));
      const accessToken = params.get("access_token");

      if (window.opener && accessToken) {
        window.opener.postMessage({ type: 'DISCORD_TOKEN', token: accessToken }, window.location.origin);
        window.close();
        return;
      }
    }

    return () => {
      unsubscribe();
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  useEffect(() => {
    if (view === 'dashboard' && dashboardTab === 're-admission') {
      fetchRichiesteRiammissione();
    }
  }, [view, dashboardTab]);

  const handleDiscordAuth = () => {
    const clientId = process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID;
    const redirectUri = encodeURIComponent(window.location.origin + window.location.pathname);
    const url = `https://discord.com/api/oauth2/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=token&scope=identify`;
    
    const width = 500;
    const height = 750;
    const left = window.screen.width / 2 - width / 2;
    const top = window.screen.height / 2 - height / 2;
    window.open(url, 'DiscordLogin', `width=${width},height=${height},left=${left},top=${top}`);
  };

  const handleFinalSubmit = async () => {
    if (!canSubmit || !currentUser?.email) return; 
    setIsSubmitting(true);
    setErrorMsg(null);
    
    const discordWebhook = "https://discord.com/api/webhooks/1499423985459396789/ZWpc7pE0UlBQC93Of_L-UpXhkH23BhpTOak772Pe-tR6DxBBJgdxEAoEqm9mpN8GxBXX";

    try {
      const cleanDiscordId = formData.discordId.replace(/\D/g, ""); 
      const qDisc = query(collection(db, "blacklist-discord"), where("ID-Discord", "==", cleanDiscordId));
      const discSnapshot = await getDocs(qDisc);
      
      const isBL = !discSnapshot.empty || isBlacklisted;
      
      let ic_data_format = formData.dataNascita;

      const ooc_discord_tag = cleanDiscordId.length > 15 ? `<@${cleanDiscordId}>` : formData.discordId || "Non specificato";
      const etaOOC = parseInt(formData.etaOoc) || 0;
      const hasFedina = (formData.carichi === "si" || formData.carichi === "sì");
      const hasAnam = (formData.idoneita === "si" || formData.idoneita === "sì");
      const hasPatente = (formData.patente === "si" || formData.patente === "sì") ? "Sì" : "No";
      const ooc_motivo = formData.motivazione.substring(0, 1000);

      let stato, authStr, col, icon;
      if (isBL) {
        stato = "NON IDONEO/A \u274C"; authStr = "BLACKLIST"; col = 16098816; icon = "https://i.imgur.com/R9Pq2EV.png"; 
      } else if (etaOOC < 16 || !hasFedina) {
        stato = "NON IDONEO/A \u274C"; authStr = "NON IDONEO"; col = 15548997; icon = "https://i.imgur.com/dP2iji0.png";
      } else {
        stato = "IDONEO/A \u2705"; authStr = "IDONEO"; col = 2336089; icon = "https://i.imgur.com/77i9SOf.png";
      }

      let score = 0;
      const ck = (val: string, corretta: string, display: string) => {
        const safeVal = val ? val.toLowerCase() : "";
        const isOk = safeVal.includes(corretta.toLowerCase());
        if (isOk) score += 5;
        return { v: isOk ? display : (val === "" || val === "N/A" ? "Nessuna risposta" : val.substring(0, 50)), p: isOk ? "5/5" : "0/5" };
      }

      const q1 = ck(formData.q1, "competenza generale", "Comp. Gen. di P.S.");
      const q2 = ck(formData.q2, "capo pattuglia", "L'Auto Polizia composta Capo Patt. e Guid.");
      const q3 = ck(formData.q3, "sub lege libertas", "Sub Lege Libertas");
      const q4 = ck(formData.q4, "pantera", "Pantera");
      const q5 = ck(formData.q5, "45", "45 mesi");
      const q6 = ck(formData.q6, "sovrintendente", "Sovr. C.C.");

      const descriptionText = `Nuova candidatura ricevuta\n\n**Notifica Accettazione:**\n\u0060\u0060\u0060\n- ${formData.nome} (${ic_data_format}) | ${ooc_discord_tag} | Risulta **${stato}**\n\u0060\u0060\u0060\n*Autenticazione Portale Google: ${currentUser.email}*`;

      let campiEmbed = [
        { name: "🪪 Nome e Cognome - IC", value: formData.nome || "N/A", inline: true },
        { name: "📅 Data di Nascita - IC", value: ic_data_format || "N/A", inline: true },
        { name: "🛡️ ID DISCORD", value: ooc_discord_tag, inline: true },
        { name: "📍 Età OOC", value: etaOOC.toString(), inline: true },
        { name: "🏫 Titolo di Studio", value: formData.titolo || "N/A", inline: true },
        { name: "⛓️ Fedina Penale Pulita?", value: hasFedina ? "Sì" : "No", inline: true },
        { name: "📄 Certificato Anamnestico", value: hasAnam ? "Sì" : "No", inline: true },
        { name: "📕 Patente Cat. B", value: hasPatente, inline: true },
        { name: "📋 Motivo", value: ooc_motivo || "N/A", inline: false }
      ];

      if (isBL) {
        campiEmbed.push({
          name: "⚠️ ATTENZIONE DIREZIONE",
          value: "\u0060\u0060\u0060\nIl Candidato Risulta nella Blacklist, pertanto, prima di pubblicare l'esito di questo bando, attendere che il Dirigente Generale verifichi la Blacklist e reagisca a Questo Modulo Con le seguenti Reazioni:\n\n🟢 | Se NON è presente e può Essere Accettato;\n🔴 | Se è presente nella Blacklist e va Rifiutato.\n\u0060\u0060\u0060",
          inline: false
        });
      } else {
        campiEmbed.push(
          { name: `📚 |  Teorico N.1 [${q1.p}]`, value: q1.v, inline: true },
          { name: `📚 |  Teorico N.2 [${q2.p}]`, value: q2.v, inline: true },
          { name: `📚 |  Teorico N.3 [${q3.p}]`, value: q3.v, inline: true },
          { name: `📐 |  Pratica N.1 [${q4.p}]`, value: q4.v, inline: true },
          { name: `📐 |  Pratica N.2 [${q5.p}]`, value: q5.v, inline: true },
          { name: `📐 |  Pratica N.3 [${q6.p}]`, value: q6.v, inline: true }
        );
      }

      const payload = {
        username: "Polizia di Stato [Bandi]",
        avatar_url: "https://i.imgur.com/gRzOXM3.png",
        content: "<@&1063132285752332338>",
        embeds: [{
          description: descriptionText,
          color: col,
          author: { name: `${score}/30 \u2022 ${authStr} | ${formData.nome} ${ic_data_format} | Età OOC: ${etaOOC}`, icon_url: icon },
          fields: campiEmbed,
          footer: { text: "Sistema Bandi PDS by Ryze", icon_url: "https://i.imgur.com/CaJVK56.png" },
          timestamp: new Date().toISOString()
        }]
      };

      const res = await fetch(discordWebhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error("Errore di trasmissione al database centrale.");

      await addDoc(collection(db, "candidature"), {
        email: currentUser.email,
        nomeIC: formData.nome,
        discordId: cleanDiscordId,
        idBando: idBando,
        dataCreazione: new Date().toISOString(),
        statoRisultato: stato,
        punteggio: score
      });

      const currentCount = parseInt(localStorage.getItem('pds_bando_counter') || '1', 10);
      localStorage.setItem('pds_bando_counter', (currentCount + 1).toString());
      
      setIsSubmitting(false);
      setIsSubmitted(true);
      fetchStorico(currentUser.email);

    } catch (error) {
      console.error(error);
      setErrorMsg("Errore di connessione ai server. Contattare l'amministratore di sistema.");
      setIsSubmitting(false);
    }
  };

  if (!mounted || isCheckingAuth || isCheckingBlacklist) {
    return (
      <div className="w-full min-h-[600px] flex items-center justify-center">
        <Spinner size="lg" color="primary" />
      </div>
    );
  }

  // --- STATO CITTADINO IN BLACKLIST ---
  if (isBlacklisted && !isAdmin) {
    return (
      <div className="w-full max-w-[1200px] mx-auto font-secondary mt-12 mb-12 px-4 flex justify-center items-center">
        <div className="bg-[#111113] border border-[#27272a] rounded-2xl shadow-2xl p-8 max-w-xl w-full text-center flex flex-col items-center">
          <ShieldAlert size={64} className="text-red-500 mb-6" />
          <h2 className="text-3xl font-bold text-white uppercase tracking-wider mb-2">EMAIL IN BLACKLIST</h2>
          <p className="text-zinc-400 text-sm mb-6">
            Il seguente indirizzo Email: <span className="text-white font-mono">{currentUser?.email}</span> risulta inserito nella Blacklist dei Bandi di Concorso.
          </p>
          
          <div className="w-full bg-[#18181b] border border-[#27272a] rounded-xl p-5 text-left mb-6 space-y-4">
            <div>
              <p className="text-[10px] text-zinc-500 uppercase tracking-wider">Durata Provvedimento</p>
              <p className="text-white font-bold">{blacklistData?.Durata || "Permanente"}</p>
            </div>
            <div>
              <p className="text-[10px] text-zinc-500 uppercase tracking-wider">Motivazione Provvedimento</p>
              <p className="text-white text-sm">{blacklistData?.Motivazione || "Violazione grave delle direttive concorsuali."}</p>
            </div>
          </div>

          {/* GESTIONE ISTANZA DI RIAMMISSIONE */}
          {(!blacklistData?.StatoRiammissione || blacklistData?.StatoRiammissione === "Nessuna") ? (
            <div className="w-full space-y-4 border-t border-[#27272a] pt-6 text-left">
              <h4 className="text-white font-bold text-sm uppercase tracking-wider">Invia Istanza di Riammissione</h4>
              <Textarea 
                placeholder="Spiega qui alla Direzione i motivi per cui ritieni opportuno essere riammesso..." 
                value={appelloText}
                onValueChange={setAppelloText}
                minRows={4}
              />
              <Button 
                isLoading={isSendingAppeal} 
                className="w-full bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-bold h-12 rounded-xl"
                onPress={handleSendReAdmission}
                isDisabled={!appelloText.trim()}
              >
                Invia Istanza di Riavvicinamento
              </Button>
              {appealError && <p className="text-red-500 font-medium text-xs mt-2">{appealError}</p>}
            </div>
          ) : blacklistData?.StatoRiammissione === "In attesa" ? (
            <div className="w-full">
              <CustomAlert status="warning" icon={AlertCircle} title="Istanza in Valutazione" description="La tua richiesta di riammissione è stata inoltrata. Il Dirigente Generale la prenderà in esame a breve." />
              <p className="text-xs text-zinc-500 mt-4 text-left font-mono bg-[#18181b] p-3 rounded-lg border border-[#27272a]"><strong>Il tuo appello:</strong> {blacklistData?.Appello}</p>
            </div>
          ) : (
            <div className="w-full">
              <CustomAlert status="danger" icon={ShieldAlert} title="Istanza Rifiutata" description="La tua istanza di riammissione è stata respinta in modo permanente." />
            </div>
          )}

          <Button fullWidth className="bg-white text-black font-bold uppercase tracking-widest text-xs h-12 rounded-xl hover:bg-zinc-200 mt-6 animate-pulse" onPress={handleSwitchAccount}>Cambia Account</Button>
        </div>
      </div>
    );
  }

  // --- STATO UTENTE NON LOGGATO ---
  if (!currentUser) {
    return (
      <div className="w-full max-w-[1200px] mx-auto font-secondary mt-12 mb-12 px-4 flex justify-center items-center">
        <div className="bg-[#111113] border border-[#27272a] rounded-2xl shadow-2xl p-12 max-w-lg w-full text-center flex flex-col gap-8 items-center">
          <img src="https://i.imgur.com/tkb2tfQ.png" alt="Logo" className="w-24 h-24 mx-auto object-contain" />
          <div>
            <h1 className="text-2xl font-bold text-white uppercase tracking-wider mb-2">Portale Reclutamento</h1>
            <p className="text-zinc-500 text-xs uppercase tracking-widest">Accesso Riservato</p>
          </div>
          <CustomAlert status="accent" icon={Info} title="Autenticazione" description="Per accedere all'applicativo concorsi è richiesta l'autenticazione tramite Google." />
          <Button 
            className="bg-[#2563eb] text-white hover:bg-[#1d4ed8] rounded-xl h-14 font-bold uppercase tracking-widest text-xs px-10 shadow-lg shadow-[#2563eb]/20 w-full"
            onPress={handleGoogleLogin}
            startContent={<LogIn size={18} />}
          >
            Accedi con Google
          </Button>
        </div>
      </div>
    );
  }

  // --- STATO COOLDOWN (Limite di 5 Giorni Raggiunto) ---
  if (isCooldown && view === 'bando' && !isSubmitted) {
    return (
      <div className="w-full max-w-[1200px] mx-auto font-secondary mt-12 mb-12 px-4 flex justify-center items-center">
        <div className="bg-[#111113] border border-[#27272a] rounded-2xl shadow-2xl p-10 max-w-xl w-full text-center flex flex-col items-center">
          <History size={64} className="text-yellow-500 mb-6" />
          <h2 className="text-3xl font-bold text-white uppercase tracking-wider mb-2">Limite Raggiunto</h2>
          <p className="text-zinc-400 text-sm mb-6">
            Hai già inoltrato una candidatura di recente. Per evitare abusi del sistema, è necessario attendere 5 giorni tra una richiesta e l'altra.
          </p>
          
          <div className="w-full bg-[#18181b] border border-[#27272a] rounded-xl p-5 text-left mb-8 space-y-2">
            <p className="text-[10px] text-zinc-500 uppercase tracking-wider">Nuovo Bando disponibile dal</p>
            <p className="text-white font-bold text-lg">
              {nextAllowedDate ? `${nextAllowedDate.toLocaleDateString("it-IT")} alle ${nextAllowedDate.toLocaleTimeString("it-IT", {hour: '2-digit', minute:'2-digit'})}` : "Prossimamente"}
            </p>
          </div>

          <Button fullWidth className="bg-[#2563eb] text-white font-bold uppercase tracking-widest text-xs h-14 rounded-xl hover:bg-[#1d4ed8] shadow-lg shadow-[#2563eb]/20" onPress={() => setView && setView('dashboard')}>
            Vai alla Dashboard
          </Button>
        </div>
      </div>
    );
  }

  // --- DASHBOARD ACCOUNT ---
  if (view === 'dashboard') {
    return (
      <div className="w-full max-w-[1200px] mx-auto font-secondary mt-8 mb-16 px-4 flex flex-col lg:flex-row gap-8">
        
        {/* SIDEBAR DASHBOARD */}
        <div className="w-full lg:w-[280px] shrink-0">
          <div className="bg-[#111113] border border-[#27272a] rounded-2xl shadow-xl overflow-hidden sticky top-32">
            <div className="p-6 border-b border-[#27272a] flex items-center gap-4">
               <img src={currentUser.photoURL || ""} referrerPolicy="no-referrer" className="w-12 h-12 rounded-full border-2 border-[#2563eb] object-cover" />
               <div className="flex flex-col overflow-hidden text-left">
                  <span className="text-white font-bold text-sm truncate">{currentUser.displayName || "Utente"}</span>
                  <span className="text-zinc-400 text-[10px] truncate">{currentUser.email}</span>
               </div>
            </div>
            <div className="p-4 flex flex-col gap-2">
              <button onClick={() => setDashboardTab('overview')} className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${dashboardTab === 'overview' ? 'bg-[#2563eb] text-white' : 'text-zinc-400 hover:text-white hover:bg-white/5'}`}>
                <LayoutDashboard size={18} /> Panoramica Profilo
              </button>
              <button onClick={() => setDashboardTab('history')} className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${dashboardTab === 'history' ? 'bg-[#2563eb] text-white' : 'text-zinc-400 hover:text-white hover:bg-white/5'}`}>
                <History size={18} /> Storico Candidature
              </button>
              {isAdmin && (
                <button onClick={() => setDashboardTab('re-admission')} className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${dashboardTab === 're-admission' ? 'bg-red-600 text-white shadow-lg' : 'text-red-400 hover:text-white hover:bg-red-500/10'}`}>
                  <ShieldAlert size={18} /> Gestione Riammissioni
                </button>
              )}
            </div>
          </div>
        </div>

        {/* CONTENUTO PRINCIPALE */}
        <div className="flex-1 bg-[#111113] border border-[#27272a] rounded-2xl shadow-2xl p-8 min-h-[500px]">
          <AnimatePresence mode="wait">
            {dashboardTab === 'overview' && (
              <motion.div key="overview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                 <h2 className="text-2xl font-bold text-white mb-6 uppercase tracking-wide text-left">Panoramica Account</h2>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-6 text-left">
                      <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-widest mb-4">Informazioni Base</h3>
                      <div className="space-y-4">
                        <div>
                          <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1">Nome Google</p>
                          <p className="text-white font-medium">{currentUser.displayName}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1">Indirizzo Email</p>
                          <p className="text-white font-medium">{currentUser.email}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1">Stato Verifica</p>
                          <Chip color={isBlacklisted ? "danger" : "success"} variant="flat" className="font-bold text-[10px] uppercase tracking-widest mt-1 border">
                            {isBlacklisted ? "Banned / Blacklist" : "Identità Valida"}
                          </Chip>
                        </div>
                      </div>
                   </div>
                   <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-6 flex flex-col justify-between text-left">
                      <div>
                        <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-widest mb-4">Statistiche Globali</h3>
                        <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1">Pratiche Protocolllate</p>
                        <p className="text-4xl font-black text-[#2563eb]">{storico.length}</p>
                      </div>
                      <div className="pt-6 mt-6 border-t border-[#27272a]">
                        <Button 
                          className="w-full bg-[#2563eb] text-white hover:bg-[#1d4ed8] rounded-xl h-12 font-bold uppercase tracking-widest text-[11px]" 
                          onPress={() => setView && setView('bando')}
                          isDisabled={isCooldown}
                        >
                          {isCooldown ? `Disponibile il ${nextAllowedDate ? nextAllowedDate.toLocaleDateString("it-IT") : ""}` : "Invia Nuovo Bando"}
                        </Button>
                      </div>
                   </div>
                 </div>
              </motion.div>
            )}

            {dashboardTab === 'history' && (
              <motion.div key="history" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                 <h2 className="text-2xl font-bold text-white mb-6 uppercase tracking-wide text-left">Archivio Esiti</h2>
                 {isLoadingStorico ? (
                   <div className="flex justify-center p-8"><Spinner color="primary" /></div>
                 ) : storico.length > 0 ? (
                   <div className="flex flex-col gap-4 text-left">
                     {storico.map((pratica) => (
                       <div key={pratica.id} className="bg-[#18181b] border border-[#27272a] rounded-xl p-5 flex flex-col md:flex-row justify-between md:items-center gap-4 hover:border-[#3f3f46] transition-all">
                         <div className="flex flex-col gap-1">
                           <span className="text-white font-bold text-sm tracking-wide">{pratica.nomeIC || "Candidato"}</span>
                           <span className="text-zinc-500 text-[11px] uppercase font-mono tracking-widest">{pratica.idBando} • Creata il {new Date(pratica.dataCreazione).toLocaleDateString("it-IT")}</span>
                         </div>
                         <Chip 
                           size="md" 
                           color={pratica.statoRisultato && pratica.statoRisultato.includes("❌") ? "danger" : "success"}
                           className="font-bold text-[10px] tracking-widest uppercase border"
                           variant="flat"
                         >
                           {pratica.statoRisultato}
                         </Chip>
                       </div>
                     ))}
                   </div>
                 ) : (
                   <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-12 text-center flex flex-col items-center">
                      <History size={48} className="text-zinc-700 mb-4" />
                      <p className="text-zinc-300 font-medium mb-2">Nessuna traccia trovata nel sistema.</p>
                      <p className="text-zinc-500 text-sm mb-6">Attualmente non hai protocollato nessuna richiesta per il concorso.</p>
                      <Button className="bg-[#2563eb] text-white hover:bg-[#1d4ed8] rounded-xl h-12 font-bold uppercase tracking-widest text-xs px-6" onPress={() => setView && setView('bando')}>
                        Compila il primo
                      </Button>
                   </div>
                 )}
              </motion.div>
            )}

            {/* SCHEDA GESTIONE RIAMMISSIONI (SOLO ADMIN) */}
            {dashboardTab === 're-admission' && isAdmin && (
              <motion.div key="re-admission" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                 <h2 className="text-2xl font-bold text-red-500 mb-6 uppercase tracking-wide text-left">Istante di Appello Riammissione</h2>
                 
                 {isLoadingRichieste ? (
                   <div className="flex justify-center p-8"><Spinner color="primary" /></div>
                 ) : richiesteRiammissione.length > 0 ? (
                   <div className="flex flex-col gap-6">
                     {richiesteRiammissione.map((richiesta) => (
                       <div key={richiesta.id} className="bg-[#18181b] border border-[#27272a] rounded-xl p-6 space-y-4 hover:border-red-500/30 transition-all text-left">
                          <div className="flex justify-between items-start border-b border-[#27272a] pb-3">
                            <div>
                              <p className="text-white font-bold text-base">{richiesta.Email}</p>
                              <p className="text-[11px] text-zinc-500">Motivazione: {richiesta.Motivazione} • Durata: {richiesta.Durata}</p>
                            </div>
                            <Chip color="warning" variant="flat">In attesa</Chip>
                          </div>
                          <div className="bg-[#09090b] p-4 rounded-lg border border-[#27272a]">
                            <p className="text-[11px] text-zinc-500 uppercase tracking-widest mb-1">Lettera di appello</p>
                            <p className="text-zinc-300 text-sm leading-relaxed">{richiesta.Appello}</p>
                          </div>
                          
                          <div className="flex gap-4 pt-2">
                             <Button 
                               className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold uppercase text-xs h-11 px-6 rounded-xl flex-1"
                               startContent={<Check size={16} />}
                               onPress={() => handleApproveReAdmission(richiesta.id)}
                             >
                               Approva e Riammetti
                             </Button>
                             <Button 
                               className="bg-red-600/10 border border-red-500/20 text-red-500 hover:bg-red-500/20 font-bold uppercase text-xs h-11 px-6 rounded-xl flex-1"
                               startContent={<X size={16} />}
                               onPress={() => handleRejectReAdmission(richiesta.id)}
                             >
                               Rifiuta Definitivamente
                             </Button>
                          </div>
                       </div>
                     ))}
                   </div>
                 ) : (
                   <div className="bg-[#18181b] border border-[#27272a] rounded-xl p-12 text-center flex flex-col items-center">
                      <CheckCircle2 size={48} className="text-emerald-500 mb-4" />
                      <p className="text-zinc-300 font-medium mb-2">Tutto in regola!</p>
                      <p className="text-zinc-500 text-sm">Non ci sono istanze di riammissione in attesa di valutazione.</p>
                   </div>
                 )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  }

  // --- VISTA COMPILAZIONE FORM CONCORSO ---
  return (
    <div className="w-full max-w-[1200px] mx-auto mt-8 mb-16 px-4 flex flex-col lg:flex-row gap-8">
      <AnimatePresence mode="wait">
        {!isSubmitted ? (
          <motion.div key="form-container" className="flex flex-col lg:flex-row gap-8 w-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {/* LATERALE FORM */}
            <div className="w-full lg:w-[340px] flex flex-col gap-6 shrink-0">
              <div className="bg-[#111113] border border-[#27272a] rounded-2xl p-6 shadow-xl">
                <div className="flex items-center gap-5 mb-6">
                  <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center p-2 shrink-0">
                    <img src="https://i.imgur.com/tkb2tfQ.png" alt="Logo" className="w-full h-full object-contain" />
                  </div>
                  <div className="text-left">
                    <h1 className="text-lg font-primary font-bold text-white uppercase tracking-wide leading-none mb-1.5">Polizia di Stato</h1>
                    <p className="text-[10px] text-[#3b82f6] font-bold uppercase tracking-widest">Questura Centrale</p>
                  </div>
                </div>
                <div className="flex flex-col gap-3">
                  <div className="bg-[#09090b] border border-[#27272a] rounded-xl p-4 flex flex-col gap-1.5 text-left">
                    <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">ID Bando</span>
                    <span className="text-lg font-mono font-bold text-white tracking-wider">{idBando}</span>
                  </div>

                  {/* BOX ACCOUNT NELLA SIDEBAR CON CAMBIO ACCOUNT */}
                  <div className="flex flex-col gap-3 mt-2">
                    <div className="bg-[#09090b] border border-[#27272a] rounded-xl p-4 flex items-center gap-4 shadow-inner text-left">
                       <div className="w-12 h-12 rounded-full border-2 border-[#2563eb] overflow-hidden shrink-0 bg-zinc-800">
                          {currentUser.photoURL && <img src={currentUser.photoURL} alt="Avatar" referrerPolicy="no-referrer" className="w-full h-full object-cover" />}
                       </div>
                       <div className="flex flex-col gap-0.5 overflow-hidden w-full">
                          <span className="text-white font-bold text-sm truncate">{currentUser.displayName || "Utente"}</span>
                          <span className="text-zinc-400 text-[10px] truncate">{currentUser.email}</span>
                          <div className="flex items-center gap-2 mt-1.5">
                             <span className="bg-[#18181b] border border-[#27272a] text-zinc-300 text-[9px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 shrink-0">
                               <span className="text-white font-black text-[10px]">G</span> GOOGLE
                             </span>
                             <span className="text-emerald-500 text-[9px] font-bold flex items-center gap-1 uppercase tracking-wider shrink-0">
                               <CheckCircle2 size={11} strokeWidth={3} /> Verificato
                             </span>
                          </div>
                       </div>
                    </div>

                    <Button 
                      onPress={handleSwitchAccount} 
                      variant="flat" 
                      startContent={<LogOut size={14} />} 
                      className="w-full bg-red-500/10 text-red-500 border border-red-500/20 font-bold uppercase tracking-widest text-[10px] h-11 rounded-xl hover:bg-red-500/20 transition-all"
                    >
                      Cambia Account
                    </Button>
                  </div>
                </div>
              </div>

              <div className="bg-[#111113] border border-[#27272a] rounded-2xl p-6 shadow-xl flex flex-col">
                <div className="mb-6">
                  <div className="flex justify-between items-end mb-3">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Avanzamento</span>
                    <span className="text-xs font-bold text-white font-mono bg-white/10 px-2.5 py-1 rounded-lg">{Math.round((step / 3) * 100)}%</span>
                  </div>
                  <Progress value={(step / 3) * 100} />
                </div>
                <div className="relative flex flex-col gap-6">
                  <div className="absolute left-[15px] top-4 bottom-4 w-px bg-[#27272a] -z-10"></div>
                  {[
                    { s: 1, icon: Fingerprint, label: "Dati Anagrafici", sub: "Generalità" },
                    { s: 2, icon: KeySquare, label: "Fascicolo Personale", sub: "Precedenti" },
                    { s: 3, icon: FileText, label: "Esame Teorico", sub: "Cultura Istituzionale" }
                  ].map((item) => (
                    <div key={item.s} className="flex items-center gap-4 relative bg-[#111113]">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${step === item.s ? 'bg-[#2563eb] border-[#2563eb] text-white shadow-[0_0_12px_rgba(37,99,235,0.4)]' : step > item.s ? 'bg-[#09090b] border-emerald-500/50 text-emerald-500' : 'bg-[#09090b] border-[#27272a] text-zinc-600'}`}>
                        {step > item.s ? <CheckCircle2 size={14} /> : <item.icon size={14} />}
                      </div>
                      <div className="flex flex-col gap-0.5 text-left">
                        <span className={`font-bold text-xs uppercase tracking-wider ${step === item.s ? 'text-white' : step > item.s ? 'text-zinc-300' : 'text-zinc-500'}`}>{item.label}</span>
                        <span className="text-[10px] text-zinc-500 font-medium">{item.sub}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* AREA FORM CENTRALE */}
            <div className="w-full lg:flex-1 flex flex-col">
              <div className="bg-[#111113] border border-[#27272a] rounded-2xl shadow-2xl flex-grow flex flex-col overflow-hidden">
                <div className="px-8 py-6 border-b border-[#27272a] bg-white/[0.02] text-left">
                  <h2 className="text-2xl font-bold text-white font-primary uppercase tracking-wide">Nuovo Concorso Allievi Agenti</h2>
                  <p className="text-sm text-zinc-400 mt-1.5">Compilazione elettronica per l'arruolamento nel Corpo.</p>
                </div>
                <div className="p-8 flex-grow bg-[#09090b]/50">
                  <AnimatePresence mode="wait">
                    <motion.div key={step} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.15 }} className="flex flex-col h-full">
                      {errorMsg && (
                        <div className="mb-8">
                          <CustomAlert status="danger" icon={AlertTriangle} title="Attenzione" description={errorMsg} />
                        </div>
                      )}
                      
                      {step === 1 && (
                        <div className="flex flex-col gap-10 text-left">
                          <div>
                            <div className="flex items-center justify-between mb-4">
                              <div className="flex items-center gap-3">
                                <span className="text-[#2563eb] font-mono font-bold text-sm">01.</span>
                                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Identificazione</h3>
                              </div>
                              <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">* Campi obbligatori</span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <Input 
                                isRequired 
                                label="Nome e Cognome IC" 
                                placeholder="Es: Mario Rossi" 
                                value={formData.nome} 
                                onValueChange={(val: string) => setFormData({...formData, nome: val})} 
                                isInvalid={formData.nome !== "" && !isNomeValido}
                                errorMessage={formData.nome !== "" && !isNomeValido ? "Inserisci nome e cognome reali (no numeri/simboli)" : undefined}
                                classNames={inputStyles} 
                              />
                              <Input 
                                isRequired 
                                type="text" 
                                maxLength={10}
                                label="Data di Nascita (IC)" 
                                placeholder="GG/MM/AAAA" 
                                value={formData.dataNascita} 
                                onValueChange={(val: string) => {
                                  let cleaned = val.replace(/\D/g, '');
                                  if (cleaned.length > 8) cleaned = cleaned.substring(0, 8);
                                  let formatted = cleaned;
                                  if (cleaned.length >= 3 && cleaned.length <= 4) {
                                    formatted = `${cleaned.substring(0, 2)}/${cleaned.substring(2)}`;
                                  } else if (cleaned.length >= 5) {
                                    formatted = `${cleaned.substring(0, 2)}/${cleaned.substring(2, 4)}/${cleaned.substring(4)}`;
                                  }
                                  setFormData({...formData, dataNascita: formatted});
                                }} 
                                isInvalid={(formData.dataNascita.length > 0 && formData.dataNascita.length < 10) || (formData.dataNascita.length === 10 && !isDataValida)}
                                errorMessage={formData.dataNascita !== "" && !isDataValida ? "Devi avere almeno 18 anni IC (GG/MM/AAAA)." : undefined}
                                classNames={inputStyles} 
                              />
                            </div>
                          </div>
                          <Divider />
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 text-left">
                            <div>
                              <div className="flex items-center gap-3 mb-4">
                                <span className="text-[#2563eb] font-mono font-bold text-sm">02.</span>
                                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Requisiti <span className="text-red-500">*</span></h3>
                              </div>
                              <div className="flex flex-col gap-4">
                                <div className="bg-[#18181b] p-4 rounded-xl border border-[#27272a]">
                                  <p className="text-white font-semibold text-sm mb-3">Fedina Penale e Carichi puliti?</p>
                                  <RadioGroup value={formData.carichi} onValueChange={(val: string) => setFormData({...formData, carichi: val})} className="flex gap-3">
                                    <Radio value="si" classNames={smallCardOptionStyles}>Sì</Radio>
                                    <Radio value="no" classNames={smallCardOptionStyles}>No</Radio>
                                  </RadioGroup>
                                </div>
                                <div className="bg-[#18181b] p-4 rounded-xl border border-[#27272a]">
                                  <p className="text-white font-semibold text-sm mb-3">Idoneità Psico-Fisica e Attitudinale?</p>
                                  <RadioGroup value={formData.idoneita} onValueChange={(val: string) => setFormData({...formData, idoneita: val})} className="flex gap-3">
                                    <Radio value="si" classNames={smallCardOptionStyles}>Sì</Radio>
                                    <Radio value="no" classNames={smallCardOptionStyles}>No</Radio>
                                  </RadioGroup>
                                </div>
                                <div className="bg-[#18181b] p-4 rounded-xl border border-[#27272a]">
                                  <p className="text-white font-semibold text-sm mb-3">Patente Cat. B?</p>
                                  <RadioGroup value={formData.patente} onValueChange={(val: string) => setFormData({...formData, patente: val})} className="flex gap-3">
                                    <Radio value="si" classNames={smallCardOptionStyles}>Sì</Radio>
                                    <Radio value="no" classNames={smallCardOptionStyles}>No</Radio>
                                  </RadioGroup>
                                </div>
                              </div>
                            </div>
                            <div>
                              <div className="flex items-center gap-3 mb-4">
                                <span className="text-[#2563eb] font-mono font-bold text-sm">03.</span>
                                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Titolo di Studio <span className="text-red-500">*</span></h3>
                              </div>
                              <RadioGroup value={formData.titolo} onValueChange={(val: string) => setFormData({...formData, titolo: val})} className="gap-4 w-full flex flex-col">
                                <Radio value="diploma" classNames={cardOptionStyles}>Diploma Superiore (Richiesto)</Radio>
                                <Radio value="laurea" classNames={cardOptionStyles}>Laurea in Giurisprudenza</Radio>
                                <Radio value="media" classNames={cardOptionStyles}>Licenza Media (Non Sufficiente)</Radio>
                              </RadioGroup>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {step === 2 && (
                        <div className="flex flex-col gap-10 text-left">
                          <div>
                            <div className="flex items-center justify-between mb-4">
                              <div className="flex items-center gap-3 text-left">
                                <span className="text-[#2563eb] font-mono font-bold text-sm">04.</span>
                                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Registrazione Telematica</h3>
                              </div>
                              <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">* Campi obbligatori</span>
                            </div>
                            <div className="mb-6">
                              <CustomAlert status="accent" icon={AlertCircle} title="Sistema Comunicazioni" description="Collegare l'account Discord è obbligatorio per essere convocati in Questura per il colloquio orale." />
                            </div>
                            <div className="flex flex-col md:flex-row gap-5 items-end">
                              <Input isRequired readOnly label="Identità (Discord)" placeholder="Richiesta autenticazione" value={formData.discordId ? `${formData.discordId} (${formData.discordUser})` : ''} classNames={{...inputStyles, input: "font-mono text-white"}} className="flex-grow" />
                              <Button onPress={handleDiscordAuth} isDisabled={formData.discordId !== ""} className={`h-14 px-8 font-bold text-xs uppercase tracking-wider rounded-xl w-full md:w-auto transition-all ${formData.discordId ? 'bg-[#18181b] text-emerald-500 border border-emerald-500/30' : 'bg-[#5865F2] text-white hover:bg-[#4752c4] shadow-lg'}`}>
                                {formData.discordId ? 'Autenticato' : 'Collega Account'}
                              </Button>
                            </div>
                            <div className="mt-8 text-left">
                              <Input 
                                isRequired 
                                type="number" 
                                label="Età Anagrafica (OOC)" 
                                placeholder="Requisito Minimo: 16" 
                                value={formData.etaOoc} 
                                onValueChange={(val: string) => setFormData({...formData, etaOoc: val})} 
                                classNames={inputStyles} 
                                className="max-w-[200px]" 
                                isInvalid={formData.etaOoc !== "" && !isEtaOocValida}
                                errorMessage={formData.etaOoc !== "" && !isEtaOocValida ? "Devi avere almeno 16 anni OOC." : undefined}
                              />
                            </div>
                          </div>
                          <div className="text-left">
                            <div className="flex items-center gap-3 mb-4">
                              <span className="text-[#2563eb] font-mono font-bold text-sm">05.</span>
                              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Lettera di Presentazione <span className="text-red-500">*</span></h3>
                            </div>
                            <Textarea isRequired label="Motivazione di Arruolamento" placeholder="Esponi i motivi che ti spingono ad entrare a far parte della Polizia di Stato..." minRows={6} value={formData.motivazione} onValueChange={(val: string) => setFormData({...formData, motivazione: val})} classNames={inputStyles} />
                          </div>
                        </div>
                      )}

                      {step === 3 && (
                        <div className="flex flex-col gap-8 text-left">
                          {isSubmitting && (
                            <CustomAlert status="accent" isLoading={true} title="Trasmissione in corso" description="Caricamento dei dati nel terminale SDI..." />
                          )}
                          <div className="flex justify-between items-center mb-[-10px]">
                            <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Rispondi a tutte le domande per continuare</span>
                          </div>
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div className="bg-[#18181b] p-5 rounded-xl border border-[#27272a]">
                              <h3 className="text-white font-semibold mb-4 text-xs">1. Qual è il tipo di servizio della Polizia? <span className="text-red-500">*</span></h3>
                              <RadioGroup value={formData.q1} onValueChange={(val: string) => setFormData({...formData, q1: val})} className="gap-3 flex flex-col">
                                <Radio value="competenza generale" classNames={cardOptionStyles}>Competenza Generale</Radio>
                                <Radio value="settoriale" classNames={cardOptionStyles}>Competenza Settoriale</Radio>
                              </RadioGroup>
                            </div>
                            <div className="bg-[#18181b] p-5 rounded-xl border border-[#27272a]">
                              <h3 className="text-white font-semibold mb-4 text-xs">2. Cos'è la Volante? <span className="text-red-500">*</span></h3>
                              <RadioGroup value={formData.q2} onValueChange={(val: string) => setFormData({...formData, q2: val})} className="gap-3 flex flex-col">
                                <Radio value="capo pattuglia" classNames={cardOptionStyles}>Pattuglia Base</Radio>
                                <Radio value="ufficio" classNames={cardOptionStyles}>Servizio d'Ufficio</Radio>
                              </RadioGroup>
                            </div>
                            <div className="bg-[#18181b] p-5 rounded-xl border border-[#27272a]">
                              <h3 className="text-white font-semibold mb-4 text-xs">3. Qual è il motto della Polizia? <span className="text-red-500">*</span></h3>
                              <RadioGroup value={formData.q3} onValueChange={(val: string) => setFormData({...formData, q3: val})} className="gap-3 flex flex-col">
                                <Radio value="sub lege libertas" classNames={cardOptionStyles}>Sub Lege Libertas</Radio>
                                <Radio value="nei secoli fedele" classNames={cardOptionStyles}>Nei Secoli Fedele</Radio>
                              </RadioGroup>
                            </div>
                            <div className="bg-[#18181b] p-5 rounded-xl border border-[#27272a]">
                              <h3 className="text-white font-semibold mb-4 text-xs">4. Animale simbolo Volante? <span className="text-red-500">*</span></h3>
                              <RadioGroup value={formData.q4} onValueChange={(val: string) => setFormData({...formData, q4: val})} className="gap-3 flex flex-col">
                                <Radio value="pantera" classNames={cardOptionStyles}>Pantera</Radio>
                                <Radio value="gazzella" classNames={cardOptionStyles}>Gazzella</Radio>
                              </RadioGroup>
                            </div>
                            <div className="bg-[#18181b] p-5 rounded-xl border border-[#27272a] flex flex-col justify-center">
                              <h3 className="text-white font-semibold mb-4 text-xs">5. Limite mesi avanzamento? (Es. 45) <span className="text-red-500">*</span></h3>
                              <Input isRequired placeholder="Es: 45" value={formData.q5} onValueChange={(val: string) => setFormData({...formData, q5: val})} classNames={inputStyles} />
                            </div>
                            <div className="bg-[#18181b] p-5 rounded-xl border border-[#27272a]">
                              <h3 className="text-white font-semibold mb-4 text-xs">6. Qualifica sotto Vice Ispettore? <span className="text-red-500">*</span></h3>
                              <RadioGroup value={formData.q6} onValueChange={(val: string) => setFormData({...formData, q6: val})} className="gap-3 flex flex-col">
                                <Radio value="sovrintendente" classNames={cardOptionStyles}>Sovrintendente</Radio>
                                <Radio value="agente" classNames={cardOptionStyles}>Agente Base</Radio>
                              </RadioGroup>
                            </div>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>
                <div className="px-8 py-5 border-t border-[#27272a] bg-[#111113] rounded-b-2xl flex justify-between items-center">
                   <Button onPress={prevStep} isDisabled={step === 1 || isSubmitting} startContent={<ArrowLeft size={16} />} className={`bg-transparent font-bold uppercase tracking-widest text-[11px] h-12 px-6 ${step === 1 ? 'opacity-0' : 'text-zinc-400 hover:text-white'}`}>Indietro</Button>
                    {step < 3 ? (
                      <Button color="primary" onPress={nextStep} isDisabled={!canGoNext} endContent={<ArrowRight size={16} />} className="font-bold uppercase tracking-widest text-[11px] px-10 bg-white text-black data-[disabled=true]:bg-white/10 data-[disabled=true]:text-white/30 hover:bg-zinc-200 rounded-xl h-12 transition-all">Avanti</Button>
                    ) : (
                      <Button color="primary" onPress={handleFinalSubmit} isDisabled={!canSubmit} isLoading={isSubmitting} className="font-bold uppercase tracking-widest text-[11px] px-10 bg-[#2563eb] text-white data-[disabled=true]:bg-[#2563eb]/50 data-[disabled=true]:text-white/50 rounded-xl hover:bg-[#1d4ed8] h-12 shadow-lg shadow-[#2563eb]/20 transition-all">{isSubmitting ? "Invio Dati..." : "Trasmetti Pratica"}</Button>
                    )}
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div key="success-screen" initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="w-full max-w-2xl mx-auto py-12">
            <div className="bg-[#111113] border border-[#27272a] rounded-2xl shadow-2xl p-14 text-center flex flex-col items-center relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1.5 bg-emerald-500"></div>
              <div className="w-24 h-24 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center mb-8">
                <ShieldCheck size={48} className="text-emerald-500" />
              </div>
              <h2 className="text-3xl font-primary font-bold uppercase text-white mb-3">Fascicolo Acquisito</h2>
              <p className="text-zinc-400 font-medium text-base">La tua domanda per l'arruolamento è stata protocollata.</p>
              <div className="w-full max-w-md bg-[#18181b] border border-[#27272a] p-8 rounded-xl mt-10 text-left shadow-inner">
                <p className="text-[11px] text-zinc-500 uppercase font-bold tracking-widest mb-2">ID Bando Protocollo</p>
                <div className="flex items-center justify-between">
                  <p className="text-2xl font-mono font-bold text-white mb-4">{idBando}</p>
                  <Chip color="success" variant="flat" size="md" className="font-bold uppercase text-[10px] tracking-widest mb-4 px-2 border">Verificato</Chip>
                </div>
                <Divider className="bg-[#27272a] mb-5" />
                <p className="text-sm text-zinc-400 leading-relaxed">Conserva l'identificativo. Verrai ricontattato tramite la radio o il terminale (Discord) qualora la documentazione risultasse idonea.</p>
              </div>
              <Button onPress={() => { setIsSubmitted(false); setView && setView('dashboard'); }} className="mt-10 font-bold uppercase tracking-widest text-xs px-12 h-14 bg-[#2563eb] text-white hover:bg-[#1d4ed8] rounded-xl shadow-lg shadow-[#2563eb]/20">Vai alla Dashboard</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}