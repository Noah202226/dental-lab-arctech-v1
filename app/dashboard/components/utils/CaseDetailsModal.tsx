import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Receipt,
  ClipboardList,
  Loader2,
  Trash2,
  Edit3,
  Save,
  Undo2,
} from "lucide-react";

interface CaseDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  caseData: any;
  payments: any[];
  onAddPayment: (amount: number, date: string, note: string) => Promise<void>;
  onDeletePayment: (paymentId: string, amount: number) => Promise<void>;
  onUpdateCase: (caseId: string, updatedData: any) => Promise<void>;
  isUpdating: boolean;
}

export function CaseDetailsModal(props: CaseDetailsModalProps) {
  const [mounted, setMounted] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Track the ID to prevent useEffect from overwriting local state while typing
  const [activeCaseId, setActiveCaseId] = useState<string | null>(null);

  // Payment States
  const [depositValue, setDepositValue] = useState("");
  const [paymentNote, setPaymentNote] = useState("");
  const [paymentDate, setPaymentDate] = useState(
    new Date().toISOString().split("T")[0],
  );

  // Case Edit States
  const [editData, setEditData] = useState({
    patientName: "",
    jobOrderNumber: "",
    price: 0,
    instruction: "",
  });

  useEffect(() => {
    setMounted(true);

    // Sync state ONLY if the case ID has changed or is being opened for the first time
    if (props.caseData && props.caseData.$id !== activeCaseId) {
      setEditData({
        patientName: props.caseData.patient || "",
        jobOrderNumber: props.caseData.jobOrder || "",
        price: props.caseData.price || 0,
        instruction: props.caseData.instruction || "",
      });
      setActiveCaseId(props.caseData.$id);
      setIsEditing(false); // Reset editing mode when switching cases
    }
  }, [props.caseData, activeCaseId]);

  if (!mounted || !props.isOpen || !props.caseData) return null;

  const balance = props.caseData.price - props.caseData.paidAmount;

  const handlePostPayment = async () => {
    const amount = Number(depositValue);
    if (amount <= 0) return;
    await props.onAddPayment(
      amount,
      new Date(paymentDate).toISOString(),
      paymentNote,
    );
    setDepositValue("");
    setPaymentNote("");
  };

  const handleUpdateSubmit = async () => {
    console.log(props.caseData.id, editData);
    // // Note: Ensure your parent function maps these keys to your Database schema
    await props.onUpdateCase(props.caseData.id, editData);
    setIsEditing(false);
  };

  return createPortal(
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4 bg-background/80 dark:bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-card dark:bg-slate-900 border border-border dark:border-slate-800 w-full max-w-3xl rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* --- HEADER --- */}
        <div className="p-6 border-b border-border dark:border-slate-800 flex justify-between items-center bg-muted/30 dark:bg-slate-900/50">
          <div className="flex items-center gap-4">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <span className="text-primary dark:text-indigo-400 font-mono text-[10px] font-black uppercase tracking-[0.2em]">
                  {props.caseData.jobOrder}
                </span>
                {!isEditing && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase border ${
                      props.caseData.status === "paid"
                        ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                        : "bg-primary/10 text-primary border-primary/20"
                    }`}
                  >
                    {props.caseData.status}
                  </span>
                )}
              </div>
              <h2 className="text-2xl font-serif text-foreground dark:text-slate-100">
                {isEditing ? "Edit Case Details" : props.caseData.patient}
              </h2>
            </div>

            <button
              onClick={() => setIsEditing(!isEditing)}
              className={`p-2.5 rounded-xl border transition-all ${
                isEditing
                  ? "bg-orange-500/10 border-orange-500/50 text-orange-600"
                  : "bg-background border-border hover:border-primary/50 text-muted-foreground hover:text-primary"
              }`}
            >
              {isEditing ? <Undo2 size={18} /> : <Edit3 size={18} />}
            </button>
          </div>

          <button
            onClick={props.onClose}
            className="p-3 hover:bg-muted rounded-full text-muted-foreground transition-all"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-8 space-y-8 overflow-y-auto custom-scrollbar">
          {isEditing ? (
            /* --- EDIT MODE LAYOUT --- */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in zoom-in-95 duration-200">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black text-muted-foreground tracking-widest ml-1">
                    Patient Name
                  </label>
                  <input
                    className="w-full bg-background border border-border rounded-2xl p-4 text-sm outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                    value={editData.patientName}
                    onChange={(e) =>
                      setEditData({ ...editData, patientName: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black text-muted-foreground tracking-widest ml-1">
                    Job Order #
                  </label>
                  <input
                    className="w-full bg-background border border-border rounded-2xl p-4 text-sm outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                    value={editData.jobOrderNumber}
                    onChange={(e) =>
                      setEditData({
                        ...editData,
                        jobOrderNumber: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black text-muted-foreground tracking-widest ml-1">
                    Total Price (₱)
                  </label>
                  <input
                    type="number"
                    className="w-full bg-background border border-border rounded-2xl p-4 text-sm font-mono outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                    value={editData.price}
                    onChange={(e) =>
                      setEditData({
                        ...editData,
                        price: Number(e.target.value),
                      })
                    }
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2 flex flex-col h-full">
                  <label className="text-[10px] uppercase font-black text-muted-foreground tracking-widest ml-1">
                    Lab Instructions
                  </label>
                  <textarea
                    className="flex-1 min-h-[150px] w-full bg-background border border-border rounded-[2rem] p-6 text-sm italic font-serif outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                    value={editData.instruction}
                    onChange={(e) =>
                      setEditData({ ...editData, instruction: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="md:col-span-2 pt-4">
                <button
                  onClick={handleUpdateSubmit}
                  disabled={props.isUpdating}
                  className="w-full bg-primary text-primary-foreground py-5 rounded-3xl font-black uppercase tracking-[0.2em] text-[10px] hover:brightness-110 disabled:opacity-50 transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-3"
                >
                  {props.isUpdating ? (
                    <Loader2 className="animate-spin" size={18} />
                  ) : (
                    <Save size={18} />
                  )}
                  Save Changes
                </button>
              </div>
            </div>
          ) : (
            /* --- VIEW MODE LAYOUT --- */
            <>
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-muted/20 dark:bg-slate-950 p-5 rounded-3xl border border-border dark:border-slate-800">
                  <p className="text-[9px] font-black text-muted-foreground dark:text-slate-500 uppercase mb-2 tracking-widest">
                    Total Price
                  </p>
                  <p className="text-xl font-mono font-bold text-foreground dark:text-slate-200">
                    ₱{props.caseData.price.toLocaleString()}
                  </p>
                </div>
                <div className="bg-emerald-500/5 dark:bg-slate-950 p-5 rounded-3xl border border-emerald-500/10 dark:border-slate-800">
                  <p className="text-[9px] font-black text-emerald-600 dark:text-emerald-500/60 uppercase mb-2 tracking-widest">
                    Paid
                  </p>
                  <p className="text-xl font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    ₱{props.caseData.paidAmount.toLocaleString()}
                  </p>
                </div>
                <div className="bg-primary/5 dark:bg-slate-950 p-5 rounded-3xl border border-primary/20 dark:border-indigo-500/20">
                  <p className="text-[9px] font-black text-primary dark:text-indigo-400 uppercase mb-2 tracking-widest">
                    Balance
                  </p>
                  <p className="text-xl font-mono font-bold text-primary dark:text-indigo-400">
                    ₱{balance.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <ClipboardList
                      size={16}
                      className="text-primary dark:text-indigo-500"
                    />
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                      Lab Instructions
                    </h3>
                  </div>
                  <div className="bg-muted/10 dark:bg-slate-950/50 p-6 rounded-4xl border border-border dark:border-slate-800 min-h-[180px]">
                    <p className="text-foreground/70 dark:text-slate-400 text-sm leading-relaxed italic font-serif">
                      "
                      {props.caseData.instruction ||
                        "No specific instructions provided."}
                      "
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Receipt size={16} className="text-primary" />
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                      Payment Ledger
                    </h3>
                  </div>
                  <div className="bg-muted/10 dark:bg-slate-950/50 rounded-4xl border border-border overflow-hidden">
                    <div className="max-h-48 overflow-y-auto custom-scrollbar divide-y divide-border">
                      {props.payments.length > 0 ? (
                        props.payments.map((p) => (
                          <div
                            key={p.$id}
                            className="p-4 flex justify-between items-center hover:bg-muted/50 transition-colors group"
                          >
                            <div className="flex flex-col">
                              <span className="text-xs font-bold">
                                {p.note || "Payment"}
                              </span>
                              <span className="text-[9px] text-muted-foreground">
                                {new Date(p.date).toLocaleDateString()}
                              </span>
                            </div>
                            <div className="flex items-center gap-4">
                              <span className="text-sm font-bold text-emerald-600">
                                +₱{p.amount.toLocaleString()}
                              </span>
                              <button
                                onClick={() =>
                                  props.onDeletePayment(p.$id, p.amount)
                                }
                                className="opacity-0 group-hover:opacity-100 p-2 text-muted-foreground hover:text-destructive transition-all"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-10 text-center opacity-20">
                          <p className="text-[10px] uppercase font-black">
                            No History
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {balance > 0 && (
                    <div className="bg-card dark:bg-slate-950 p-6 rounded-4xl border border-primary/20 shadow-xl space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <input
                          type="number"
                          placeholder="Amount"
                          className="bg-background border border-border rounded-2xl px-4 py-3 text-sm outline-none"
                          value={depositValue}
                          onChange={(e) => setDepositValue(e.target.value)}
                        />
                        <button
                          onClick={handlePostPayment}
                          className="bg-primary text-white rounded-2xl text-[10px] font-black uppercase"
                        >
                          Post
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
