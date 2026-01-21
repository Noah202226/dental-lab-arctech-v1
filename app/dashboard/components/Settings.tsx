"use client";

import { useSettingsStore } from "@/app/store/useSettingsStore";
import { Monitor, Clock, Type, CheckCircle2, Moon, Sun } from "lucide-react";
import { useToastStore } from "@/app/store/useToastStore";

export default function SettingsView() {
  const {
    appTitle,
    setAppTitle,
    timeFormat,
    setTimeFormat,
    showClock,
    toggleClock,
    theme,
    setTheme,
  } = useSettingsStore();

  const addToast = useToastStore((s) => s.addToast);

  const handleSave = () => {
    addToast("System preferences synchronized.", "success");
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-2xl">
      <header className="mb-10">
        <p className="text-foreground/20 text-[10px] uppercase tracking-[0.4em] font-black">
          Configuration for {appTitle}
        </p>
      </header>

      <div className="space-y-4">
        {/* INTERFACE THEME */}
        <div className="bg-card/50 border border-border rounded-3xl p-8 flex items-center justify-between transition-colors">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-amber-500/10 rounded-2xl text-amber-500">
              {theme === "dark" ? <Moon size={20} /> : <Sun size={20} />}
            </div>
            <p className="text-xs font-bold text-foreground/80 uppercase tracking-widest">
              Interface Theme
            </p>
          </div>
          <div className="flex bg-background p-1 rounded-xl border border-border">
            {[
              { id: "light", icon: <Sun size={12} />, label: "Light" },
              { id: "dark", icon: <Moon size={12} />, label: "Dark" },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTheme(t.id as "dark" | "light")}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer ${
                  theme === t.id
                    ? "bg-primary text-primary-foreground shadow-lg"
                    : "text-foreground/30 hover:text-foreground/60"
                }`}
              >
                {t.icon}
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* APP TITLE */}
        <div className="bg-card/50 border border-border rounded-3xl p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-colors">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-2xl text-primary">
              <Type size={20} />
            </div>
            <p className="text-xs font-bold text-foreground/80 uppercase tracking-widest">
              App Title
            </p>
          </div>
          <input
            type="text"
            value={appTitle}
            onChange={(e) => setAppTitle(e.target.value)}
            className="bg-background border border-border rounded-xl px-4 py-2 text-sm text-primary focus:ring-2 focus:ring-primary/20 outline-none w-full md:w-64 transition-all"
          />
        </div>

        {/* TIME FORMAT */}
        <div className="bg-card/50 border border-border rounded-3xl p-8 flex items-center justify-between transition-colors">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-2xl text-primary">
              <Clock size={20} />
            </div>
            <p className="text-xs font-bold text-foreground/80 uppercase tracking-widest">
              Time Format
            </p>
          </div>
          <div className="flex bg-background p-1 rounded-xl border border-border">
            {(["12h", "24h"] as const).map((fmt) => (
              <button
                key={fmt}
                onClick={() => setTimeFormat(fmt)}
                className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer ${
                  timeFormat === fmt
                    ? "bg-primary text-primary-foreground shadow-lg"
                    : "text-foreground/30 hover:text-foreground/60"
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>
        </div>

        {/* SHOW CLOCK */}
        <div className="bg-card/50 border border-border rounded-3xl p-8 flex items-center justify-between transition-colors">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-emerald-600/10 rounded-2xl text-emerald-500">
              <Monitor size={20} />
            </div>
            <p className="text-xs font-bold text-foreground/80 uppercase tracking-widest">
              Sidebar Clock
            </p>
          </div>
          <button
            onClick={toggleClock}
            className={`w-12 h-6 rounded-full relative transition-all duration-300 cursor-pointer ${
              showClock ? "bg-primary" : "bg-muted"
            }`}
          >
            <div
              className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm transition-all duration-300 ${
                showClock ? "right-1" : "left-1"
              }`}
            />
          </button>
        </div>

        <button
          onClick={handleSave}
          className="w-full mt-6 py-4 bg-primary hover:brightness-110 text-primary-foreground rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xl shadow-primary/10"
        >
          <CheckCircle2 size={16} /> Finalize Settings
        </button>
      </div>
    </div>
  );
}
