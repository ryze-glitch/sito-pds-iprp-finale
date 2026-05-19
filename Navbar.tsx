"use client"
import React, { useState, useEffect, useRef } from 'react';
import { LogOut, History, FileText, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// --- IMPORTAZIONI FIREBASE ---
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged, User } from "firebase/auth";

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
const googleProvider = new GoogleAuthProvider();

export default function Navbar({ view, setView }: { view: string, setView: (v: string) => void }) {
  const [user, setUser] = useState<User | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        sessionStorage.setItem("pds_auth_logged", "true");
      } else {
        sessionStorage.removeItem("pds_auth_logged");
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Errore durante il login Navbar:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setIsDropdownOpen(false);
      setView('home');
      window.location.reload();
    } catch (error) {
      console.error("Errore durante il logout Navbar:", error);
    }
  };

  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 w-[95%] max-w-[1200px] z-50">
      <nav className="nav-container rounded-full px-4 py-3 flex items-center justify-between bg-[#09090b]/90 backdrop-blur-md border border-white/10 shadow-2xl">
        
        {/* LOGO */}
        <div className="flex items-center gap-3 ml-2 hover:opacity-80 transition duration-300 cursor-pointer" onClick={() => setView('home')}>
            <img src="https://i.imgur.com/SUM8B5x.png" alt="Logo" className="h-7" />
            <span className="font-primary font-bold text-base tracking-wide uppercase text-white hidden sm:block">IPRP</span>
        </div>
        
        {/* MENU CENTRALE */}
        <div className="hidden lg:flex items-center bg-white/5 border border-white/5 rounded-full p-1 font-secondary font-semibold">
            <button onClick={() => setView('home')} className={`nav-link ${view === 'home' ? 'active text-white' : 'text-zinc-400 hover:text-white'} px-4 py-1.5 text-sm transition-all`}>Home</button>
            <button onClick={() => setView('notizie')} className={`nav-link ${view === 'notizie' ? 'active text-white' : 'text-zinc-400 hover:text-white'} px-4 py-1.5 text-sm transition-all`}>Notizie</button>
            
            <div className="relative group cursor-pointer">
                <button className="nav-link flex items-center gap-1 text-zinc-400 hover:text-white px-4 py-1.5 text-sm transition-all">Chi Siamo <ChevronDown size={12} className="ml-1 opacity-70" /></button>
                <div className="absolute hidden group-hover:flex flex-col top-full mt-2 left-1/2 -translate-x-1/2 w-[220px] bg-[#0f0f0f] border border-white/10 rounded-2xl p-2 shadow-2xl backdrop-blur-md z-[100]">
                    <button className="text-left px-4 py-3 hover:bg-white/10 rounded-xl text-sm text-[#94a3b8] hover:text-white transition"><i className="fas fa-user-tie w-4 text-center mr-2"></i> La Dirigenza</button>
                    <button className="text-left px-4 py-3 hover:bg-white/10 rounded-xl text-sm text-[#94a3b8] hover:text-white transition"><i className="fas fa-book w-4 text-center mr-2"></i> Storia</button>
                    <button className="text-left px-4 py-3 hover:bg-white/10 rounded-xl text-sm text-[#94a3b8] hover:text-white transition"><i className="fas fa-medal w-4 text-center mr-2"></i> Qualifiche</button>
                </div>
            </div>
            
            <button onClick={() => setView('prenotazioni')} className={`nav-link ${view === 'prenotazioni' ? 'active text-white' : 'text-zinc-400 hover:text-white'} px-4 py-1.5 text-sm transition-all`}>Prenota</button>
            <button onClick={() => setView('bando')} className={`nav-link ${view === 'bando' ? 'text-blue-500 font-bold hover:text-blue-400' : 'text-zinc-400 hover:text-white'} px-4 py-1.5 text-sm transition-all`}>Concorso</button>
        </div>

        {/* UTENTE / LOGIN */}
        {user ? (
          <div className="relative" ref={dropdownRef}>
            <div 
              className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-full pl-2 pr-4 py-1.5 cursor-pointer hover:bg-white/10 transition-colors"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              <img 
                src={user.photoURL || "https://i.imgur.com/6YGWw9x.png"} 
                alt="Avatar" 
                referrerPolicy="no-referrer" 
                className="w-8 h-8 rounded-full border border-[#2563eb] object-cover bg-zinc-800"
              />
              <div className="flex flex-col hidden sm:flex text-left">
                <span className="text-white text-xs font-bold truncate max-w-[100px]">{user.displayName || "Utente"}</span>
              </div>
            </div>

            <AnimatePresence>
              {isDropdownOpen && (
                <motion.div 
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-[calc(100%+12px)] w-[250px] bg-[#111113] border border-[#27272a] rounded-2xl shadow-2xl p-2 z-[100] flex flex-col"
                >
                  <div className="px-3 py-2 border-b border-[#27272a] mb-2">
                    <p className="font-semibold text-zinc-500 text-xs">Accesso effettuato come</p>
                    <p className="font-bold text-white text-sm truncate">{user.email}</p>
                  </div>
                  
                  <button 
                    onClick={() => { setView('bando'); setIsDropdownOpen(false); }}
                    className="flex items-center gap-3 px-3 py-3 hover:bg-[#18181b] text-zinc-300 hover:text-white rounded-xl text-sm transition-colors text-left"
                  >
                    <FileText size={16} className="text-[#2563eb] shrink-0" /> Nuovo Bando
                  </button>
                  
                  <button 
                    onClick={() => { setView('dashboard'); setIsDropdownOpen(false); }}
                    className="flex items-center gap-3 px-3 py-3 hover:bg-[#18181b] text-zinc-300 hover:text-white rounded-xl text-sm transition-colors text-left"
                  >
                    <History size={16} className="text-[#2563eb] shrink-0" /> Gestione Profilo
                  </button>
                  
                  <button 
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-3 py-3 hover:bg-red-500/10 text-red-500 hover:text-red-400 rounded-xl text-sm transition-colors mt-2 border-t border-[#27272a] rounded-t-none text-left"
                  >
                    <LogOut size={16} className="shrink-0" /> Disconnetti
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <button onClick={handleLogin} className="bg-white/10 border border-white/5 hover:bg-white text-white hover:text-black px-6 py-2.5 rounded-full text-xs font-primary font-bold uppercase transition duration-300 flex items-center gap-2">
              Login <i className="fas fa-lock"></i>
          </button>
        )}
      </nav>
    </div>
  );
}