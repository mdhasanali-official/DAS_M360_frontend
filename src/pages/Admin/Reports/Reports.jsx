import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  FileBarChart2,
  Download,
  Search,
  CheckCircle2,
  Clock,
  Printer,
  ShieldCheck,
  TrendingUp,
  Layers,
  FileText,
} from "lucide-react";
import { toast } from "react-hot-toast";
import StatCard from "../../../components/StatCard";
import api from "../../../utils/api";
import { StatCardsSkeleton } from "../../../components/Shared/Skeleton";

export default function Reports() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [exportingId, setExportingId] = useState(null);

  const { data: summary, isLoading } = useQuery({
    queryKey: ["reportsSummary"],
    queryFn: async () => {
      const res = await api.get("/api/admin/reports/summary");
      return res.data;
    },
    staleTime: 0,
    refetchOnMount: "always",
  });

  const reportCategories = [
    { id: "all", label: "All Reports" },
    { id: "audit", label: "ISO Audit Packs" },
    { id: "kpi", label: "KPI & Performance" },
    { id: "nc", label: "Nonconformance & CAPA" },
    { id: "supplier", label: "Supplier & Purchase" },
    { id: "support", label: "Support & Calibration" },
  ];

  const reportList = [
    {
      id: "RPT-01",
      exportType: "audit-pack",
      title: "Complete Annual Surveillance Audit Dossier",
      category: "audit",
      clauses: "Clauses 4.1 to 10.3 Comprehensive",
      format: "CSV",
      status: "Audit Ready",
      description:
        "Live compilation of Audit Schedules, Findings, and Controlled Documents from MongoDB.",
    },
    {
      id: "RPT-02",
      exportType: "kpi",
      title: "Monthly KPI Performance & Target Variance Report",
      category: "kpi",
      clauses: "Clause 6.2 & 9.1",
      format: "CSV",
      status: "Ready",
      description: `Aggregated performance breakdown across ${
        summary?.counts?.kpi || 0
      } live KPI indicators.`,
    },
    {
      id: "RPT-03",
      exportType: "nc",
      title: "Nonconformance (NCR) & CAPA Analysis Report",
      category: "nc",
      clauses: "Clause 8.7 & 10.2",
      format: "CSV",
      status: "Ready",
      description: `Root cause classification and CAPA closure tracking (${
        summary?.counts?.nc || 0
      } records).`,
    },
    {
      id: "RPT-04",
      exportType: "supplier",
      title: "Approved Supplier Evaluation Scorecard",
      category: "supplier",
      clauses: "Clause 8.4",
      format: "CSV",
      status: "Ready",
      description: `Evaluation of ${
        summary?.counts?.supplier || 0
      } suppliers on quality acceptance and on-time delivery.`,
    },
    {
      id: "RPT-05",
      exportType: "calibration",
      title: "Equipment Calibration & Measurement Register",
      category: "support",
      clauses: "Clause 7.1.5",
      format: "CSV",
      status: "Ready",
      description: `Active calibration records (${
        summary?.counts?.calibration || 0
      } devices) and due dates.`,
    },
    {
      id: "RPT-06",
      exportType: "risks",
      title: "Multi-Standard Risk Assessment Register",
      category: "audit",
      clauses: "Clause 6.1 (ISO 9001/14001/45001/22000/27001)",
      format: "CSV",
      status: "Ready",
      description: `Complete export of ${
        summary?.counts?.risks || 0
      } multi-standard risk assessments.`,
    },
  ];

  const filteredReports = reportList.filter((r) => {
    const matchesCategory =
      selectedCategory === "all" || r.category === selectedCategory;
    const matchesSearch =
      r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.clauses.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.id.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleExport = async (exportType, id = "pack") => {
    setExportingId(id);
    try {
      const res = await api.get(`/api/admin/reports/export/${exportType}`);
      const { filename, headers, rows } = res.data;
      const csv = [headers, ...rows]
        .map((row) =>
          row.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")
        )
        .join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.click();
      URL.revokeObjectURL(url);
      toast.success(`Downloaded ${filename}`);
    } catch {
      toast.error("Failed to export report");
    } finally {
      setExportingId(null);
    }
  };

  return (
    <div className="w-full space-y-5 pb-8 font-sans text-slate-800">
      <div className="w-full bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <span className="p-2 bg-white/20 backdrop-blur-md rounded-xl inline-flex text-white">
                <FileBarChart2 className="w-6 h-6" />
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                Reports &amp; Audit Analytics
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/20 text-white backdrop-blur-md border border-white/30 uppercase tracking-wider">
                Management Intelligence
              </span>
            </div>
            <p className="text-blue-100 text-sm max-w-2xl leading-relaxed">
              Generate live compliance dossiers, KPI trend reports, and surveillance audit packages directly from your ERP database.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={exportingId === "pack"}
              onClick={() => handleExport("audit-pack", "pack")}
              className="flex items-center gap-2 px-4 py-2.5 bg-white text-blue-700 hover:bg-blue-50 rounded-xl text-xs font-bold transition shadow-sm active:scale-95 disabled:opacity-60"
            >
              <Download className="w-4 h-4" />
              {exportingId === "pack"
                ? "Exporting..."
                : "Download Full Audit Pack (.CSV)"}
            </button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <StatCardsSkeleton count={6} />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-4">
          <StatCard
            title="Total Reports"
            value={reportList.length}
            subtitle="Live Templates"
            icon={FileText}
            tone="blue"
          />
          <StatCard
            title="Live ERP Records"
            value={summary?.totalRecords ?? 0}
            subtitle="Synced From MongoDB"
            icon={ShieldCheck}
            tone="emerald"
          />
          <StatCard
            title="Data Freshness"
            value="Live"
            subtitle="Real-Time Query"
            icon={TrendingUp}
            tone="indigo"
          />
          <StatCard
            title="Export Formats"
            value="CSV / Print"
            subtitle="Instant Download"
            icon={Layers}
            tone="purple"
          />
          <StatCard
            title="Active Risks"
            value={summary?.counts?.risks ?? 0}
            subtitle="Multi-Standard"
            icon={Clock}
            tone="amber"
          />
          <StatCard
            title="Primary Standard"
            value={summary?.activeStandard || "ISO 9001:2015"}
            subtitle="Certified Structure"
            icon={ShieldCheck}
            tone="teal"
          />
        </div>
      )}

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search reports by title, clause or code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {reportCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                selectedCategory === cat.id
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredReports.map((r) => (
          <div
            key={r.id}
            className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:border-blue-300 transition flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-700">
                  {r.id}
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3" />
                  {r.status}
                </span>
              </div>

              <h3 className="text-sm font-bold text-slate-900 mb-1 leading-snug">
                {r.title}
              </h3>
              <p className="text-xs text-blue-600 font-medium mb-2">
                {r.clauses}
              </p>
              <p className="text-xs text-slate-600 leading-relaxed mb-4">
                {r.description}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <div>
                <span className="text-[10px] text-slate-400 block">
                  Source • Format:
                </span>
                <span className="font-semibold text-slate-700">
                  Live MongoDB • {r.format}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  title="Print Report"
                  className="p-2 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-lg transition"
                >
                  <Printer className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={exportingId === r.id}
                  onClick={() => handleExport(r.exportType, r.id)}
                  title="Download CSV"
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition shadow-sm disabled:opacity-60"
                >
                  <Download className="w-3.5 h-3.5" />
                  {exportingId === r.id ? "Exporting..." : `Export ${r.format}`}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
