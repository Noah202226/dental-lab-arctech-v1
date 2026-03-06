"use client";

import { useClientStore } from "@/app/store/useClientStore";
import {
  CalendarDays,
  ClipboardList,
  FileSpreadsheet,
  Loader2,
  Plus,
  Search,
  Settings2,
  Save,
  RotateCcw,
  Trash2,
  Wallet,
  X,
  Receipt,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AddCaseModal } from "./utils/AddCaseModal";
import { useCaseStore } from "@/app/store/useCaseStore";
import { useToastStore } from "@/app/store/useToastStore";
import { usePaymentStore } from "@/app/store/usePaymentStore";
import { CaseDetailsModal } from "./utils/CaseDetailsModal";

import XLSX from "xlsx-js-style"; // Ensure this is installed
import { PaymentHistoryModal } from "./PaymentHistoryModal";

// --- RESPONSIVE TABLE SKELETON ---
function TableSkeleton() {
  return (
    <>
      {[...Array(5)].map((_, i) => (
        <tr key={i} className="animate-pulse border-b border-border">
          <td className="px-4 md:px-8 py-6">
            <div className="h-4 w-32 bg-foreground/10 rounded-full mb-2" />
            <div className="h-2 w-20 bg-foreground/5 rounded-full" />
          </td>
          <td className="hidden md:table-cell px-8 py-6">
            <div className="h-3 w-24 bg-foreground/5 rounded-full" />
          </td>
          <td className="px-4 md:px-8 py-6 text-right md:text-left">
            <div className="h-6 w-20 bg-primary/10 rounded-full ml-auto md:ml-0" />
          </td>
          <td className="hidden lg:table-cell px-8 py-6">
            <div className="h-3 w-40 bg-foreground/5 rounded-full" />
          </td>
          <td className="px-4 md:px-8 py-6">
            <div className="flex justify-end gap-2">
              <div className="h-8 w-8 bg-foreground/5 rounded-lg" />
            </div>
          </td>
        </tr>
      ))}
    </>
  );
}
// --- RESPONSIVE CLIENT CASES MODAL ---
export function ClientCasesModal({
  client,
  onClose,
  onNewCase,
}: {
  client: any;
  onClose: () => void;
  onNewCase: () => void;
}) {
  const { cases, fetchCasesByClient, addClinicWidePayment, isLoading } =
    useCaseStore();
  const [searchQuery, setSearchQuery] = useState("");

  const { updateClient, isLoading: isClientLoading } = useClientStore();
  const { addToast } = useToastStore();

  const [globalAmount, setGlobalAmount] = useState("");
  const [globalDate, setGlobalDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const {
    payments,
    fetchPaymentsByClient,
    fetchClinicHistory,
    isLoading: isPaymentLoading,
  } = usePaymentStore();

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  useEffect(() => {
    if (client?.$id && cases.length >= 0) {
      // Extract all case IDs for this client
      const caseIds = cases.map((c) => c.$id);
      fetchClinicHistory(client.$id, caseIds);
    }
  }, [client.$id, cases]);

  // Access the data using the unique key we created
  // Retrieve the specific history for this client from the record object
  const history = useMemo(
    () => payments[`history_${client?.$id}`] || [],
    [payments, client?.$id],
  );
  // --- NEW STATE FOR EDITING CLIENT ---
  const [isEditingClient, setIsEditingClient] = useState(false);
  const [editFormData, setEditFormData] = useState({
    clinicName: client.clinicName,
    dentist: client.dentist,
    contactPerson: client.contactPerson,
    address: client.address,
  });

  // Handle Client Update
  const handleUpdateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateClient(client.$id, editFormData);
      addToast("Clinic details updated", "success");
      setIsEditingClient(false);
      onClose();
    } catch (error) {
      addToast("Failed to update clinic", "error");
    }
  };

  const { clientCases, totalValue, paidTotal, unpaidTotal } = useMemo(() => {
    const filtered = cases.filter((c: any) => c.clientId === client.$id);
    const totals = filtered.reduce(
      (acc, c: any) => {
        const price = Number(c.price) || 0;
        const paid = Number(c.paidAmount) || 0;
        acc.all += price;
        acc.paid += paid;
        acc.unpaid += price - paid;
        return acc;
      },
      { all: 0, paid: 0, unpaid: 0 },
    );

    return {
      clientCases: filtered,
      totalValue: totals.all,
      paidTotal: totals.paid,
      unpaidTotal: totals.unpaid,
    };
  }, [cases, client.$id]);

  // Filter based on the search input
  const displayCases = useMemo(() => {
    return clientCases.filter((c) => {
      const query = searchQuery.toLowerCase();
      const patient = (c.patientName || "").toLowerCase();
      const jo = (c.jobOrderNumber || "").toLowerCase();
      return patient.includes(query) || jo.includes(query);
    });
  }, [clientCases, searchQuery]);

  useEffect(() => {
    if (client?.$id) fetchCasesByClient(client.$id);
  }, [client.$id]);

  // --- FINAL PROFESSIONAL EXPORT WITH STATUS COLORING ---
  const handleExportExcel = () => {
    const fileName = `SOA_${client.clinicName.replace(
      /\s+/g,
      "_",
    )}_${new Date().toLocaleDateString()}.xlsx`;

    // 1. DATA PREPARATION (Headers & Table)
    const reportHeader = [
      ["STATEMENT OF ACCOUNT"],
      [client.clinicName.toUpperCase()],
      [`Address: ${client.address || "N/A"}`],
      [`Contact Person: ${client.contactPerson || "N/A"}`],
      [`Date Generated: ${new Date().toLocaleDateString()}`],
      [], // Spacer Row
    ];

    const tableHeader = [
      [
        "DATE IN",
        "JO #",
        "PATIENT",
        "DUE DATE",
        "TOTAL PRICE",
        "PAID AMOUNT",
        "BALANCE",
        "STATUS",
      ],
    ];

    const data = clientCases.map((c) => [
      c.dateIn ? new Date(c.dateIn).toLocaleDateString() : "N/A",
      c.jobOrderNumber,
      c.patientName,
      c.dueDate ? new Date(c.dueDate).toLocaleDateString() : "N/A",
      Number(c.price) || 0,
      Number(c.paidAmount) || 0,
      (Number(c.price) || 0) - (Number(c.paidAmount) || 0),
      c.status.toUpperCase(),
    ]);

    const summary = [
      [],
      ["", "", "", "", "TOTAL BILLING:", totalValue],
      ["", "", "", "", "TOTAL PAID:", paidTotal],
      ["", "", "", "", "OUTSTANDING BALANCE:", unpaidTotal],
    ];

    const ws = XLSX.utils.aoa_to_sheet([
      ...reportHeader,
      ...tableHeader,
      ...data,
      ...summary,
    ]);

    // 2. GLOBAL STYLES
    const titleStyle = {
      font: { bold: true, sz: 18, color: { rgb: "1e40af" } },
    };
    const subTitleStyle = {
      font: { bold: true, sz: 12, color: { rgb: "334155" } },
    };
    const headerStyle = {
      font: { bold: true, color: { rgb: "FFFFFF" }, sz: 10 },
      fill: { fgColor: { rgb: "0f172a" } },
      alignment: { horizontal: "center", vertical: "center" },
      border: { bottom: { style: "medium", color: { rgb: "000000" } } },
    };

    // Apply Header Styling
    ws["A1"].s = titleStyle;
    ws["A2"].s = subTitleStyle;

    // Apply Table Header Styling (Row 7)
    const headerRowIdx = 6;
    for (let c = 0; c <= 7; c++) {
      const cellRef = XLSX.utils.encode_cell({ r: headerRowIdx, c: c });
      if (ws[cellRef]) ws[cellRef].s = headerStyle;
    }

    // 3. ROW-BY-ROW FORMATTING (Currency & Status Colors)
    const dataStartRow = 7;
    const dataEndRow = dataStartRow + data.length;

    for (let r = dataStartRow; r < dataEndRow; r++) {
      // Right-align currency columns (E, F, G)
      [4, 5, 6].forEach((c) => {
        const cellRef = XLSX.utils.encode_cell({ r: r, c: c });
        if (ws[cellRef]) {
          ws[cellRef].z = '"₱"#,##0.00';
          ws[cellRef].s = {
            alignment: { horizontal: "right" },
            font: { sz: 10 },
          };
        }
      });

      // Status Column (H) - Conditional Coloring
      const statusCellRef = XLSX.utils.encode_cell({ r: r, c: 7 });
      const statusValue = ws[statusCellRef]?.v;

      let statusColor = "334155"; // Default Slate
      if (statusValue === "PAID") statusColor = "16a34a"; // Green
      if (statusValue === "UNPAID") statusColor = "dc2626"; // Red
      if (statusValue === "PARTIAL") statusColor = "2563eb"; // Blue

      if (ws[statusCellRef]) {
        ws[statusCellRef].s = {
          font: { bold: true, color: { rgb: statusColor }, sz: 9 },
          alignment: { horizontal: "center" },
          fill: { fgColor: { rgb: "f8fafc" } },
        };
      }
    }

    // 4. SUMMARY SECTION STYLING
    const summaryRowStart = dataEndRow + 1;
    const footerColors = ["0f172a", "16a34a", "dc2626"]; // Black, Green, Red

    for (let i = 0; i < 3; i++) {
      const labelRef = XLSX.utils.encode_cell({ r: summaryRowStart + i, c: 4 });
      const valRef = XLSX.utils.encode_cell({ r: summaryRowStart + i, c: 5 });

      if (ws[labelRef]) {
        ws[labelRef].s = {
          font: { bold: true, color: { rgb: footerColors[i] } },
          alignment: { horizontal: "right" },
        };
      }
      if (ws[valRef]) {
        ws[valRef].z = '"₱"#,##0.00';
        ws[valRef].s = {
          font: { bold: true, color: { rgb: footerColors[i] } },
          alignment: { horizontal: "right" },
          fill: { fgColor: { rgb: "f1f5f9" } },
        };
      }
    }

    // 5. COLUMN WIDTHS
    ws["!cols"] = [
      { wch: 12 },
      { wch: 10 },
      { wch: 28 },
      { wch: 12 },
      { wch: 16 },
      { wch: 16 },
      { wch: 16 },
      { wch: 12 },
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Client Statement");
    XLSX.writeFile(wb, fileName);
  };

  const handleApplyGlobalPayment = async () => {
    const amount = Number(globalAmount);
    if (amount <= 0) {
      addToast("Please enter a valid amount", "error");
      return;
    }

    try {
      // Pass the selected date to the store
      await addClinicWidePayment(client.$id, amount, globalDate);

      setGlobalAmount("");
      addToast(
        `₱${amount.toLocaleString()} applied for date: ${globalDate}`,
        "success",
      );
    } catch (err) {
      addToast("Failed to process payment", "error");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 md:p-6">
      <div
        className="absolute inset-0 bg-background/90 backdrop-blur-xl"
        onClick={onClose}
      />

      <div className="relative bg-card border-t md:border border-border w-full max-w-9xl h-full md:h-auto md:max-h-[90vh] md:rounded-[3rem] overflow-hidden shadow-2xl flex flex-col animate-in slide-in-from-bottom-10 md:zoom-in-95 duration-300">
        {/* MODAL HEADER */}
        <div className="p-6 md:p-10 bg-card border-b border-border flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="space-y-1">
              <span className="text-foreground/40 text-[8px] md:text-[10px] uppercase font-black tracking-[0.4em]">
                {isEditingClient ? "Editing Profile" : "Precision Records"}
              </span>
              <h2 className="text-2xl md:text-4xl font-serif text-primary truncate max-w-[280px] md:max-w-none">
                {isEditingClient ? "Update Clinic" : client.clinicName}
              </h2>
            </div>

            {/* TOGGLE EDIT BUTTON */}
            {!isEditingClient && (
              <button
                onClick={() => setIsEditingClient(true)}
                className="p-2 rounded-xl bg-primary/5 text-primary/40 hover:text-primary hover:bg-primary/10 transition-all"
                title="Edit Clinic Details"
              >
                <Settings2 size={18} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            {!isEditingClient ? (
              <>
                {/* SEARCH */}
                <div className="relative w-full md:w-80 group">
                  <Search
                    className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${
                      searchQuery ? "text-primary" : "text-muted-foreground/40"
                    }`}
                    size={16}
                  />
                  <input
                    type="text"
                    placeholder="Filter patient or JO#..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-background dark:bg-slate-950 text-foreground border border-border rounded-2xl pl-10 pr-4 py-3 text-xs outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                  />
                </div>

                {/* EXPORT BUTTON */}
                <button
                  onClick={handleExportExcel}
                  className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition-all text-[10px] font-black uppercase tracking-widest"
                >
                  <FileSpreadsheet size={16} />
                  <span className="hidden sm:inline">Export</span>
                </button>

                {/* NEW CASE */}
                <button
                  onClick={onNewCase}
                  className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-widest hover:brightness-110 transition-all shadow-lg shadow-primary/10"
                >
                  <Plus size={14} />{" "}
                  <span className="hidden sm:inline">New Entry</span>
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsEditingClient(false)}
                className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-slate-500/10 text-slate-500 border border-slate-500/20 hover:bg-slate-500/20 transition-all text-[10px] font-black uppercase tracking-widest"
              >
                <X size={16} />
                <span>Cancel Editing</span>
              </button>
            )}

            {/* CLOSE MODAL */}
            <button
              onClick={onClose}
              className="p-3.5 rounded-xl bg-background border border-border hover:border-primary/40 transition-all"
            >
              <Plus className="rotate-45 text-foreground/40" size={18} />
            </button>
          </div>
        </div>

        {/* CONTENT AREA */}
        <div className="flex-1 overflow-y-auto p-4 md:p-10 custom-scrollbar bg-background/30">
          {isEditingClient ? (
            /* --- UPDATE CLIENT FORM --- */
            <form
              onSubmit={handleUpdateClient}
              className="max-w-3xl mx-auto space-y-8 py-10 animate-in fade-in zoom-in-95 duration-300"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black text-foreground/30 tracking-widest ml-1">
                    Clinic Name
                  </label>
                  <input
                    required
                    className="w-full bg-background border border-border rounded-2xl p-4 text-sm outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                    value={editFormData.clinicName}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        clinicName: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black text-foreground/30 tracking-widest ml-1">
                    Lead Dentist
                  </label>
                  <input
                    required
                    className="w-full bg-background border border-border rounded-2xl p-4 text-sm outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                    value={editFormData.dentist}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        dentist: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black text-foreground/30 tracking-widest ml-1">
                    Contact Person
                  </label>
                  <input
                    required
                    className="w-full bg-background border border-border rounded-2xl p-4 text-sm outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                    value={editFormData.contactPerson}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        contactPerson: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black text-foreground/30 tracking-widest ml-1">
                    Full Address
                  </label>
                  <input
                    required
                    className="w-full bg-background border border-border rounded-2xl p-4 text-sm outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                    value={editFormData.address}
                    onChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        address: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div className="pt-6">
                <button
                  type="submit"
                  disabled={isClientLoading}
                  className="w-full flex items-center justify-center gap-3 bg-primary text-primary-foreground py-5 rounded-3xl font-black uppercase tracking-[0.2em] text-[10px] hover:brightness-110 disabled:opacity-50 transition-all shadow-xl shadow-primary/20"
                >
                  {isClientLoading ? (
                    <Loader2 className="animate-spin" size={18} />
                  ) : (
                    <Save size={18} />
                  )}
                  Save Profile Changes
                </button>
              </div>
            </form>
          ) : (
            /* --- EXISTING TABLE VIEW --- */
            <>
              {displayCases.length > 0 ? (
                <table className="w-full text-left border-separate border-spacing-y-3">
                  <thead className="text-[9px] uppercase tracking-[0.25em] text-foreground/50 font-black hidden md:table-header-group">
                    <tr>
                      <th className="px-6 pb-2">Job Order</th>
                      <th className="px-6 pb-2">Patient</th>
                      <th className="px-6 pb-2">Date In</th>
                      <th className="px-6 pb-2">Due Date</th>
                      <th className="px-6 pb-2 text-right">Payments</th>
                      <th className="px-6 pb-2 text-right">Status/Actions</th>
                    </tr>
                  </thead>
                  <tbody className="block md:table-row-group">
                    {displayCases.map((c: any) => (
                      <CaseRow
                        key={c.$id}
                        id={c.$id}
                        jobOrder={c.jobOrderNumber}
                        patient={c.patientName}
                        dueDate={c.dueDate}
                        dateIn={c.dateIn}
                        price={c.price}
                        status={c.status}
                        paidAmount={c.paidAmount || 0}
                        instruction={c.instruction}
                      />
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="py-20 text-center opacity-20">
                  <ClipboardList
                    size={48}
                    className="mx-auto mb-4 text-primary"
                  />
                  <p className="text-[10px] uppercase tracking-widest font-bold text-foreground">
                    No Records Found
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        {/* FOOTER STATS */}
        <div className="p-6 md:p-8 bg-card border-t border-border flex flex-col md:flex-row justify-between items-end gap-6">
          <div className="hidden md:block">
            <p className="text-foreground/30 text-[9px] uppercase font-black tracking-widest mb-1">
              {isEditingClient ? "Editing Mode" : "System Status"}
            </p>
            <p className="text-foreground/40 text-[10px]">
              {isEditingClient
                ? "Changes will be reflected across all related cases."
                : "Client Ledger Generated Successfully"}
            </p>
          </div>

          <div className="flex flex-wrap md:flex-nowrap gap-3 items-end">
            {/* Date Selection */}
            <div className="flex flex-col gap-2">
              <label className="text-[9px] font-black uppercase text-muted-foreground tracking-widest ml-1">
                Payment Date
              </label>
              <input
                type="date"
                value={globalDate}
                onChange={(e) => setGlobalDate(e.target.value)}
                className="bg-background border border-border rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>

            {/* Amount Input */}
            <div className="flex flex-col gap-2">
              <label className="text-[9px] font-black uppercase text-muted-foreground tracking-widest ml-1">
                Amount to Post
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                  ₱
                </span>
                <input
                  type="number"
                  placeholder="0.00"
                  value={globalAmount}
                  onChange={(e) => setGlobalAmount(e.target.value)}
                  className="bg-background border border-border rounded-xl pl-8 pr-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary/40 w-40"
                />
              </div>
            </div>

            <button
              onClick={handleApplyGlobalPayment}
              disabled={isLoading || !globalAmount}
              className="bg-primary text-white h-[46px] px-8 rounded-xl text-[10px] font-black uppercase hover:brightness-110 disabled:opacity-50 transition-all flex items-center gap-2"
            >
              {isLoading ? (
                <Loader2 className="animate-spin" size={14} />
              ) : (
                <Wallet size={14} />
              )}
              Apply to Total
            </button>

            <button
              onClick={() => setIsHistoryOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition-all"
            >
              <Receipt size={16} />
              <span className="text-[10px] font-black uppercase">
                View Ledger
              </span>
            </button>
          </div>

          <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
            <div className="bg-emerald-500/5 px-6 py-3 rounded-2xl border border-emerald-500/10 w-full md:w-auto text-right">
              <p className="text-emerald-600/40 text-[7px] uppercase font-black tracking-widest mb-1">
                Total Paid
              </p>
              <p className="text-emerald-600 text-sm font-mono font-bold">
                ₱{" "}
                {paidTotal.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                })}
              </p>
            </div>
            <div className="bg-red-500/5 px-6 py-3 rounded-2xl border border-red-500/10 w-full md:w-auto text-right">
              <p className="text-red-500/40 text-[7px] uppercase font-black tracking-widest mb-1">
                Balance Due
              </p>
              <p className="text-red-500 text-sm font-mono font-bold">
                ₱{" "}
                {unpaidTotal.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                })}
              </p>
            </div>

            <div className="bg-background px-8 py-3 rounded-2xl border border-primary/20 w-full md:w-auto text-right shadow-2xl">
              <p className="text-foreground/40 text-[8px] uppercase font-black tracking-[0.2em] mb-1">
                Grand Total Billing
              </p>
              <p className="text-primary text-xl font-mono font-black">
                ₱{" "}
                {totalValue.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                })}
              </p>
            </div>
          </div>
        </div>
      </div>

      <PaymentHistoryModal
        client={client}
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
      />
    </div>
  );
}

function CaseRow({
  id,
  jobOrder,
  patient,
  price,
  status,
  paidAmount,
  instruction,
  dateIn, // Add this
  dueDate, // Add this
}: any) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { updateCase, addClinicWidePayment } = useCaseStore();
  const { payments, fetchPaymentsByCase, addPaymentRecord, deletePayment } =
    usePaymentStore();

  const { deleteCase } = useCaseStore();
  const [isUpdating, setIsUpdating] = useState(false);

  const addToast = useToastStore((s) => s.addToast);

  const balance = price - paidAmount;
  const casePayments = payments[id] || [];

  // Logic to calculate days remaining
  const getDaysRemaining = (date: string) => {
    const remaining = Math.ceil(
      (new Date(date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24),
    );
    return remaining;
  };

  const daysLeft = dueDate ? getDaysRemaining(dueDate) : null;

  const handleOpenDetails = () => {
    fetchPaymentsByCase(id);
    setIsModalOpen(true);
  };

  const handleAddPayment = async (
    amount: number,
    date: string,
    note: string,
  ) => {
    setIsUpdating(true);
    try {
      // 1. Send amount, date, and note to the store
      await addPaymentRecord({
        caseId: id,
        amount,
        date,
        note, // Ensure your store/Appwrite accepts a 'note' attribute
      });

      // 2. Update the case summary
      const newTotal = paidAmount + amount;
      await updateCase(id, {
        paidAmount: newTotal,
        status: newTotal >= price ? "paid" : "partial",
        lastPaymentDate: date,
      });

      addToast("Payment recorded", "success");
    } catch (err: any) {
      addToast("Failed to record payment", err);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeletePayment = async (paymentId: string, amount: number) => {
    // Optional: Add a confirmation dialog
    if (
      !window.confirm(
        "Delete this transaction? This will adjust the case balance.",
      )
    )
      return;

    setIsUpdating(true);
    try {
      // 1. Remove the record from the payment store
      await deletePayment(paymentId, id);

      // 2. Adjust the case summary in CaseStore
      const correctedTotalPaid = paidAmount - amount;
      await updateCase(id, {
        paidAmount: correctedTotalPaid,
        // If balance becomes > 0, set status back to partial
        status: correctedTotalPaid >= price ? "paid" : "partial",
      });

      addToast("Transaction reversed", "success");
    } catch (err) {
      addToast("Failed to delete transaction", "error");
    } finally {
      setIsUpdating(false);
    }
  };

  // Handler for deleting the entire case
  const handleDeleteCase = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevents modal from opening
    if (
      !window.confirm(
        `Are you sure you want to delete Case #${jobOrder}? This cannot be undone.`,
      )
    )
      return;

    try {
      await deleteCase(id);
      addToast("Case deleted successfully", "success");
    } catch (err) {
      addToast("Failed to delete case", "error");
    }
  };

  const handleUpdateCase = async (caseId: string, updatedData: any) => {
    console.log("Updating case with data:", updatedData);
    setIsUpdating(true);
    try {
      // We map the modal's internal state keys to your Appwrite attributes
      await updateCase(caseId, {
        patientName: updatedData.patientName, // Maps patientName -> patient
        jobOrderNumber: updatedData.jobOrderNumber, // Maps jobOrderNumber -> jobOrder
        price: updatedData.price,
        instruction: updatedData.instruction,
      });

      addToast("Case updated successfully", "success");
    } catch (err) {
      console.error(err);
      addToast("Failed to update case details", "error");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <>
      <tr
        onClick={handleOpenDetails}
        className="group hover:bg-slate-900/60 transition-all cursor-pointer border-b border-slate-800/50"
      >
        {/* JOB ORDER */}
        <td className="px-6 py-4 font-mono text-indigo-400 text-xs tracking-tighter">
          #{jobOrder}
        </td>

        {/* PATIENT NAME */}
        <td className="px-6 py-4 text-slate-200 font-bold">{patient}</td>

        {/* NEW: DATE IN */}
        <td className="px-6 py-4">
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest">
              Received
            </span>
            <span className="text-xs text-slate-300 font-mono">
              {dateIn
                ? new Date(dateIn).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })
                : "---"}
            </span>
          </div>
        </td>

        {/* DUE DATE + DAYS REMAINING */}
        <td className="px-6 py-4">
          <div className="flex flex-col">
            <span className="text-[9px] text-slate-600 uppercase font-black tracking-widest">
              Due
            </span>
            <div className="flex items-center gap-2">
              <span
                className={`text-xs font-mono font-bold ${
                  daysLeft !== null && daysLeft < 0
                    ? "text-rose-500"
                    : "text-slate-300"
                }`}
              >
                {dueDate
                  ? new Date(dueDate).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                    })
                  : "---"}
              </span>
              {/* {daysLeft !== null && status !== "paid" && (
                <span
                  className={`text-[8px] px-1.5 py-0.5 rounded-md font-black uppercase ${
                    daysLeft < 0
                      ? "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                      : daysLeft <= 2
                      ? "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                      : "bg-slate-800 text-slate-500"
                  }`}
                >
                  {daysLeft < 0
                    ? `${Math.abs(daysLeft)}d Overdue`
                    : `${daysLeft}d Left`}
                </span>
              )} */}
            </div>
          </div>
        </td>

        {/* TOTAL PAID & BALANCE */}
        <td className="px-6 py-4 text-right">
          <div className="flex flex-col items-end">
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] text-slate-500 uppercase font-bold">
                Paid:
              </span>
              <span className="text-xs font-mono font-bold text-emerald-500/80">
                ₱{paidAmount.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] text-slate-500 uppercase font-bold">
                Bal:
              </span>
              <span
                className={`text-sm font-black font-mono ${
                  balance > 0 ? "text-indigo-400" : "text-emerald-400"
                }`}
              >
                ₱{balance.toLocaleString()}
              </span>
            </div>
          </div>
        </td>

        {/* STATUS */}
        <td className="px-6 py-4 text-right">
          <span
            className={`px-2 py-1 rounded-lg text-[8px] font-black uppercase border ${
              status === "paid"
                ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                : "bg-indigo-500/10 text-indigo-400 border-indigo-500/20"
            }`}
          >
            {status}
          </span>

          {/* DELETE CASE BUTTON */}
          <button
            onClick={handleDeleteCase}
            className="opacity-0 group-hover:opacity-100 p-2 text-slate-600 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-all"
          >
            <Trash2 size={14} />
          </button>
        </td>
      </tr>

      <CaseDetailsModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        caseData={{
          id,
          jobOrder,
          patient,
          price,
          paidAmount,
          status,
          instruction,
        }}
        payments={casePayments}
        onAddPayment={handleAddPayment}
        onDeletePayment={handleDeletePayment}
        isUpdating={isUpdating}
        onUpdateCase={handleUpdateCase}
      />
    </>
  );
}

