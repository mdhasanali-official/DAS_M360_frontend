import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ShieldCheck,
  Plus,
  Search,
  Download,
  Eye,
  CheckCircle2,
  Clock,
  Layers,
  Flame,
  X,
  Target,
  Leaf,
  HardHat,
  Utensils,
  Lock,
  ListChecks,
  User,
  Calendar,
  ArrowRight,
  SlidersHorizontal,
  FileWarning,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import StatCard from "../../../components/StatCard";
import api from "../../../utils/api";
import {
  StatCardsSkeleton,
  TableSkeleton,
} from "../../../components/Shared/Skeleton";
import { ISO_STANDARD_META } from "./riskStandardsData";

const STANDARD_ICONS = {
  iso9001: ShieldCheck,
  iso14001: Leaf,
  iso45001: HardHat,
  iso22000: Utensils,
  iso27001: Lock,
};

const STANDARD_STYLES = {
  iso9001: {
    tabActive: "bg-blue-600 text-white border-blue-600 shadow-sm",
    badge: "bg-blue-50 text-blue-700 border-blue-200",
    banner: "from-blue-50 via-sky-50/70 to-white border-blue-200",
    accentBg: "bg-blue-600",
    dot: "bg-blue-600",
  },
  iso14001: {
    tabActive: "bg-emerald-600 text-white border-emerald-600 shadow-sm",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    banner: "from-emerald-50 via-teal-50/70 to-white border-emerald-200",
    accentBg: "bg-emerald-600",
    dot: "bg-emerald-600",
  },
  iso45001: {
    tabActive: "bg-orange-600 text-white border-orange-600 shadow-sm",
    badge: "bg-orange-50 text-orange-700 border-orange-200",
    banner: "from-orange-50 via-amber-50/70 to-white border-orange-200",
    accentBg: "bg-orange-600",
    dot: "bg-orange-600",
  },
  iso22000: {
    tabActive: "bg-amber-600 text-white border-amber-600 shadow-sm",
    badge: "bg-amber-50 text-amber-800 border-amber-200",
    banner: "from-amber-50 via-yellow-50/70 to-white border-amber-200",
    accentBg: "bg-amber-600",
    dot: "bg-amber-600",
  },
  iso27001: {
    tabActive: "bg-indigo-600 text-white border-indigo-600 shadow-sm",
    badge: "bg-indigo-50 text-indigo-700 border-indigo-200",
    banner: "from-indigo-50 via-violet-50/70 to-white border-indigo-200",
    accentBg: "bg-indigo-600",
    dot: "bg-indigo-600",
  },
};

const LEVEL_BADGE = {
  Critical: "bg-rose-100 text-rose-700 border border-rose-200",
  High: "bg-orange-100 text-orange-700 border border-orange-200",
  Medium: "bg-amber-100 text-amber-800 border border-amber-200",
  Low: "bg-emerald-100 text-emerald-700 border border-emerald-200",
};

const EMPTY_FORM = {
  targetStandard: "iso9001",
  code: "",
  category: "",
  domainFocus: "",
  title: "",
  cause: "",
  consequence: "",
  whyRisk: "",
  howToImprove: "",
  futurePlanText: "",
  likelihood: 3,
  impact: 3,
  mitigation: "",
  owner: "",
  dueDate: "",
};

