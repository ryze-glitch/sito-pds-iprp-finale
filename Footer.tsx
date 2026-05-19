import React from 'react';

export default function Footer({ setView }: { setView: (v: string) => void }) {
  return (
    <footer className="bg-[#090a0f] border-t border-white/10 py-12 px-5 text-center relative z-10 font-light text-[#94a3b8] mt-auto">
      <p className="text-[0.9rem]">
        Sito Ufficiale della Polizia di Stato - Server IPRP | Solo a scopo Roleplay.
      </p>
      <p className="mt-2.5 text-[0.8rem] opacity-60">
        Creato da Ryze e DragonFire - IPRP
      </p>
    </footer>
  );
}