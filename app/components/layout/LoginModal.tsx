"use client";

import { useAuthStore } from "@/app/store/useAuthStore";
import { AuthContainer } from "../../AuthContainer";
import { X } from "lucide-react";

export function LoginModal() {
  const { isLoginOpen, closeLogin } = useAuthStore();

  if (!isLoginOpen) return null;

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
      {/* Dynamic Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/60 dark:bg-black/90 backdrop-blur-md transition-all duration-500"
        onClick={closeLogin}
      />

      {/* Centered Modal Content */}
      <div className="relative z-10 w-full max-w-[450px] animate-in fade-in zoom-in duration-300">
        <button
          onClick={closeLogin}
          className="absolute -top-14 right-0 md:-right-14 text-slate-900 dark:text-white/50 hover:text-emerald-600 dark:hover:text-[#dcbb78] transition-colors p-2"
        >
          <X size={32} />
        </button>

        <AuthContainer />
      </div>
    </div>
  );
}
