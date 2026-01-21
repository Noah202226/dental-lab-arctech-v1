"use client";

import { useState, useEffect, useMemo } from "react";
import {
  LayoutDashboard,
  Settings,
  LogOut,
  Plus,
  Loader2,
  ReceiptPoundSterlingIcon,
  Menu,
  X,
  ShieldCheck,
} from "lucide-react";
import { account } from "@/lib/appwrite";
import { useRouter } from "next/navigation";

// Stores
import { useClientStore } from "../store/useClientStore";
import { useToastStore } from "../store/useToastStore";
import { useAuthStore } from "../store/useAuthStore";
import { useCaseStore } from "../store/useCaseStore";
import { useSettingsStore } from "../store/useSettingsStore";

// Views
import OverviewView from "./components/OverviewView";
import ClinicsView from "./components/ClinicsView";
import CasesView from "./components/CasesView";
import SettingsView from "./components/Settings";
import ReportsView from "./components/ReportTab";

type Tab = "overview" | "clinics" | "cases" | "reports" | "settings";

export default function Dashboard() {
  const router = useRouter();
  const addToast = useToastStore((state) => state.addToast);

  // State
  const [mounted, setMounted] = useState(false);
  const [currentTab, setCurrentTab] = useState<Tab>("overview");
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isAddClientOpen, setIsAddClientOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Auth & Settings Store
  const { user, setUser, openLogin } = useAuthStore();
  const { timeFormat, showClock, appTitle, theme } = useSettingsStore();
  const { clients, fetchClients, isLoading, addClient } = useClientStore();
  const { fetchCasesByClient } = useCaseStore();

  // Form State
  const [clinicName, setClinicName] = useState("");
  const [dentist, setDentist] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [address, setAddress] = useState("");

  // Initialize
  useEffect(() => {
    setMounted(true);
    fetchClients();
    fetchCasesByClient();
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const displayTime = useMemo(() => {
    return currentTime.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
      hour12: timeFormat === "12h",
    });
  }, [timeFormat, currentTime]);

  const handleLogout = async () => {
    try {
      await account.deleteSession("current");
      setUser(null);
      addToast("Session terminated successfully.", "success");
      router.push("/");
      openLogin();
    } catch (error) {
      addToast("Failed to terminate session.", "error");
    }
  };

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addClient(clinicName, dentist, contactPerson, address);
      addToast(`${clinicName} registered successfully.`, "success");
      setIsAddClientOpen(false);
      setClinicName("");
      setDentist("");
      setContactPerson("");
      setAddress("");
    } catch (err) {
      addToast("Failed to register partner.", "error");
    }
  };

  const renderContent = () => {
    switch (currentTab) {
      case "overview":
        return <OverviewView onAddPartner={() => setIsAddClientOpen(true)} />;
      case "clinics":
        return <ClinicsView />;
      case "cases":
        return <CasesView />;
      case "reports":
        return <ReportsView />;
      case "settings":
        return <SettingsView />;
      default:
        return <OverviewView onAddPartner={() => setIsAddClientOpen(true)} />;
    }
  };

  if (!mounted) return null;

  return (
    <div className="flex min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground transition-colors duration-300">
      {/* --- MOBILE TOGGLE --- */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed top-6 right-6 z-50 p-3 bg-primary text-primary-foreground rounded-full shadow-2xl transition-transform active:scale-90"
      >
        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* --- SIDEBAR --- */}
      <aside
        className={`
          fixed top-0 right-0 h-full w-80 bg-card border-l border-border p-8 flex flex-col z-40
          transition-all duration-500 ease-in-out
          ${isMobileMenuOpen ? "translate-x-0" : "translate-x-full"} 
          lg:translate-x-0
        `}
      >
        {/* Profile Section */}
        <div className="mb-12 flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-background flex items-center justify-center border-2 border-primary mb-4 shadow-xl shadow-primary/10">
            <span className="text-primary text-2xl font-bold">
              {user?.name ? user.name.charAt(0).toUpperCase() : ":)"}
            </span>
          </div>
          <p className="text-foreground font-black text-xs tracking-[0.3em] uppercase">
            {user?.name || "JFM EDCL"}
          </p>
          <p className="text-foreground/30 text-[8px] uppercase tracking-widest mt-1 font-bold truncate w-full text-center px-4">
            {user?.email || "Precision Works"}
          </p>
          <div className="mt-4 flex items-center gap-2 px-3 py-1 bg-primary/5 rounded-full border border-primary/10">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[7px] text-primary/60 uppercase font-black tracking-widest">
              Authenticated
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="space-y-3 flex-1">
          <NavItem
            icon={<LayoutDashboard size={18} />}
            label="Overview"
            active={currentTab === "overview"}
            onClick={() => {
              setCurrentTab("overview");
              setIsMobileMenuOpen(false);
            }}
          />
          <NavItem
            icon={<ReceiptPoundSterlingIcon size={18} />}
            label="Reports"
            active={currentTab === "reports"}
            onClick={() => {
              setCurrentTab("reports");
              setIsMobileMenuOpen(false);
            }}
          />
          <NavItem
            icon={<Settings size={18} />}
            label="System Settings"
            active={currentTab === "settings"}
            onClick={() => {
              setCurrentTab("settings");
              setIsMobileMenuOpen(false);
            }}
          />
        </nav>

        {/* Clock Section */}
        {showClock && (
          <div className="mt-6 p-4 bg-background/50 border border-border rounded-2xl text-center">
            <p className="text-[9px] text-foreground/30 uppercase tracking-[0.2em] font-black mb-1">
              System Precision Time
            </p>
            <p className="text-primary text-2xl font-serif tracking-tighter">
              {displayTime}
            </p>
            <p className="text-foreground/40 text-[9px] uppercase tracking-widest mt-1 font-bold">
              {new Date().toLocaleDateString()}
            </p>
          </div>
        )}

        <button
          onClick={handleLogout}
          className="mt-8 flex items-center gap-3 text-foreground/40 hover:text-red-500 transition-all px-4 py-2 group cursor-pointer"
        >
          <LogOut
            size={16}
            className="group-hover:-translate-x-1 transition-transform"
          />
          <span className="font-bold text-[10px] uppercase tracking-[0.2em]">
            Terminate Session
          </span>
        </button>
      </aside>

      {/* --- MAIN CONTENT --- */}
      <main className="flex-1 lg:mr-80 p-6 md:p-12 transition-all">
        <header className="flex flex-col md:flex-row md:justify-between md:items-end gap-6 mb-12 md:mb-16">
          <div>
            <h2 className="text-3xl md:text-4xl font-serif text-primary tracking-tight mb-2">
              {appTitle || "Precision Records"}
            </h2>
            <div className="flex items-center gap-2">
              <ShieldCheck size={12} className="text-foreground/20" />
              <p className="text-foreground/30 text-[10px] uppercase tracking-[0.3em] font-bold">
                Centralized Precision Control
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsAddClientOpen(true)}
            className="flex items-center justify-center gap-3 bg-primary hover:brightness-110 text-primary-foreground px-8 py-3.5 rounded-full font-black text-[10px] uppercase tracking-widest transition-all hover:scale-105 active:scale-95 shadow-xl shadow-primary/10 cursor-pointer"
          >
            <Plus size={16} strokeWidth={3} /> Add New Client
          </button>
        </header>

        <div className="animate-in fade-in duration-700">{renderContent()}</div>

        {/* Promos Section */}
        {/* <section className="mt-12 p-6 md:p-8 bg-card border border-border rounded-3xl md:rounded-4xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 group hover:border-primary/30 transition-all">
          <div className="flex-1">
            <h4 className="text-primary font-black text-[9px] uppercase tracking-[0.4em] mb-2">
              Promos & Marketing
            </h4>
            <p className="text-foreground/40 text-xs italic font-serif leading-relaxed">
              "Exceptional Smiles through technical artistry." — New Zirconia
              sets available for premium partners.
            </p>
          </div>
          <button className="h-10 w-10 shrink-0 rounded-full border border-border flex items-center justify-center text-primary hover:bg-primary hover:text-primary-foreground transition-all cursor-pointer">
            <Plus size={16} />
          </button>
        </section> */}
      </main>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* --- ADD CLIENT MODAL --- */}
      {isAddClientOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-background/95 backdrop-blur-md"
            onClick={() => setIsAddClientOpen(false)}
          />
          <div className="relative bg-card border border-border w-full max-w-md rounded-[2.5rem] p-8 md:p-10 shadow-2xl">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-serif text-primary mb-1">
                New Client
              </h2>
              <p className="text-foreground/20 text-[9px] uppercase tracking-widest font-black">
                Add to Precision System
              </p>
            </div>
            <form className="space-y-5" onSubmit={handleAddClient}>
              {[
                {
                  label: "Clinic / Laboratory Name",
                  val: clinicName,
                  set: setClinicName,
                  ph: "Bright Smiles Dental",
                },
                {
                  label: "Dentist",
                  val: dentist,
                  set: setDentist,
                  ph: "Dr. Juan Dela Cruz",
                },
                {
                  label: "Contact Person",
                  val: contactPerson,
                  set: setContactPerson,
                  ph: "Ms. Maria Santos",
                },
                {
                  label: "Address",
                  val: address,
                  set: setAddress,
                  ph: "123 Main St, Manila",
                },
              ].map((field, i) => (
                <div key={i} className="space-y-1.5">
                  <label className="text-[9px] font-black text-primary uppercase tracking-widest ml-1">
                    {field.label}
                  </label>
                  <input
                    required
                    value={field.val}
                    onChange={(e) => field.set(e.target.value)}
                    className="w-full bg-background border border-border rounded-2xl px-5 py-4 text-sm text-foreground focus:border-primary/50 outline-none transition-all placeholder:text-foreground/10"
                    placeholder={field.ph}
                  />
                </div>
              ))}
              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setIsAddClientOpen(false)}
                  className="flex-1 py-4 text-foreground/30 font-bold uppercase text-[9px] tracking-widest cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 py-4 bg-primary text-primary-foreground rounded-2xl font-black uppercase text-[9px] tracking-widest flex items-center justify-center gap-2 cursor-pointer transition-all hover:brightness-110 active:scale-95"
                >
                  {isLoading ? (
                    <Loader2 className="animate-spin" size={14} />
                  ) : (
                    "Finalize Client"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function NavItem({
  icon,
  label,
  active,
  onClick,
}: {
  icon: any;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-4 px-6 py-4 rounded-2xl cursor-pointer transition-all ${
        active
          ? "bg-primary text-primary-foreground shadow-xl shadow-primary/10 scale-[1.02]"
          : "text-foreground/30 hover:bg-primary/5 hover:text-primary"
      }`}
    >
      {icon}
      <span className="font-bold text-[10px] uppercase tracking-[0.15em]">
        {label}
      </span>
    </div>
  );
}
