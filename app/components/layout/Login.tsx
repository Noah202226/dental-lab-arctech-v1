"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { account } from "@/lib/appwrite";
import { useAuthStore } from "@/app/store/useAuthStore";
import { useToastStore } from "@/app/store/useToastStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { ShieldCheck, Loader2 } from "lucide-react";

export function Login({ onSwitch }: { onSwitch: () => void }) {
  const router = useRouter();
  const { setUser, closeLogin } = useAuthStore();
  const addToast = useToastStore((s) => s.addToast);

  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await account.createEmailPasswordSession(email, password);
      const userDetails = await account.get();
      setUser(userDetails);
      addToast("System Synchronized. Welcome back.", "success");
      closeLogin();
      router.push("/dashboard");
    } catch (error: any) {
      addToast(error.message || "Authentication failed", "error");
      setIsLoading(false);
    }
  };

  return (
    <div className="relative w-full z-10 font-sans">
      {/* Floating Brand Badge */}
      <div className="absolute -top-16 left-1/2 -translate-x-1/2 z-20">
        <div className="w-32 h-32 rounded-full bg-white dark:bg-white flex flex-col items-center justify-center border-4 border-slate-900 dark:border-[#dcbb78] shadow-2xl">
          <span className="text-slate-900 dark:text-[#021a15] text-3xl font-bold leading-none">
            :)
          </span>
          <div className="text-center mt-1">
            <p className="text-slate-900 dark:text-[#021a15] font-black text-[10px] tracking-tighter uppercase leading-none">
              JFM EDCEL
            </p>
            <p className="text-slate-400 dark:text-[#021a15]/40 text-[7px] uppercase tracking-tighter font-semibold">
              Precision Works
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-[#0a2e25]/60 backdrop-blur-3xl border border-slate-200 dark:border-white/10 rounded-[2.5rem] pt-24 pb-10 px-8 md:px-12 shadow-2xl transition-colors duration-500">
        <div className="text-center mb-10">
          <h1 className="text-slate-900 dark:text-[#dcbb78] font-serif text-3xl tracking-wide">
            JFM EDCL Login
          </h1>
          <p className="text-slate-400 dark:text-white/40 text-[10px] mt-2 uppercase tracking-[0.2em] font-black">
            Secure Operator Access
          </p>
        </div>

        <form className="space-y-5" onSubmit={handleLogin}>
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-emerald-700 dark:text-[#dcbb78] uppercase tracking-widest ml-1">
              Email Address
            </label>
            <Input
              type="email"
              placeholder="operator@clinic.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-900 dark:text-white h-12 rounded-xl focus:ring-emerald-500/20 dark:focus:ring-[#dcbb78]/20 transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-emerald-700 dark:text-[#dcbb78] uppercase tracking-widest ml-1">
              Password
            </label>
            <Input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-900 dark:text-white h-12 rounded-xl transition-all"
            />
          </div>

          <div className="flex items-center justify-between py-2">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="remember"
                className="border-slate-300 dark:border-[#dcbb78]/50 data-[state=checked]:bg-emerald-600 dark:data-[state=checked]:bg-[#dcbb78]"
              />
              <label
                htmlFor="remember"
                className="text-[10px] text-slate-400 dark:text-white/50 uppercase tracking-tighter font-black cursor-pointer"
              >
                Remember Me
              </label>
            </div>
            <button
              type="button"
              className="text-[10px] text-emerald-700 dark:text-[#dcbb78] font-black uppercase tracking-tighter"
            >
              Forgot Password?
            </button>
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full h-14 bg-slate-900 dark:bg-[#dcbb78] text-white dark:text-[#021a15] hover:opacity-90 font-black uppercase tracking-widest text-xs rounded-xl shadow-xl transition-all active:scale-95 flex gap-2"
          >
            {isLoading ? (
              <Loader2 className="animate-spin" size={18} />
            ) : (
              <ShieldCheck size={18} />
            )}
            {isLoading ? "Verifying..." : "Secure Login"}
          </Button>
        </form>

        <div className="mt-10 pt-8 border-t border-slate-100 dark:border-white/5 text-center">
          <p className="text-slate-400 dark:text-white/30 text-[10px] uppercase tracking-widest">
            Not a partner yet? <br />
            <button
              onClick={onSwitch}
              className="text-emerald-700 dark:text-[#dcbb78] font-black hover:underline mt-1"
            >
              Apply for an Account
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
