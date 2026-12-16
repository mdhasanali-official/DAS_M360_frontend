import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Gauge,
  CheckCircle2,
  TrendingUp,
  AlertTriangle,
  FileCheck2,
  Users,
  Download,
  Plus,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Trash2,
  X,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { toast } from "react-hot-toast";
import StatCard from "../../../components/StatCard";
import api from "../../../utils/api";
import {
  StatCardsSkeleton,
  TableSkeleton,
} from "../../../components/Shared/Skeleton";

const SATISFACTION_PIE_DATA = [
  { name: "Very Satisfied", value: 55, color: "#2563eb" },
  { name: "Satisfied", value: 37, color: "#0ea5e9" },
  { name: "Neutral", value: 5, color: "#f59e0b" },
  { name: "Dissatisfied", value: 2, color: "#f97316" },
  { name: "Very Dissatisfied", value: 1, color: "#ef4444" },
];

const SATISFACTION_TREND_DATA = [
  { month: "Jan", score: 80 },
  { month: "Feb", score: 85 },
  { month: "Mar", score: 87 },
  { month: "Apr", score: 89 },
  { month: "May", score: 90 },
  { month: "Jun", score: 92 },
];

const KPI_STATUS_CYCLE = {
  "On Track": "At Risk",
  "At Risk": "Delayed",
  Delayed: "On Track",
};

