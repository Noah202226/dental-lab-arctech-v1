"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { LogIn, Sun, Moon } from "lucide-react";
import { useAuthStore } from "@/app/store/useAuthStore";
import { useSettingsStore } from "@/app/store/useSettingsStore";

export function Navbar() {
  const openLogin = useAuthStore((state) => state.openLogin);

  // Use your Settings Store
  const { theme, setTheme } = useSettingsStore();

  // Local state to handle hydration (prevents server/client mismatch)
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // On mount, ensure the document class matches the persisted store value
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
  };

  return (
    <nav className="fixed top-0 w-full z-50 bg-white/70 dark:bg-[#021a15]/80 backdrop-blur-md border-b border-slate-200 dark:border-white/5 transition-all duration-500">
      <div className="container mx-auto px-6 h-20 flex items-center justify-between">
        {/* Logo Section */}
        <div className="flex items-center gap-4 group cursor-pointer">
          <div className="h-11 w-11 rounded-full bg-slate-900 dark:bg-white flex items-center justify-center border border-emerald-500/20 dark:border-[#dcbb78] shadow-lg transition-transform group-hover:scale-110">
            <span className="text-white dark:text-[#021a15] text-xl font-bold">
              :)
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-slate-900 dark:text-[#dcbb78] font-serif font-black tracking-[0.25em] text-sm uppercase">
              JFM EDCL
            </span>
            <span className="text-[9px] text-emerald-600/60 dark:text-white/40 tracking-[0.3em] font-bold uppercase">
              Precision Works
            </span>
          </div>
        </div>

        {/* Actions Section */}
        <div className="flex items-center gap-2 md:gap-6">
          {/* THEME TOGGLE (Synced with Zustand) */}
          <button
            onClick={toggleTheme}
            className="relative h-10 w-10 flex items-center justify-center rounded-full border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-600 dark:text-gold transition-all hover:scale-110 active:scale-95 overflow-hidden"
          >
            {/* Show nothing until mounted to prevent icon flicker */}
            {mounted &&
              (theme === "dark" ? (
                <Sun className="h-[1.2rem] w-[1.2rem] text-gold animate-in zoom-in spin-in-90 duration-300" />
              ) : (
                <Moon className="h-[1.2rem] w-[1.2rem] text-slate-600 animate-in zoom-in spin-in-90 duration-300" />
              ))}
          </button>

          <div className="h-6 w-px bg-slate-200 dark:bg-white/10 hidden sm:block" />

          {/* LOGIN BUTTON */}
          <Button
            onClick={openLogin}
            className="bg-slate-900 dark:bg-transparent text-white dark:text-[#dcbb78] border border-slate-900 dark:border-[#dcbb78]/50 hover:bg-slate-800 dark:hover:bg-[#dcbb78] dark:hover:text-[#021a15] transition-all duration-500 gap-2 px-4 md:px-8 rounded-full h-11 text-[10px] md:text-[11px] font-black uppercase tracking-widest"
          >
            <LogIn size={14} />
            <span className="hidden xs:inline">Operator Login</span>
          </Button>
        </div>
      </div>
    </nav>
  );
}