export default function Risks() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("iso9001");
  const [riskTypeFilter, setRiskTypeFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRisk, setSelectedRisk] = useState(null);
  const [newRisk, setNewRisk] = useState(EMPTY_FORM);

  const { data, isLoading } = useQuery({
    queryKey: ["multiStandardRisks"],
    queryFn: async () => {
      const res = await api.get("/api/admin/risks");
      return res.data;
    },
    staleTime: 0,
    refetchOnMount: "always",
  });

  const standardRisks = useMemo(() => {
    const grouped = {
      iso9001: [],
      iso14001: [],
      iso45001: [],
      iso22000: [],
      iso27001: [],
    };
    (data?.risks || []).forEach((r) => {
      const item = { ...r, id: r._id || r.id };
      if (grouped[r.standard]) {
        grouped[r.standard].push(item);
      }
    });
    return grouped;
  }, [data]);

  const opportunityList = useMemo(
    () => (data?.opportunities || []).map((o) => ({ ...o, id: o._id || o.id })),
    [data]
  );

  const createRiskMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await api.post("/api/admin/risks", payload);
      return res.data;
    },
    onSuccess: (resData, vars) => {
      queryClient.invalidateQueries({ queryKey: ["multiStandardRisks"] });
      setActiveTab(vars.standard);
      setRiskTypeFilter("all");
      setLevelFilter("all");
      setIsModalOpen(false);
      setNewRisk(EMPTY_FORM);
      toast.success(
        `${resData.risk?.code || "Risk"} added to ${vars.standard.toUpperCase()} register`
      );
    },
    onError: () => toast.error("Failed to save risk assessment"),
  });

  const updateRiskMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      const res = await api.put(`/api/admin/risks/${id}`, { status });
      return res.data;
    },
    onSuccess: (resData) => {
      queryClient.invalidateQueries({ queryKey: ["multiStandardRisks"] });
      setSelectedRisk((prev) =>
        prev ? { ...prev, status: resData.risk.status } : null
      );
      toast.success(`${resData.risk.code} marked as ${resData.risk.status}`);
    },
    onError: () => toast.error("Failed to update risk status"),
  });

  const deleteRiskMutation = useMutation({
    mutationFn: async (id) => {
      await api.delete(`/api/admin/risks/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["multiStandardRisks"] });
      setSelectedRisk(null);
      toast.success("Risk assessment deleted");
    },
    onError: () => toast.error("Failed to delete risk"),
  });

  const isIsoTab = activeTab !== "opportunities";
  const currentStandardId = isIsoTab ? activeTab : "iso9001";
  const currentMeta =
    ISO_STANDARD_META.find((s) => s.id === currentStandardId) || ISO_STANDARD_META[0];
  const currentStyle = STANDARD_STYLES[currentStandardId] || STANDARD_STYLES.iso9001;
  const CurrentStandardIcon = STANDARD_ICONS[currentStandardId] || ShieldCheck;

  const activeRisks = standardRisks[currentStandardId] || [];

  const totalAllStandardRisks = useMemo(
    () =>
      ISO_STANDARD_META.reduce(
        (sum, s) => sum + (standardRisks[s.id]?.length || 0),
        0
      ),
    [standardRisks]
  );

  const criticalHighCount = useMemo(
    () => activeRisks.filter((r) => r.level === "Critical" || r.level === "High").length,
    [activeRisks]
  );
  const mediumCount = useMemo(
    () => activeRisks.filter((r) => r.level === "Medium").length,
    [activeRisks]
  );
  const controlledCount = useMemo(
    () => activeRisks.filter((r) => r.status === "Controlled").length,
    [activeRisks]
  );

  const availableCategories = useMemo(
    () => Array.from(new Set(activeRisks.map((r) => r.category).filter(Boolean))),
    [activeRisks]
  );

  const filteredRisks = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return activeRisks.filter((r) => {
      const matchesSearch =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.code.toLowerCase().includes(q) ||
        r.owner.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        (r.domainFocus || "").toLowerCase().includes(q) ||
        (r.cause || "").toLowerCase().includes(q);
      const matchesCategory =
        riskTypeFilter === "all" ||
        r.category.toLowerCase() === riskTypeFilter.toLowerCase();
      const matchesLevel =
        levelFilter === "all" || r.level.toLowerCase() === levelFilter.toLowerCase();
      return matchesSearch && matchesCategory && matchesLevel;
    });
  }, [activeRisks, searchTerm, riskTypeFilter, levelFilter]);

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    setRiskTypeFilter("all");
    setLevelFilter("all");
    setSearchTerm("");
  };

  const openAddModal = () => {
    setNewRisk({
      ...EMPTY_FORM,
      targetStandard: currentStandardId,
    });
    setIsModalOpen(true);
  };

  const handleAddRisk = (e) => {
    e.preventDefault();
    if (!newRisk.title.trim() || !newRisk.code.trim()) return;

    const targetStd = newRisk.targetStandard || "iso9001";
    const parsedPlan = newRisk.futurePlanText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    createRiskMutation.mutate({
      standard: targetStd,
      code: newRisk.code.trim(),
      category: newRisk.category.trim() || "Operational",
      domainFocus: newRisk.domainFocus.trim() || "Standard Compliance Control",
      title: newRisk.title.trim(),
      cause: newRisk.cause.trim() || "Operational control variance",
      consequence:
        newRisk.consequence.trim() || "Process or compliance deviation",
      whyRisk:
        newRisk.whyRisk.trim() ||
        newRisk.cause.trim() ||
        "Control vulnerability identified during risk review.",
      howToImprove:
        newRisk.howToImprove.trim() ||
        newRisk.mitigation.trim() ||
        "Implement preventive controls and periodic verification.",
      futurePlan:
        parsedPlan.length > 0
          ? parsedPlan
          : [
              newRisk.mitigation.trim() ||
                "Execute corrective control action plan",
              "Verify control effectiveness in next internal audit",
            ],
      likelihood: Number(newRisk.likelihood) || 3,
      impact: Number(newRisk.impact) || 3,
      mitigation:
        newRisk.mitigation.trim() ||
        newRisk.howToImprove.trim() ||
        "Preventive mitigation control",
      owner: newRisk.owner.trim() || "Process Owner",
      dueDate: newRisk.dueDate || "2025-06-30",
      status: "Mitigating",
    });
  };

  const handleToggleStatus = (riskItem) => {
    const nextStatus =
      riskItem.status === "Controlled" ? "Mitigating" : "Controlled";
    updateRiskMutation.mutate({
      id: riskItem._id || riskItem.id,
      status: nextStatus,
    });
  };

  const handleExportMatrix = () => {
    const rows = [
      [
        "Standard",
        "Code",
        "Category",
        "Focus",
        "Title",
        "Inherent Score",
        "Level",
        "Residual Score",
        "Owner",
        "Due Date",
        "Status",
      ],
      ...activeRisks.map((r) => [
        currentMeta.code,
        r.code,
        r.category,
        r.domainFocus || "",
        r.title,
        String(r.score),
        r.level,
        String(r.residualScore),
        r.owner,
        r.dueDate,
        r.status,
      ]),
    ];

    const csv = rows
      .map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${currentStandardId}-risk-register.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${currentMeta.shortTitle} register`);
  };

  return (
    <div className="w-full space-y-5 pb-8 font-sans text-slate-800">
      {/* 1. Header Banner */}
      <div className="w-full bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 rounded-2xl p-4 sm:p-6 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="p-2 bg-white/20 backdrop-blur-md rounded-xl inline-flex text-white shrink-0">
                <AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6" />
              </span>
              <h1 className="text-lg sm:text-2xl font-bold tracking-tight text-white">
                Multi-Standard Risk &amp; Opportunity Register
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/20 text-white backdrop-blur-md border border-white/30 uppercase tracking-wider">
                IMS • 5 Standards
              </span>
            </div>
            <p className="text-blue-100 text-xs sm:text-sm max-w-3xl leading-relaxed">
              Integrated risk intelligence across ISO 9001 (Quality), ISO 14001 (Aspect &amp; Impact), ISO 45001 (HIRA), ISO 22000 (HACCP Study), and ISO 27001 (SoA). Select any standard below and click any risk to inspect root causes, controls, and forward action plans.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <button
              onClick={openAddModal}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white text-blue-700 hover:bg-blue-50 rounded-xl text-xs font-bold transition shadow-sm active:scale-95"
            >
              <Plus className="w-4 h-4" />
              Add Risk Assessment
            </button>
            <button
              onClick={handleExportMatrix}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-800/60 hover:bg-blue-800 text-white rounded-xl text-xs font-semibold backdrop-blur-md border border-white/20 transition active:scale-95"
            >
              <Download className="w-4 h-4" />
              Export {currentMeta.shortTitle} CSV
            </button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <StatCardsSkeleton count={6} />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
        <StatCard
          title={`${currentMeta.shortTitle} Risks`}
          value={activeRisks.length}
          subtitle={`${totalAllStandardRisks} Total Across 5 ISOs`}
          icon={Layers}
          tone="blue"
        />
        <StatCard
          title="Critical / High"
          value={criticalHighCount}
          subtitle="Priority Treatment"
          icon={Flame}
          tone="rose"
        />
        <StatCard
          title="Medium Risks"
          value={mediumCount}
          subtitle="Routine Monitoring"
          icon={AlertTriangle}
          tone="amber"
        />
        <StatCard
          title="Controlled"
          value={controlledCount}
          subtitle="Residual Verified"
          icon={ShieldCheck}
          tone="emerald"
        />
        <StatCard
          title="Opportunities"
          value={opportunityList.length}
          subtitle="Clause 6.1.2 Drivers"
          icon={Target}
          tone="indigo"
        />
        <StatCard
          title={currentMeta.shortTitle}
          value={currentMeta.clause.replace("Clause ", "Cl. ")}
          subtitle={currentMeta.subtitle}
          icon={CurrentStandardIcon}
          tone="teal"
        />
      </div>
      )}

      {/* 3. Multi-Standard Tab Navigation (2-Row Responsive Grid, Zero Horizontal Scroll) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2.5 sm:p-3 shadow-xs">
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2">
          {ISO_STANDARD_META.map((std) => {
            const Icon = STANDARD_ICONS[std.id] || ShieldCheck;
            const style = STANDARD_STYLES[std.id] || STANDARD_STYLES.iso9001;
            const count = (standardRisks[std.id] || []).length;
            const active = activeTab === std.id;

            return (
              <button
                key={std.id}
                onClick={() => handleSelectTab(std.id)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-bold border transition text-left min-w-0 ${
                  active
                    ? style.tabActive
                    : "bg-slate-50/70 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <div className="min-w-0 leading-tight">
                    <span className="block truncate">{std.shortTitle}</span>
                    <span
                      className={`block text-[10px] font-medium truncate ${
                        active ? "text-white/85" : "text-slate-500"
                      }`}
                    >
                      {std.subtitle}
                    </span>
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                    active
                      ? "bg-white/25 text-white"
                      : "bg-white text-slate-700 border border-slate-200"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}

          <button
            onClick={() => handleSelectTab("opportunities")}
            className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-bold border transition text-left min-w-0 ${
              activeTab === "opportunities"
                ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                : "bg-slate-50/70 text-slate-700 border-slate-200 hover:bg-slate-100"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Target className="w-4 h-4 shrink-0" />
              <div className="min-w-0 leading-tight">
                <span className="block truncate">Opportunities</span>
                <span
                  className={`block text-[10px] font-medium truncate ${
                    activeTab === "opportunities" ? "text-white/85" : "text-slate-500"
                  }`}
                >
                  Clause 6.1.2 Register
                </span>
              </div>
            </div>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                activeTab === "opportunities"
                  ? "bg-white/20 text-white"
                  : "bg-white text-slate-700 border border-slate-200"
              }`}
            >
              {opportunityList.length}
            </span>
          </button>
        </div>
      </div>

      {/* 4. ISO Standard Context + Heatmap + Register */}
      {isIsoTab && (
        <div className="space-y-5">
          {/* Active ISO Context Header */}
          <div
            className={`rounded-2xl border bg-gradient-to-br p-4 sm:p-5 shadow-xs ${currentStyle.banner}`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`w-7 h-7 rounded-lg ${currentStyle.accentBg} text-white flex items-center justify-center shrink-0`}
                  >
                    <CurrentStandardIcon className="w-4 h-4" />
                  </span>
                  <h2 className="text-sm sm:text-base font-bold text-slate-900">
                    {currentMeta.code} — {currentMeta.subtitle}
                  </h2>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${currentStyle.badge}`}
                  >
                    {currentMeta.clause}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed max-w-3xl">
                  {currentMeta.description}
                </p>
              </div>
              <div className="shrink-0">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/80 border border-slate-200 text-[11px] font-semibold text-slate-700">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-blue-600" />
                  Focus: {currentMeta.focusFieldLabel}
                </span>
              </div>
            </div>
          </div>

          {/* 5x5 Risk Heatmap */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between pb-3 mb-4 border-b border-slate-100 gap-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${currentStyle.dot}`}></span>
                  {currentMeta.code} 5×5 Risk Assessment Heatmap
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Click any code badge inside the matrix to inspect why the risk exists, improvements, and future action plan.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px]">
                <span className="flex items-center gap-1 font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Low (1-4)
                </span>
                <span className="flex items-center gap-1 font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  <span className="w-2 h-2 rounded-full bg-amber-500"></span> Medium (5-9)
                </span>
                <span className="flex items-center gap-1 font-semibold text-orange-700 bg-orange-50 px-2 py-0.5 rounded border border-orange-200">
                  <span className="w-2 h-2 rounded-full bg-orange-500"></span> High (10-14)
                </span>
                <span className="flex items-center gap-1 font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                  <span className="w-2 h-2 rounded-full bg-rose-500"></span> Critical (15-25)
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-center text-xs border border-slate-200">
                <thead>
                  <tr className="bg-slate-50 text-slate-700 font-bold">
                    <th className="p-2 border border-slate-200 text-left w-36">
                      Likelihood \ Impact
                    </th>
                    <th className="p-2 border border-slate-200">1 - Negligible</th>
                    <th className="p-2 border border-slate-200">2 - Minor</th>
                    <th className="p-2 border border-slate-200">3 - Moderate</th>
                    <th className="p-2 border border-slate-200">4 - Major</th>
                    <th className="p-2 border border-slate-200">5 - Catastrophic</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { label: "5 - Almost Certain", l: 5 },
                    { label: "4 - Likely", l: 4 },
                    { label: "3 - Possible", l: 3 },
                    { label: "2 - Unlikely", l: 2 },
                    { label: "1 - Rare", l: 1 },
                  ].map((row) => (
                    <tr key={row.l}>
                      <td className="p-2 font-bold text-left bg-slate-50 border border-slate-200 text-slate-800 whitespace-nowrap">
                        {row.label}
                      </td>
                      {[1, 2, 3, 4, 5].map((imp) => {
                        const cellScore = row.l * imp;
                        let bg = "bg-emerald-100/70 text-emerald-900 border-emerald-200";
                        if (cellScore >= 15)
                          bg = "bg-rose-500 text-white border-rose-600 font-bold";
                        else if (cellScore >= 10)
                          bg = "bg-orange-400 text-white border-orange-500 font-bold";
                        else if (cellScore >= 5)
                          bg = "bg-amber-200 text-amber-900 border-amber-300 font-medium";

                        const matchingRisks = activeRisks.filter(
                          (r) => r.likelihood === row.l && r.impact === imp
                        );

                        return (
                          <td
                            key={imp}
                            className={`p-2 border border-slate-200 ${bg} transition align-middle`}
                          >
                            <div className="font-mono text-xs">{cellScore}</div>
                            {matchingRisks.length > 0 && (
                              <div className="mt-1 flex flex-wrap gap-1 justify-center">
                                {matchingRisks.map((m) => (
                                  <button
                                    type="button"
                                    key={m.id}
                                    onClick={() => setSelectedRisk(m)}
                                    className="px-1.5 py-0.5 rounded bg-slate-900/75 hover:bg-slate-950 text-[10px] font-bold text-white tracking-wider shadow-sm hover:scale-105 transition"
                                    title={`Inspect ${m.code}: ${m.title}`}
                                  >
                                    {m.code}
                                  </button>
                                ))}
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Search & Dynamic Filter Bar */}
          <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="relative flex-1 lg:max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={`Search ${currentMeta.shortTitle} by code, title, focus, or owner...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 sm:flex items-center gap-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-1.5">
                <span className="text-[11px] font-semibold text-slate-500">Category:</span>
                <select
                  value={riskTypeFilter}
                  onChange={(e) => setRiskTypeFilter(e.target.value)}
                  className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Categories</option>
                  {availableCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-1.5">
                <span className="text-[11px] font-semibold text-slate-500">Level:</span>
                <select
                  value={levelFilter}
                  onChange={(e) => setLevelFilter(e.target.value)}
                  className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Levels</option>
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
            </div>
          </div>

          {isLoading ? (
            <TableSkeleton rows={5} cols={7} />
          ) : (
            <>
          {/* Mobile & Tablet Cards (< lg) */}
          <div className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {filteredRisks.length === 0 ? (
              <div className="col-span-full bg-white rounded-xl border border-slate-200 p-8 text-center text-xs text-slate-500">
                No risk records matched your current filters for {currentMeta.shortTitle}.
              </div>
            ) : (
              filteredRisks.map((r) => (
                <div
                  key={r.id}
                  onClick={() => setSelectedRisk(r)}
                  className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs hover:shadow-md transition cursor-pointer flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-bold border ${currentStyle.badge}`}
                        >
                          {r.code}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            LEVEL_BADGE[r.level] || LEVEL_BADGE.Medium
                          }`}
                        >
                          {r.score} ({r.level})
                        </span>
                      </div>
                      {r.status === "Controlled" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                          <CheckCircle2 className="w-3 h-3" />
                          Controlled
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 shrink-0">
                          <Clock className="w-3 h-3" />
                          Mitigating
                        </span>
                      )}
                    </div>

                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        {r.category}
                      </span>
                      <h4 className="font-bold text-slate-900 text-sm leading-snug mt-0.5">
                        {r.title}
                      </h4>
                    </div>

                    {r.domainFocus && (
                      <div className="text-[11px] font-medium text-slate-600 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100">
                        {r.domainFocus}
                      </div>
                    )}

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {r.mitigation}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-slate-100 space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                        <User className="w-3 h-3 text-slate-400" />
                        {r.owner}
                      </span>
                      <span>
                        Residual:{" "}
                        <strong className="text-emerald-700">{r.residualScore}</strong> ·{" "}
                        {r.dueDate}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedRisk(r);
                      }}
                      className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-slate-900 hover:bg-blue-700 text-white text-xs font-bold transition"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      View Full Details &amp; Action Plan
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Desktop Table (>= lg) */}
          <div className="hidden lg:block bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/90 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="px-4 py-3">Code / Category</th>
                    <th className="px-4 py-3">
                      Risk Event &amp; {currentMeta.shortTitle} Focus
                    </th>
                    <th className="px-4 py-3 text-center">Inherent</th>
                    <th className="px-4 py-3">Controls &amp; Mitigation</th>
                    <th className="px-4 py-3 text-center">Residual</th>
                    <th className="px-4 py-3">Owner / Target</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRisks.length === 0 ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="px-4 py-10 text-center text-xs text-slate-500"
                      >
                        No records found matching your filter criteria in {currentMeta.code}.
                      </td>
                    </tr>
                  ) : (
                    filteredRisks.map((r) => (
                      <tr
                        key={r.id}
                        onClick={() => setSelectedRisk(r)}
                        className="hover:bg-blue-50/40 transition cursor-pointer"
                      >
                        <td className="px-4 py-3.5 align-top">
                          <span className="font-bold text-blue-700 block whitespace-nowrap">
                            {r.code}
                          </span>
                          <span className="text-[10px] text-slate-500 font-medium block mt-0.5">
                            {r.category}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 max-w-sm align-top">
                          <div className="font-semibold text-slate-900 leading-snug">
                            {r.title}
                          </div>
                          {r.domainFocus && (
                            <div className="text-[10px] font-semibold text-slate-600 bg-slate-100 inline-block px-2 py-0.5 rounded mt-1">
                              {r.domainFocus}
                            </div>
                          )}
                          <div className="text-[11px] text-slate-500 mt-1 line-clamp-1">
                            Cause: {r.cause}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-center align-top whitespace-nowrap">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold ${
                              LEVEL_BADGE[r.level] || LEVEL_BADGE.Medium
                            }`}
                          >
                            {r.score} ({r.level})
                          </span>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            L:{r.likelihood} × I:{r.impact}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 max-w-xs align-top">
                          <p className="text-slate-700 text-xs leading-relaxed line-clamp-2">
                            {r.mitigation}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-center align-top whitespace-nowrap">
                          <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                            {r.residualScore} (Low)
                          </span>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            L:{r.residualLikelihood} × I:{r.residualImpact}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 align-top whitespace-nowrap">
                          <div className="font-medium text-slate-800">{r.owner}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            {r.dueDate}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 align-top whitespace-nowrap">
                          {r.status === "Controlled" ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3" />
                              Controlled
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                              <Clock className="w-3 h-3" />
                              Mitigating
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right align-top whitespace-nowrap">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedRisk(r);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-blue-700 bg-blue-50 hover:bg-blue-600 hover:text-white rounded-lg text-[11px] font-bold transition"
                            title="Inspect Full Details & Future Plan"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Inspect
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
            </>
          )}
        </div>
      )}

      {/* 5. Opportunities Register Tab */}
      {activeTab === "opportunities" && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {opportunityList.map((opp) => (
            <div
              key={opp.id}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                    {opp.code}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {opp.status}
                  </span>
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  {opp.category}
                </span>
                <h4 className="font-bold text-slate-900 text-sm mb-1 mt-0.5">
                  {opp.title}
                </h4>
                <p className="text-xs text-slate-600 mb-3 leading-relaxed">
                  {opp.potential}
                </p>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Strategic Action Plan:
                  </span>
                  <p className="text-slate-700 leading-relaxed">{opp.actionPlan}</p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 block">Target &amp; Owner:</span>
                  <span className="font-bold text-slate-800">
                    {opp.timeframe} ({opp.owner})
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block">Estimated ROI:</span>
                  <span className="font-bold text-emerald-600">{opp.roi}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 6. Full Risk Inspection Detail Modal */}
      {selectedRisk && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-4"
          onClick={() => setSelectedRisk(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-md px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-3">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${currentStyle.badge}`}
                  >
                    {currentMeta.code} • {currentMeta.subtitle}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-900 text-white text-[11px] font-bold">
                    {selectedRisk.code}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      LEVEL_BADGE[selectedRisk.level] || LEVEL_BADGE.Medium
                    }`}
                  >
                    {selectedRisk.level} ({selectedRisk.score})
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                  {selectedRisk.title}
                </h3>
                {selectedRisk.domainFocus && (
                  <p className="text-xs font-medium text-slate-600">
                    {selectedRisk.domainFocus}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedRisk(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4 text-xs">
              {/* Score & Ownership Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-200">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 block">
                    Inherent Risk Score
                  </span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-xl font-bold text-rose-700">
                      {selectedRisk.score}
                    </span>
                    <span className="text-[11px] font-semibold text-rose-600">
                      (L:{selectedRisk.likelihood} × I:{selectedRisk.impact} ·{" "}
                      {selectedRisk.level})
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
                    Target Residual Score
                  </span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-xl font-bold text-emerald-700">
                      {selectedRisk.residualScore}
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-600">
                      (L:{selectedRisk.residualLikelihood} × I:
                      {selectedRisk.residualImpact} · Low)
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                    Ownership &amp; Target
                  </span>
                  <div className="font-bold text-slate-900 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-slate-500" />
                    {selectedRisk.owner}
                  </div>
                  <div className="text-[11px] text-slate-600 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    Due: {selectedRisk.dueDate}
                  </div>
                </div>
              </div>

              {/* 1. Why This Risk Exists */}
              <div className="p-4 rounded-xl bg-rose-50/60 border border-rose-200 space-y-2">
                <div className="flex items-center gap-2 font-bold text-rose-900 text-sm">
                  <FileWarning className="w-4 h-4 text-rose-600 shrink-0" />
                  Why This Risk Exists (Root Cause &amp; Exposure)
                </div>
                <p className="text-slate-700 leading-relaxed">
                  {selectedRisk.whyRisk || selectedRisk.cause}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <div className="bg-white/90 rounded-lg p-2.5 border border-rose-100">
                    <span className="text-[10px] font-bold uppercase text-rose-700 block">
                      Primary Cause
                    </span>
                    <span className="text-slate-800 font-medium">{selectedRisk.cause}</span>
                  </div>
                  <div className="bg-white/90 rounded-lg p-2.5 border border-rose-100">
                    <span className="text-[10px] font-bold uppercase text-rose-700 block">
                      Potential Consequence
                    </span>
                    <span className="text-slate-800 font-medium">
                      {selectedRisk.consequence}
                    </span>
                  </div>
                </div>
              </div>

              {/* 2. How To Improve */}
              <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-2">
                <div className="flex items-center gap-2 font-bold text-emerald-900 text-sm">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  How to Improve &amp; Recommended Controls
                </div>
                <p className="text-slate-700 leading-relaxed">
                  {selectedRisk.howToImprove || selectedRisk.mitigation}
                </p>
                <div className="bg-white/90 rounded-lg p-2.5 border border-emerald-100">
                  <span className="text-[10px] font-bold uppercase text-emerald-700 block">
                    Active Mitigation Measure
                  </span>
                  <span className="text-slate-800 font-medium">
                    {selectedRisk.mitigation}
                  </span>
                </div>
              </div>

              {/* 3. Future Plan & Next Steps */}
              <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 space-y-2.5">
                <div className="flex items-center gap-2 font-bold text-blue-950 text-sm">
                  <ListChecks className="w-4 h-4 text-blue-600 shrink-0" />
                  Future Action Plan &amp; Next Steps Required
                </div>
                <ul className="space-y-2">
                  {(selectedRisk.futurePlan && selectedRisk.futurePlan.length > 0
                    ? selectedRisk.futurePlan
                    : [selectedRisk.mitigation]
                  ).map((step, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 bg-white/90 p-2.5 rounded-lg border border-blue-100 text-slate-800"
                    >
                      <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed font-medium">{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-slate-50 px-5 py-3.5 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
              <div className="text-[11px] text-slate-600 flex items-center gap-2">
                <span>Current Status:</span>
                {selectedRisk.status === "Controlled" ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Controlled
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                    <Clock className="w-3.5 h-3.5" />
                    Mitigating
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (
                      window.confirm(`Delete risk "${selectedRisk.code}"?`)
                    ) {
                      deleteRiskMutation.mutate(
                        selectedRisk._id || selectedRisk.id
                      );
                    }
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleStatus(selectedRisk)}
                  className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition shadow-xs ${
                    selectedRisk.status === "Controlled"
                      ? "bg-amber-500 hover:bg-amber-600 text-white"
                      : "bg-emerald-600 hover:bg-emerald-700 text-white"
                  }`}
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                  {selectedRisk.status === "Controlled"
                    ? "Reopen as Mitigating"
                    : "Mark as Controlled"}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRisk(null)}
                  className="px-4 py-2 rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 7. Add Risk Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-3 sm:p-4"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-2xl border border-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="p-1.5 bg-blue-100 text-blue-700 rounded-lg">
                  <AlertTriangle className="w-4 h-4" />
                </span>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  Add Multi-Standard Risk Assessment
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddRisk} className="space-y-3 mt-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    ISO Standard *
                  </label>
                  <select
                    value={newRisk.targetStandard}
                    onChange={(e) =>
                      setNewRisk({ ...newRisk, targetStandard: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {ISO_STANDARD_META.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.shortTitle} — {s.subtitle}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    Assessment Code *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. HIRA-05 / CCP-04 / SOA-A8.1"
                    value={newRisk.code}
                    onChange={(e) => setNewRisk({ ...newRisk, code: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Mechanical Hazard / CCP-1 / Access Control"
                    value={newRisk.category}
                    onChange={(e) => setNewRisk({ ...newRisk, category: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    Standard Focus (Aspect / Hazard / CCP / SoA)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Critical Limit ≥ 72°C / Annex A.5.15"
                    value={newRisk.domainFocus}
                    onChange={(e) =>
                      setNewRisk({ ...newRisk, domainFocus: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  Risk / Hazard / Aspect Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Describe the risk, aspect/impact, hazard, CCP, or SoA gap..."
                  value={newRisk.title}
                  onChange={(e) => setNewRisk({ ...newRisk, title: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    Root Cause
                  </label>
                  <input
                    type="text"
                    placeholder="What triggers this risk?"
                    value={newRisk.cause}
                    onChange={(e) => setNewRisk({ ...newRisk, cause: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    Potential Consequence
                  </label>
                  <input
                    type="text"
                    placeholder="Impact if risk occurs"
                    value={newRisk.consequence}
                    onChange={(e) =>
                      setNewRisk({ ...newRisk, consequence: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  Why This Risk Exists (Detailed Justification)
                </label>
                <textarea
                  rows="2"
                  placeholder="Explain why this vulnerability or hazard currently exists..."
                  value={newRisk.whyRisk}
                  onChange={(e) => setNewRisk({ ...newRisk, whyRisk: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                ></textarea>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  How to Improve (Controls &amp; Best Practice) *
                </label>
                <textarea
                  required
                  rows="2"
                  placeholder="Recommended controls, engineering fixes, or policy safeguards..."
                  value={newRisk.howToImprove}
                  onChange={(e) =>
                    setNewRisk({
                      ...newRisk,
                      howToImprove: e.target.value,
                      mitigation: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                ></textarea>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  Future Plan &amp; Next Steps (One step per line)
                </label>
                <textarea
                  rows="2"
                  placeholder={"Step 1: Complete baseline inspection\nStep 2: Implement engineering interlock"}
                  value={newRisk.futurePlanText}
                  onChange={(e) =>
                    setNewRisk({ ...newRisk, futurePlanText: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    Likelihood (1 - 5)
                  </label>
                  <select
                    value={newRisk.likelihood}
                    onChange={(e) =>
                      setNewRisk({ ...newRisk, likelihood: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="1">1 - Rare</option>
                    <option value="2">2 - Unlikely</option>
                    <option value="3">3 - Possible</option>
                    <option value="4">4 - Likely</option>
                    <option value="5">5 - Almost Certain</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    Consequence / Impact (1 - 5)
                  </label>
                  <select
                    value={newRisk.impact}
                    onChange={(e) =>
                      setNewRisk({ ...newRisk, impact: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="1">1 - Negligible</option>
                    <option value="2">2 - Minor</option>
                    <option value="3">3 - Moderate</option>
                    <option value="4">4 - Major</option>
                    <option value="5">5 - Catastrophic</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    Risk Owner
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. HSE Lead / CISO"
                    value={newRisk.owner}
                    onChange={(e) => setNewRisk({ ...newRisk, owner: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    Target Completion Date
                  </label>
                  <input
                    type="date"
                    value={newRisk.dueDate}
                    onChange={(e) => setNewRisk({ ...newRisk, dueDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-lg font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold shadow-sm"
                >
                  Save Assessment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
