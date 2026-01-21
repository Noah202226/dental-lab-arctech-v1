"use client";

import { useState } from "react";
import { account, ID } from "@/lib/appwrite";
import { useToastStore } from "@/app/store/useToastStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Loader2, UserPlus } from "lucide-react";

export function Register({ onSwitch }: { onSwitch: () => void }) {
  const [isLoading, setIsLoading] = useState(false);
  const addToast = useToastStore((s) => s.addToast);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await account.create(ID.unique(), email, password, name);
      addToast("Application successful. Please log in.", "success");
      setTimeout(onSwitch, 500);
    } catch (error: any) {
      addToast(error.message || "Registration failed.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-[#0a2e25]/90 backdrop-blur-3xl border border-slate-200 dark:border-white/10 rounded-[2.5rem] pt-24 pb-10 px-8 md:px-12 shadow-2xl relative transition-colors duration-500">
      <div className="absolute -top-16 left-1/2 -translate-x-1/2 z-20">
        <div className="w-32 h-32 rounded-full bg-white flex flex-col items-center justify-center border-4 border-slate-900 dark:border-[#dcbb78] shadow-2xl">
          <span className="text-slate-900 dark:text-[#021a15] text-3xl font-bold">
            :)
          </span>
        </div>
      </div>

      <div className="text-center mb-8">
        <h1 className="text-slate-900 dark:text-[#dcbb78] font-serif text-3xl tracking-wide">
          Join the Lab
        </h1>
        <p className="text-slate-400 dark:text-white/40 text-[10px] mt-2 uppercase tracking-[0.2em] font-black">
          New Partner Application
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleRegister}>
        <Input
          placeholder="Doctor / Clinic Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-900 dark:text-white h-12 rounded-xl"
        />
        <Input
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-900 dark:text-white h-12 rounded-xl"
        />
        <Input
          type="password"
          placeholder="Create Password (min 8 chars)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={8}
          className="bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-900 dark:text-white h-12 rounded-xl"
        />

        <Button
          type="submit"
          disabled={isLoading}
          className="w-full h-14 bg-emerald-600 dark:bg-[#dcbb78] text-white dark:text-[#021a15] hover:opacity-90 font-black uppercase tracking-widest text-xs mt-4 rounded-xl shadow-lg transition-all active:scale-95 flex gap-2"
        >
          {isLoading ? (
            <Loader2 className="animate-spin" size={16} />
          ) : (
            <UserPlus size={16} />
          )}
          {isLoading ? "Provisioning..." : "Request Access"}
        </Button>
      </form>

      <div className="mt-8 pt-6 border-t border-slate-100 dark:border-white/5 text-center">
        <button
          type="button"
          onClick={onSwitch}
          className="text-slate-500 dark:text-[#dcbb78] text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 mx-auto hover:text-emerald-600 dark:hover:text-white transition-colors"
        >
          <ArrowLeft size={12} /> Back to Login
        </button>
      </div>
    </div>
  );
}