function OverviewView({ onAddPartner }: { onAddPartner: () => void }) {
  const [isAddCaseOpen, setIsAddCaseOpen] = useState(false);
  const { clients, fetchClients, isLoading } = useClientStore();
  const { cases, fetchCasesByClient, addClinicWidePayment } = useCaseStore();
  const [selectedClient, setSelectedClient] = useState<any | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetchClients();
    fetchCasesByClient();
  }, []);

  const filteredClients = useMemo(() => {
    return clients.filter((client) => {
      const s = searchQuery.toLowerCase();
      return (
        client.clinicName.toLowerCase().includes(s) ||
        client.dentist.toLowerCase().includes(s)
      );
    });
  }, [searchQuery, clients]);

  return (
    <div className="space-y-8 md:space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-8">
        <StatCard
          label="Total Clients"
          value={isLoading ? "..." : clients.length}
        />
        <StatCard
          label="Total Cases"
          value={isLoading ? "..." : cases.length.toString()}
        />
      </div>

      <div className="bg-card/50 backdrop-blur-xl border border-border rounded-3xl md:rounded-4xl overflow-hidden shadow-2xl transition-colors">
        <div className="p-6 md:p-8 border-b border-border flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <h3 className="text-primary font-serif text-xl">Clinical Partners</h3>
          <div className="relative w-full lg:w-auto">
            <Search
              className={`absolute left-4 top-1/2 -translate-y-1/2 ${
                searchQuery ? "text-primary" : "text-foreground/20"
              }`}
              size={14}
            />
            <input
              type="text"
              placeholder="Search partners..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full lg:w-64 lg:focus:w-80 bg-background border border-border rounded-full pl-12 pr-6 py-3 text-[10px] uppercase tracking-widest focus:ring-2 focus:ring-primary/20 outline-none text-foreground transition-all"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-background/50 text-foreground/20 text-[9px] uppercase font-bold tracking-[0.2em] hidden md:table-header-group">
              <tr className="text-left text-slate-500 text-[10px] uppercase font-black tracking-[0.2em] border-b border-slate-800">
                <th className="px-6 py-4">Client/Clinic Name</th>
                <th className="px-6 py-4">Patient</th>
                <th className="px-6 py-4">Contact Person</th>
                <th className="px-6 py-4">Address</th>
                <th className="px-6 py-4 text-right">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading && clients.length === 0 ? (
                <TableSkeleton />
              ) : filteredClients.length > 0 ? (
                filteredClients.map((client) => (
                  <TableRow
                    key={client.$id}
                    id={client.$id}
                    clinicName={client.clinicName}
                    dentist={client.dentist}
                    contactPerson={client.contactPerson}
                    address={client.address}
                    onClick={() => setSelectedClient(client)}
                  />
                ))
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="p-20 text-center opacity-20 text-[10px] uppercase tracking-widest text-foreground"
                  >
                    No matching partners
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedClient && (
        <ClientCasesModal
          client={selectedClient}
          onClose={() => setSelectedClient(null)}
          onNewCase={() => setIsAddCaseOpen(true)}
        />
      )}
      <AddCaseModal
        isOpen={isAddCaseOpen}
        onClose={() => setIsAddCaseOpen(false)}
        initialClientId={selectedClient?.$id}
      />
    </div>
  );
}