export default function Performance() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isAddKpiOpen, setIsAddKpiOpen] = useState(false);
  const [newKpi, setNewKpi] = useState({
    indicator: "",
    target: "≥ 90%",
    actual: "85%",
    numericActual: 85,
    numericTarget: 90,
    status: "On Track",
  });

  const { data, isLoading } = useQuery({
    queryKey: ["performanceData"],
    queryFn: async () => {
      const res = await api.get("/api/admin/performance");
      return res.data;
    },
    staleTime: 0,
    refetchOnMount: "always",
  });

  const kpis = data?.kpis || [];
  const openAuditFindings = data?.openAuditFindings ?? 0;
  const openNcs = data?.openNcs ?? 0;
  const nextMrmDate = data?.nextMrmDate || "On Schedule";

  const createKpiMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await api.post("/api/admin/performance/kpis", payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["performanceData"] });
      setIsAddKpiOpen(false);
      setNewKpi({
        indicator: "",
        target: "≥ 90%",
        actual: "85%",
        numericActual: 85,
        numericTarget: 90,
        status: "On Track",
      });
      toast.success("KPI added");
    },
    onError: () => toast.error("Failed to add KPI"),
  });

  const updateKpiMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      const res = await api.put(`/api/admin/performance/kpis/${id}`, {
        status,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["performanceData"] });
      toast.success("KPI status updated");
    },
  });

  const deleteKpiMutation = useMutation({
    mutationFn: async (id) => {
      await api.delete(`/api/admin/performance/kpis/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["performanceData"] });
      toast.success("KPI deleted");
    },
  });

  const onTrackCount = kpis.filter((k) => k.status === "On Track").length;
  const achievementRate =
    kpis.length > 0 ? Math.round((onTrackCount / kpis.length) * 100) : 0;

  const processChartData = kpis.map((k) => ({
    name: k.indicator.length > 14 ? `${k.indicator.slice(0, 14)}..` : k.indicator,
    target: k.numericTarget || 90,
    actual: k.numericActual || 80,
  }));

  return (
    <div className="w-full space-y-5 pb-8 font-sans text-slate-800">
      <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-sky-600 rounded-2xl p-6 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="p-2 rounded-xl bg-white/20 backdrop-blur-md">
              <Gauge className="w-6 h-6 text-white" />
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Performance Evaluation Module
            </h1>
            <span className="px-3 py-1 rounded-full bg-white/20 text-xs font-bold tracking-wide uppercase">
              ISO 9001:2015 Clause 9
            </span>
          </div>
          <p className="text-sm sm:text-base text-blue-100 font-normal leading-relaxed max-w-2xl">
            Monitor • Measure • Analyse • Evaluate • Internal Audit (9.2) • Management Review (9.3)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setIsAddKpiOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-blue-700 hover:bg-blue-50 font-semibold text-sm shadow-md transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add KPI</span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/admin/audits")}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-800/80 hover:bg-blue-900 text-white font-semibold text-sm border border-white/20 shadow transition"
          >
            <Download className="w-4 h-4" />
            <span>Open Audits</span>
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-5">
          <StatCardsSkeleton count={6} />
          <TableSkeleton rows={5} cols={6} />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-4">
            <StatCard
              title="Total KPIs"
              value={kpis.length}
              subtitle={`${onTrackCount} On Track`}
              icon={CheckCircle2}
              tone="emerald"
            />
            <StatCard
              title="KPI Achievement"
              value={`${achievementRate}%`}
              subtitle="Live Computed"
              icon={TrendingUp}
              tone="blue"
            />
            <StatCard
              title="Satisfaction"
              value="92%"
              subtitle="Target ≥ 90%"
              icon={Users}
              tone="purple"
            />
            <StatCard
              title="Internal Audit"
              value={openAuditFindings}
              subtitle="Open Findings"
              icon={FileCheck2}
              tone="amber"
            />
            <StatCard
              title="Nonconformities"
              value={openNcs}
              subtitle="Open CAPA"
              icon={AlertTriangle}
              tone="rose"
            />
            <StatCard
              title="Next MRM"
              value="Scheduled"
              subtitle={nextMrmDate}
              icon={Calendar}
              tone="sky"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between">
              <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs">
                    9.1
                  </span>
                  <h2 className="text-base font-bold text-slate-900">
                    KPI Monitoring (Clause 9.1)
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddKpiOpen(true)}
                  className="text-xs font-semibold text-blue-600 hover:underline"
                >
                  + Add KPI
                </button>
              </div>

              <div className="overflow-x-auto flex-1">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-700 font-semibold text-[11px] border-b border-slate-200">
                      <th className="py-2.5 px-3 w-8">#</th>
                      <th className="py-2.5 px-3">KPI Indicator</th>
                      <th className="py-2.5 px-3 text-center">Target</th>
                      <th className="py-2.5 px-3 text-center">Actual</th>
                      <th className="py-2.5 px-3 text-center">Status</th>
                      <th className="py-2.5 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {kpis.map((kpi, idx) => (
                      <tr key={kpi._id} className="hover:bg-blue-50/30">
                        <td className="py-3 px-3 text-slate-400">
                          {String(idx + 1).padStart(2, "0")}
                        </td>
                        <td className="py-3 px-3 font-bold text-slate-800">
                          {kpi.indicator}
                        </td>
                        <td className="py-3 px-3 text-center font-medium text-slate-600">
                          {kpi.target}
                        </td>
                        <td className="py-3 px-3 text-center font-bold text-blue-600">
                          {kpi.actual}{" "}
                          {kpi.trend === "down" ? (
                            <ArrowDownRight className="w-3.5 h-3.5 inline text-amber-500" />
                          ) : (
                            <ArrowUpRight className="w-3.5 h-3.5 inline text-emerald-500" />
                          )}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <button
                            type="button"
                            onClick={() =>
                              updateKpiMutation.mutate({
                                id: kpi._id,
                                status:
                                  KPI_STATUS_CYCLE[kpi.status] || "On Track",
                              })
                            }
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              kpi.status === "On Track"
                                ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                                : kpi.status === "At Risk"
                                ? "bg-amber-100 text-amber-800 border-amber-200"
                                : "bg-rose-100 text-rose-800 border-rose-200"
                            }`}
                          >
                            {kpi.status}
                          </button>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => deleteKpiMutation.mutate(kpi._id)}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
              <h3 className="text-sm font-bold text-slate-900">
                Process Performance vs Target (Clause 9.1.3)
              </h3>
              <div className="w-full h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={processChartData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#f1f5f9"
                    />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} domain={[0, 100]} />
                    <Tooltip />
                    <Bar dataKey="target" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="actual" fill="#2563eb" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <h3 className="text-sm font-bold text-slate-900 mb-3">
                Customer Satisfaction Breakdown (Clause 9.1.2)
              </h3>
              <div className="w-full h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={SATISFACTION_PIE_DATA}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={70}
                      dataKey="value"
                    >
                      {SATISFACTION_PIE_DATA.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <h3 className="text-sm font-bold text-slate-900 mb-3">
                Customer Satisfaction Trend (Jan – Jun)
              </h3>
              <div className="w-full h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={SATISFACTION_TREND_DATA}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                    <YAxis domain={[70, 100]} tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke="#2563eb"
                      strokeWidth={2.5}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}

      {isAddKpiOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setIsAddKpiOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                Add KPI Indicator
              </h3>
              <button
                type="button"
                onClick={() => setIsAddKpiOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                createKpiMutation.mutate(newKpi);
              }}
              className="space-y-3 mt-4 text-xs"
            >
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  KPI Indicator *
                </label>
                <input
                  type="text"
                  required
                  value={newKpi.indicator}
                  onChange={(e) =>
                    setNewKpi({ ...newKpi, indicator: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Target
                  </label>
                  <input
                    type="text"
                    value={newKpi.target}
                    onChange={(e) =>
                      setNewKpi({ ...newKpi, target: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Actual
                  </label>
                  <input
                    type="text"
                    value={newKpi.actual}
                    onChange={(e) =>
                      setNewKpi({ ...newKpi, actual: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddKpiOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold"
                >
                  Save KPI
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
