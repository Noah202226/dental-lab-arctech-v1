import { Button } from "@/components/ui/button";
import { BadgeCheck, Clock, ShieldCheck } from "lucide-react";

export function Hero() {
  return (
    <section className="relative flex items-center overflow-hidden bg-slate-50 dark:bg-[#021a15] pt-25 transition-colors duration-500">
      {/* Dynamic Glow Background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-emerald-500/10 dark:bg-[#0f392b]/30 rounded-full blur-[160px] pointer-events-none w-full h-full" />

      <div className="container mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center relative z-10">
        {/* Left Side: Content */}
        <div className="space-y-10">
          <div className="inline-flex items-center rounded-full border border-emerald-600/20 dark:border-gold/30 bg-emerald-600/5 dark:bg-gold/5 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-700 dark:text-gold">
            Ma Aurelio Dental Clinic & Lab
          </div>

          <h1 className="text-6xl md:text-7xl font-serif leading-[1.1] text-slate-900 dark:text-white">
            Creating Beautiful <br />
            Smiles with{" "}
            <span className="text-emerald-600 dark:text-gold italic">
              Precision
            </span>{" "}
            <br />& Passion.
          </h1>

          <div className="border-l-2 border-emerald-600 dark:border-gold pl-6 space-y-3 max-w-md">
            <p className="text-lg font-medium text-slate-800 dark:text-white/90">
              "Two Experts, One Vision: Exceptional Smiles."
            </p>
            <p className="text-slate-500 dark:text-white/50 text-sm leading-relaxed">
              Experience the perfect synergy of clinical expertise and technical
              artistry delivered through state-of-the-art digital workflows.
            </p>
          </div>

          {/* Feature Badges */}
          <div className="flex flex-wrap gap-8 pt-6 border-t border-slate-200 dark:border-white/5">
            {["Digital Workflow", "Premium Materials", "Fast Turnaround"].map(
              (item) => (
                <div
                  key={item}
                  className="flex items-center gap-2 text-[10px] font-black text-slate-400 dark:text-white/40 uppercase tracking-[0.15em]"
                >
                  <BadgeCheck className="w-4 h-4 text-emerald-600 dark:text-gold" />
                  {item}
                </div>
              )
            )}
          </div>
        </div>

        {/* Right Side: Visuals */}
        <div className="relative h-[700px] hidden lg:flex items-center justify-center">
          {/* Large Decorative Circle */}
          <div className="absolute w-[550px] h-[550px] rounded-full border border-slate-200 dark:border-white/5 bg-white/50 dark:bg-linear-to-tr dark:from-white/5 dark:to-transparent flex items-center justify-center shadow-xl dark:shadow-inner">
            {/* Center Brand Card */}
            <div className="z-20 w-72 h-44 bg-white/80 dark:bg-black/60 backdrop-blur-3xl border border-slate-200 dark:border-white/10 rounded-2xl flex flex-col items-center justify-center text-center shadow-2xl">
              <div className="w-12 h-12 rounded-full bg-emerald-600/10 dark:bg-white/10 border border-emerald-600/20 dark:border-gold/30 mb-4 flex items-center justify-center">
                <span className="text-emerald-700 dark:text-gold text-xl font-bold">
                  :)
                </span>
              </div>
              <h3 className="text-emerald-800 dark:text-gold text-2xl font-serif tracking-widest uppercase">
                JFM EDCL
              </h3>
              <p className="text-slate-400 dark:text-white/40 text-[10px] uppercase tracking-widest mt-1 font-bold">
                Precision Works
              </p>
            </div>

            {/* Floating Quality Card */}
            <div className="absolute -right-4 top-1/4 w-44 bg-white/90 dark:bg-[#0a2e25]/80 backdrop-blur-xl border border-emerald-100 dark:border-gold/20 p-5 rounded-2xl shadow-xl transition-transform hover:scale-105">
              <ShieldCheck className="w-6 h-6 text-emerald-600 dark:text-gold mb-3" />
              <p className="text-[9px] text-slate-400 dark:text-white/40 uppercase font-black tracking-widest">
                Quality Assured
              </p>
              <p className="text-slate-800 dark:text-white font-serif text-lg italic">
                ISO Standards
              </p>
            </div>

            {/* Floating Speed Card */}
            <div className="absolute -left-10 bottom-1/4 w-36 bg-white/90 dark:bg-[#0a2e25]/80 backdrop-blur-xl border border-emerald-100 dark:border-gold/20 p-5 rounded-2xl shadow-xl">
              <Clock className="w-6 h-6 text-emerald-600 dark:text-gold mb-3" />
              <p className="text-[9px] text-slate-400 dark:text-white/40 uppercase font-black tracking-widest">
                Turnaround
              </p>
              <p className="text-slate-800 dark:text-white font-serif text-lg italic">
                3-5 Days
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
