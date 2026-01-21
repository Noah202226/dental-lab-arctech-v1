"use client";

import { useEffect, useState } from "react";
import { account } from "@/lib/appwrite";
import { useAuthStore } from "@/app/store/useAuthStore";
import { useRouter, usePathname } from "next/navigation";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, setUser, setLoading, isLoading, openLogin } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();
  const [isCheckComplete, setIsCheckComplete] = useState(false);

  // 1. INITIAL AUTH CHECK (Runs ONCE on mount)
  useEffect(() => {
    const initAuth = async () => {
      try {
        setLoading(true);
        const sessionUser = await account.get();
        setUser(sessionUser);
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
        setIsCheckComplete(true);
      }
    };

    initAuth();
    // Empty dependency array ensures this only runs on app reload/mount
  }, [setUser, setLoading]);

  // 2. ROUTE PROTECTION LOGIC (Runs when user state or path changes)
  useEffect(() => {
    if (isLoading || !isCheckComplete) return;

    // SCENARIO A: User is NOT logged in
    if (!user) {
      // If trying to access protected routes (like dashboard), kick to landing
      if (pathname.startsWith("/dashboard")) {
        router.replace("/");
        openLogin(); // Auto-open login modal
      }
    }

    // SCENARIO B: User IS logged in
    else if (user) {
      // If trying to access public landing page, forward to dashboard
      if (pathname === "/") {
        router.replace("/dashboard");
      }
    }
  }, [user, isLoading, isCheckComplete, pathname, router, openLogin]);

  // --- DEEP DARK LOADING STATE ---
  if (isLoading || !isCheckComplete) {
    return (
      <div className="h-screen w-full bg-[#021a15] flex flex-col items-center justify-center z-50 fixed inset-0">
        <div className="w-20 h-20 rounded-full border-2 border-[#dcbb78]/20 border-t-[#dcbb78] animate-spin" />
        <p className="mt-6 text-[#dcbb78] text-[10px] uppercase tracking-[0.4em] font-black animate-pulse">
          Authenticating System
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
