"use client";

import { useEffect, useState } from "react";
import { useClientStore } from "@/app/store/useClientStore";
import { useCaseStore } from "@/app/store/useCaseStore";
import { useToastStore } from "@/app/store/useToastStore";
import {
  Loader2,
  X,
  Building2,
  Hash,
  Calendar,
  DollarSign,
  User,
  FileText,
  Clock,
  ShieldCheck,
} from "lucide-react";

export function AddCaseModal({
  isOpen,
  onClose,
  initialClientId,
}: {
  isOpen: boolean;
  onClose: () => void;
  initialClientId?: string;
}) {
  const { clients } = useClientStore();
  const { addCase, isLoading } = useCaseStore();
  const addToast = useToastStore((s) => s.addToast);
  const selectedClient = clients.find((c) => c.$id === initialClientId);
  const today = new Date().toISOString().split("T")[0];

  const [formData, setFormData] = useState({
    patientName: "",
    jobOrderNumber: "",
    dateIn: today,
    dueDate: "",
    price: "",
    clientId: "",
    status: "unpaid",
    instruction: "",
  });

  useEffect(() => {
    if (initialClientId)
      setFormData((prev) => ({ ...prev, clientId: initialClientId }));
  }, [initialClientId, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addCase({
        ...formData,
        price: Number(formData.price),
        paidAmount: 0,
      });
      addToast("Protocol successfully finalized.", "success");
      onClose();
    } catch (err) {
      addToast("Production entry failed.", "error");
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop - Adapts to theme brightness */}
      <div
        className="absolute inset-0 bg-slate-900/40 dark:bg-[#020817]/80 backdrop-blur-md dark:backdrop-blur-xl"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative bg-white dark:bg-[#020817] border border-slate-200 dark:border-white/10 w-full max-w-lg rounded-[2.5rem] p-10 shadow-2xl dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)] animate-in zoom-in-95 duration-300">
        {/* Thematic Accent Header Line */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-1 bg-emerald-500 rounded-b-full shadow-[0_20px_15px_rgba(16,185,129,0.3)]" />

        <button
          onClick={onClose}
          className="absolute top-8 right-8 text-slate-400 dark:text-white/20 hover:text-emerald-600 dark:hover:text-emerald-500 transition-all cursor-pointer"
        >
          <X size={20} />
        </button>

        <div className="text-center mb-8">
          <h2 className="text-3xl font-serif text-slate-900 dark:text-white mb-1">
            New Case Entry
          </h2>
          <p className="text-emerald-600 dark:text-emerald-500/60 text-[10px] uppercase tracking-[0.3em] font-black">
            Precision Production Protocol
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Clinic Display Block */}
          <div className="bg-emerald-50 dark:bg-emerald-500/5 border border-emerald-100 dark:border-emerald-500/20 rounded-2xl px-6 py-4 flex items-center gap-4">
            <div className="p-2 bg-white dark:bg-emerald-500/10 rounded-lg shadow-sm">
              <Building2
                size={18}
                className="text-emerald-600 dark:text-emerald-500"
              />
            </div>
            <div>
              <p className="text-[9px] uppercase text-emerald-600/50 dark:text-emerald-500/50 font-black tracking-widest">
                Clinical Partner
              </p>
              <p className="text-base text-slate-800 dark:text-white font-serif italic">
                {selectedClient?.clinicName || "Syncing Protocol..."}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <InputField
              label="JO Number"
              icon={<Hash size={14} />}
              placeholder="JO-000"
              onChange={(v: any) =>
                setFormData({ ...formData, jobOrderNumber: v })
              }
            />
            <InputField
              label="Patient Code"
              icon={<User size={14} />}
              placeholder="Identifier"
              onChange={(v: any) =>
                setFormData({ ...formData, patientName: v })
              }
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <InputField
              label="Date In"
              type="date"
              icon={<Clock size={14} />}
              value={formData.dateIn}
              onChange={(v: any) => setFormData({ ...formData, dateIn: v })}
              isAccent
            />
            <InputField
              label="Due Date"
              type="date"
              icon={<Calendar size={14} />}
              onChange={(v: any) => setFormData({ ...formData, dueDate: v })}
              isAccent
            />
          </div>

          <InputField
            label="Valuation (PHP)"
            type="number"
            icon={<DollarSign size={14} />}
            placeholder="0.00"
            onChange={(v: any) => setFormData({ ...formData, price: v })}
          />

          <div className="space-y-1.5">
            <label className="text-[9px] font-black text-slate-400 dark:text-white/30 uppercase tracking-[0.2em] ml-1">
              Lab Instructions
            </label>
            <div className="relative">
              <FileText
                className="absolute left-4 top-4 text-slate-300 dark:text-white/10"
                size={14}
              />
              <textarea
                className="w-full bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/5 rounded-2xl pl-11 pr-4 py-4 text-sm text-slate-900 dark:text-white focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 outline-none min-h-[100px] resize-none transition-all"
                placeholder="Specify technical details..."
                onChange={(e) =>
                  setFormData({ ...formData, instruction: e.target.value })
                }
              />
            </div>
          </div>

          {/* Status Toggle - Light/Dark Styles */}
          <div className="flex p-1.5 bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-white/5 rounded-2xl">
            <StatusBtn
              active={formData.status === "unpaid"}
              label="Unpaid"
              color="red"
              onClick={() => setFormData({ ...formData, status: "unpaid" })}
            />
            <StatusBtn
              active={formData.status === "paid"}
              label="Paid"
              color="emerald"
              onClick={() => setFormData({ ...formData, status: "paid" })}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-black uppercase text-[11px] tracking-[0.3em] shadow-lg hover:shadow-emerald-500/20 transition-all flex items-center justify-center gap-3 cursor-pointer disabled:opacity-50"
          >
            {isLoading ? (
              <Loader2 className="animate-spin" size={18} />
            ) : (
              <>
                <ShieldCheck size={18} /> Finalize Record
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

function InputField({
  label,
  icon,
  type = "text",
  placeholder,
  value,
  onChange,
  isAccent,
}: any) {
  return (
    <div className="space-y-1.5">
      <label
        className={`text-[9px] font-black uppercase tracking-[0.2em] ml-1 ${
          isAccent
            ? "text-emerald-600 dark:text-emerald-500"
            : "text-slate-400 dark:text-white/30"
        }`}
      >
        {label}
      </label>
      <div className="relative group">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 dark:text-white/10 group-focus-within:text-emerald-500 transition-colors">
          {icon}
        </span>
        <input
          type={type}
          value={value}
          required
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/5 rounded-xl pl-11 pr-4 py-4 text-sm text-slate-900 dark:text-white focus:border-emerald-500/50 outline-none transition-all scheme-light dark:scheme-dark"
        />
      </div>
    </div>
  );
}

function StatusBtn({ active, label, color, onClick }: any) {
  const styles: any = {
    red: active
      ? "bg-rose-500/10 text-rose-600 dark:text-rose-500 border border-rose-500/20 shadow-sm"
      : "text-slate-400 dark:text-white/20 hover:text-slate-600 dark:hover:text-white/40",
    emerald: active
      ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/20"
      : "text-slate-400 dark:text-white/20 hover:text-slate-600 dark:hover:text-white/40",
  };
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex-1 py-3.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all cursor-pointer ${styles[color]}`}
    >
      {label}
    </button>
  );
}
