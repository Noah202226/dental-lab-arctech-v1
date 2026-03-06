import React, { useMemo, useEffect } from "react";
import { Receipt, X, Calendar } from "lucide-react";
import { usePaymentStore } from "@/app/store/usePaymentStore";
import { useCaseStore } from "@/app/store/useCaseStore";

interface PaymentHistoryModalProps {
  client: any;
  isOpen: boolean;
  onClose: () => void;
}

export function PaymentHistoryModal({
  client,
  isOpen,
  onClose,
}: PaymentHistoryModalProps) {
  const { payments, fetchClinicHistory, isLoading } = usePaymentStore();
  const { cases } = useCaseStore();

  useEffect(() => {
    if (isOpen && client?.$id) {
      const caseIds = cases.map((c) => c.$id);
      fetchClinicHistory(client.$id, caseIds);
    }
  }, [isOpen, client?.$id, cases, fetchClinicHistory]);

  const history = useMemo(
    () => payments[`history_${client?.$id}`] || [],
    [payments, client?.$id],
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-[3rem] w-full max-w-4xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* HEADER */}
        <div className="p-8 border-b border-border/50 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-emerald-500 rounded-2xl text-white shadow-lg shadow-emerald-200">
              <Receipt size={24} />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-800 tracking-tight">
                {client.name} Ledger
              </h2>
              <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest">
                Full Financial Transaction History
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400"
          >
            <X size={24} />
          </button>
        </div>

        {/* TABLE BODY */}
        <div className="p-2">
          <div className="max-h-[60vh] overflow-y-auto custom-scrollbar rounded-4xl">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-white z-10">
                <tr>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-border">
                    Date
                  </th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-border">
                    Reference
                  </th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-border">
                    Method
                  </th>
                  <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-border text-right">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {history.length > 0 ? (
                  history.map((pay) => (
                    <tr
                      key={pay.$id}
                      className="hover:bg-slate-50 transition-colors group"
                    >
                      <td className="px-8 py-5">
                        <span className="text-sm font-bold text-slate-600">
                          {new Date(pay.date).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-slate-800">
                            {pay.note ||
                              (pay.caseId ? "Global Payment" : "Case Payment")}
                          </span>
                          {pay.caseId !== "GLOBAL" && (
                            <span className="text-[9px] font-black text-emerald-500 uppercase tracking-tighter">
                              Ref: {pay.caseId.slice(-6)}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <span className="text-[10px] font-black bg-slate-100 text-slate-500 px-2 py-1 rounded-lg italic">
                          {pay.method || "CASH"}
                        </span>
                      </td>
                      <td className="px-8 py-5 text-right">
                        <span className="text-lg font-mono font-black text-emerald-600">
                          +₱{pay.amount.toLocaleString()}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-32 text-center text-slate-300 italic font-medium"
                    >
                      {isLoading
                        ? "Fetching history..."
                        : "No transactions found."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* FOOTER SUMMARY */}
        <div className="p-8 bg-slate-50 border-t border-border/50 flex justify-between items-center">
          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
            Total Transactions: {history.length}
          </div>
          <button
            onClick={onClose}
            className="bg-slate-800 text-white px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-700 transition-all shadow-lg"
          >
            Close Ledger
          </button>
        </div>
      </div>
    </div>
  );
}