function TableRow({
  id,
  clinicName,
  dentist,
  contactPerson,
  address,
  onClick,
}: any) {
  const { deleteClient, deletingClientId } = useClientStore();
  const isDeleting = deletingClientId === id;

  return (
    <tr
      onClick={onClick}
      className="hover:bg-primary/5 transition-colors cursor-pointer group flex flex-col md:table-row p-4 md:p-0 border-b border-border md:border-none"
    >
      <td className="md:px-8 md:py-6 font-bold text-foreground/80 group-hover:text-primary transition-colors text-lg md:text-sm">
        {clinicName}
      </td>
      <td className="md:px-8 md:py-6 text-foreground/40 font-serif italic text-sm md:text-base">
        {dentist}
      </td>
      <td className="md:px-8 md:py-6 mt-2 md:mt-0">
        <span className="px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest bg-primary/10 text-primary border border-primary/20">
          {contactPerson}
        </span>
      </td>
      <td className="hidden lg:table-cell px-8 py-6 text-[10px] uppercase tracking-tighter text-foreground/80 max-w-xs truncate">
        {address}
      </td>
      <td className="md:px-8 md:py-6 text-right mt-4 md:mt-0">
        <button
          onClick={(e) => {
            e.stopPropagation();
            confirm(`Remove ${clinicName}?`) && deleteClient(id);
          }}
          className="p-3 md:p-2 text-red-500/50 hover:text-red-500 transition-all bg-red-500/5 md:bg-transparent rounded-xl cursor-pointer"
        >
          {isDeleting ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <Trash2 size={16} />
          )}
        </button>
      </td>
    </tr>
  );
}

function StatCard({ label, value }: any) {
  return (
    <div className="bg-card border border-border p-8 rounded-4xl hover:border-primary/20 transition-all group">
      <p className="text-foreground/20 text-[9px] uppercase font-black mb-3 tracking-[0.3em] group-hover:text-primary/40 transition-colors">
        {label}
      </p>
      <h3 className="text-4xl font-serif text-primary">{value}</h3>
    </div>
  );
}

export default OverviewView;
