"use client";
import { useToastStore } from "@/app/store/useToastStore";
import {
  CheckCircle,
  XCircle,
  X,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

export default function ToastContainer() {
  const { toasts, removeToast } = useToastStore();

  return (
    <div className="fixed bottom-10 right-10 z-9999 flex flex-col gap-4">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`
            relative overflow-hidden
            animate-in slide-in-from-right-full fade-in duration-500 ease-out
            flex items-center gap-5 p-6 rounded-4xl 
            bg-card/80 backdrop-blur-2xl border border-border shadow-2xl 
            min-w-[360px] max-w-md
          `}
        >
          {/* THEMATIC ACCENT LINE */}
          <div
            className={`absolute left-0 top-0 bottom-0 w-1.5 ${
              toast.type === "success" ? "bg-emerald-500" : "bg-rose-500"
            }`}
          />

          {/* ICON SECTION */}
          <div
            className={`p-3 rounded-2xl ${
              toast.type === "success" ? "bg-emerald-500/10" : "bg-rose-500/10"
            }`}
          >
            {toast.type === "success" ? (
              <ShieldCheck className="text-emerald-500" size={24} />
            ) : (
              <AlertCircle className="text-rose-500" size={24} />
            )}
          </div>

          {/* TEXT SECTION */}
          <div className="flex-1 space-y-1">
            <p
              className={`text-[10px] uppercase font-black tracking-[0.3em] ${
                toast.type === "success"
                  ? "text-emerald-600/60"
                  : "text-rose-600/60"
              }`}
            >
              {toast.type === "success" ? "Operation Verified" : "System Alert"}
            </p>
            <p className="text-foreground font-serif text-sm leading-tight">
              {toast.message}
            </p>
          </div>

          {/* CLOSE BUTTON */}
          <button
            onClick={() => removeToast(toast.id)}
            className="p-2 rounded-full hover:bg-foreground/5 text-foreground/20 hover:text-foreground transition-all duration-300"
          >
            <X size={18} />
          </button>
        </div>
      ))}
    </div>
  );
}
