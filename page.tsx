"use client"
import React, { useState } from 'react';
import FormConcorso from '../components/FormConcorso';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function AppRouter() {
  const [view, setView] = useState('bando');

  return (
    <div className="dark text-foreground bg-background min-h-screen font-secondary relative">
      <div className="fixed inset-0 z-0 opacity-40 pointer-events-none" style={{ backgroundImage: "url('https://i.imgur.com/HYyxG9W.jpg')", backgroundSize: 'cover', backgroundPosition: 'center' }}></div>
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar view={view} setView={setView} />
        <main className="flex-grow pt-32 pb-20 px-6 w-full max-w-[1400px] mx-auto">
          {/* Gestione dinamica tra modulo concorso e dashboard profilo */}
          {(view === 'bando' || view === 'dashboard') && (
            <FormConcorso view={view} setView={setView} />
          )}
        </main>
        <Footer setView={setView} />
      </div>
    </div>
  );
}