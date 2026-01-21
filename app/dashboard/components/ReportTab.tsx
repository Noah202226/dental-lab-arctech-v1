"use client";

import { useCaseStore } from "@/app/store/useCaseStore";
import { useClientStore } from "@/app/store/useClientStore";
import {
  TrendingUp,
  Users,
  Award,
  Calendar,
  Loader2,
  ArrowUpRight,
  Target,
  DollarSign,
  Download,
  AlertCircle,
} from "lucide-react";
import { useMemo, useState } from "react";
import XLSX from "xlsx-js-style";

type FilterRange = "today" | "month" | "year" | "all";

function ReportsView() {
  const { cases, isLoading: casesLoading } = useCaseStore();
  const { clients } = useClientStore();
  const [range, setRange] = useState<FilterRange>("month");

  // --- COMPREHENSIVE DATA CALCULATION ---
  const stats = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    ).getTime();
    const startOfMonth = new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    ).getTime();
    const startOfYear = new Date(now.getFullYear(), 0, 1).getTime();

    const filteredCases = cases.filter((c) => {
      const caseTime = new Date(c.$createdAt || c.dueDate).getTime();
      if (range === "today") return caseTime >= startOfToday;
      if (range === "month") return caseTime >= startOfMonth;
      if (range === "year") return caseTime >= startOfYear;
      return true;
    });

    const clientMetrics: Record<
      string,
      { revenue: number; paid: number; count: number }
    > = {};

    filteredCases.forEach((c) => {
      if (!clientMetrics[c.clientId]) {
        clientMetrics[c.clientId] = { revenue: 0, paid: 0, count: 0 };
      }
      clientMetrics[c.clientId].revenue += Number(c.price || 0);
      clientMetrics[c.clientId].paid += Number(c.paidAmount || 0);
      clientMetrics[c.clientId].count += 1;
    });

    const detailedClients = Object.entries(clientMetrics)
      .map(([id, data]) => ({
        name:
          clients.find((cl) => cl.$id === id)?.clinicName || "Unknown Partner",
        revenue: data.revenue,
        paid: data.paid,
        receivable: data.revenue - data.paid,
        caseCount: data.count,
      }))
      .sort((a, b) => b.receivable - a.receivable); // Sort by highest debt first

    return {
      totalRevenue: filteredCases.reduce(
        (sum, c) => sum + Number(c.price || 0),
        0
      ),
      totalPaid: filteredCases.reduce(
        (sum, c) => sum + Number(c.paidAmount || 0),
        0
      ),
      detailedClients,
      count: filteredCases.length,
    };
  }, [cases, clients, range]);

  // --- ADVANCED STYLED EXCEL EXPORT ---
  const exportDetailedExcel = () => {
    const header = [
      [
        "Clinic Partner",
        "Cases",
        "Total Billing",
        "Total Paid",
        "Remaining Balance",
      ],
    ];
    const body = stats.detailedClients.map((c) => [
      c.name,
      c.caseCount,
      c.revenue,
      c.paid,
      c.receivable,
    ]);

    // Add Summary Row
    const totalRow = [
      "TOTALS",
      stats.count,
      stats.totalRevenue,
      stats.totalPaid,
      stats.totalRevenue - stats.totalPaid,
    ];

    const ws = XLSX.utils.aoa_to_sheet([...header, ...body, totalRow]);

    // STYLING
    const headerStyle = {
      font: { bold: true, color: { rgb: "FFFFFF" } },
      fill: { fgColor: { rgb: "4F46E5" } },
      alignment: { horizontal: "center" },
    };

    const summaryStyle = {
      font: { bold: true },
      fill: { fgColor: { rgb: "E2E8F0" } }, // Slate-200
      border: { top: { style: "medium" } },
    };

    // Apply styles to Header
    ["A1", "B1", "C1", "D1", "E1"].forEach((cell) => {
      if (ws[cell]) ws[cell].s = headerStyle;
    });

    // Apply styles to Total Row (last row)
    const lastRowNum = header.length + body.length + 1;
    ["A", "B", "C", "D", "E"].forEach((col) => {
      const cell = `${col}${lastRowNum}`;
      if (ws[cell]) ws[cell].s = summaryStyle;
    });

    ws["!cols"] = [
      { wch: 35 },
      { wch: 10 },
      { wch: 15 },
      { wch: 15 },
      { wch: 20 },
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Financial Summary");
    XLSX.writeFile(wb, `Billing_Report_${range}.xlsx`);
  };

  if (casesLoading)
    return (
      <div className="p-40 text-center animate-pulse">Loading Analytics...</div>
    );

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      {/* HEADER SECTION */}
      <header className="flex flex-col md:flex-row justify-between items-end gap-4">
        <div>
          <h2 className="text-3xl font-serif text-foreground dark:text-slate-100">
            Partner Receivables
          </h2>
          <p className="text-[10px] uppercase tracking-[0.4em] font-black text-muted-foreground">
            Aging of Accounts & Billing
          </p>
        </div>

        {/* <div className="flex bg-muted dark:bg-slate-900 p-1 rounded-2xl border border-border dark:border-slate-800 shadow-xl">
          {(["today", "month", "year", "all"] as FilterRange[]).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-5 py-2 rounded-xl text-[10px] uppercase tracking-widest font-black transition-all ${
                range === r
                  ? "bg-primary dark:bg-indigo-600 text-white"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {r}
            </button>
          ))}
        </div> */}
      </header>

      {/* TOP SUMMARY CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <ReportStatCard
          label="Total Receivables"
          value={`₱${(stats.totalRevenue - stats.totalPaid).toLocaleString()}`}
          icon={<AlertCircle className="text-rose-500" />}
          trend="Action Required"
          description="Total unpaid balance across all clients"
        />
        <ReportStatCard
          label="Total Collected"
          value={`₱${stats.totalPaid.toLocaleString()}`}
          icon={<Target className="text-emerald-500" />}
          trend={`${(
            (stats.totalPaid / (stats.totalRevenue || 1)) *
            100
          ).toFixed(0)}% Clear`}
          description="Revenue successfully realized"
        />
        <div className="bg-primary dark:bg-indigo-600 p-8 rounded-[2.5rem] flex flex-col justify-between shadow-xl shadow-indigo-500/10">
          <div>
            <p className="text-white/60 text-[10px] uppercase font-black tracking-widest">
              Reports Action
            </p>
            <h4 className="text-white font-serif text-xl mt-1">
              Export Billing Data
            </h4>
          </div>
          <button
            onClick={exportDetailedExcel}
            className="w-full mt-4 bg-white/10 hover:bg-white/20 border border-white/20 text-white py-3 rounded-xl flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest transition-all"
          >
            <Download size={16} /> Download XLSX
          </button>
        </div>
      </div>

      {/* DETAILED TABLE */}
      <div className="bg-card dark:bg-slate-900/50 border border-border dark:border-slate-800 rounded-[2.5rem] overflow-hidden backdrop-blur-md">
        <div className="p-8 border-b border-border dark:border-slate-800 bg-muted/20 dark:bg-slate-900/40">
          <h3 className="text-lg font-serif text-foreground dark:text-slate-100">
            Client Statement Overview
          </h3>
        </div>
        <table className="w-full text-left border-collapse">
          <thead className="bg-muted dark:bg-slate-950/50 text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
            <tr>
              <th className="px-8 py-5">Clinic Partner</th>
              <th className="px-8 py-5">Cases</th>
              <th className="px-8 py-5">Billed</th>
              <th className="px-8 py-5">Paid</th>
              <th className="px-8 py-5 text-right">Balance Due</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border dark:divide-slate-800">
            {stats.detailedClients.map((client, i) => (
              <tr
                key={i}
                className="hover:bg-primary/5 dark:hover:bg-indigo-600/5 transition-colors group"
              >
                <td className="px-8 py-6">
                  <span className="block text-foreground dark:text-slate-200 font-bold">
                    {client.name}
                  </span>
                </td>
                <td className="px-8 py-6 text-xs font-mono text-muted-foreground">
                  {client.caseCount}
                </td>
                <td className="px-8 py-6 text-xs font-mono text-muted-foreground">
                  ₱{client.revenue.toLocaleString()}
                </td>
                <td className="px-8 py-6 text-xs font-mono text-emerald-600 dark:text-emerald-500/80">
                  ₱{client.paid.toLocaleString()}
                </td>
                <td className="px-8 py-6 text-right">
                  <span
                    className={`font-mono font-bold ${
                      client.receivable > 0
                        ? "text-rose-500"
                        : "text-emerald-500"
                    }`}
                  >
                    ₱{client.receivable.toLocaleString()}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Reusable Stat Card Component
function ReportStatCard({ label, value, icon, trend, description }: any) {
  return (
    <div className="bg-card dark:bg-slate-900 border border-border dark:border-slate-800 p-8 rounded-[2.5rem] shadow-sm hover:border-primary/30 transition-all">
      <div className="flex justify-between items-start mb-6">
        <div className="p-3 bg-muted dark:bg-slate-950 rounded-2xl">{icon}</div>
        <span className="text-[10px] font-black uppercase bg-muted dark:bg-slate-800 px-2 py-1 rounded-lg text-muted-foreground">
          {trend}
        </span>
      </div>
      <p className="text-muted-foreground text-[10px] uppercase font-black tracking-widest">
        {label}
      </p>
      <h3 className="text-3xl font-mono font-bold text-foreground dark:text-slate-100 mt-1">
        {value}
      </h3>
      <p className="text-muted-foreground/50 text-[10px] mt-2 italic">
        {description}
      </p>
    </div>
  );
}

export default ReportsView;
