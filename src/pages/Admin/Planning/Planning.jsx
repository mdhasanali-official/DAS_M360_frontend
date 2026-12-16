import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Target,
  AlertTriangle,
  ClipboardList,
  TrendingUp,
  Plus,
  Download,
  FileCheck2,
  CheckCircle2,
  Trash2,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { toast } from "react-hot-toast";
import StatCard from "../../../components/StatCard";
import api from "../../../utils/api";
import {
  StatCardsSkeleton,
  TableSkeleton,
} from "../../../components/Shared/Skeleton";

const PLAN_STATUS_CYCLE = {
  Planned: "In Progress",
  "In Progress": "Completed",
  Completed: "Planned",
};

export default function Planning() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedYear, setSelectedYear] = useState(2026);
  const [isAddPlanModalOpen, setIsAddPlanModalOpen] = useState(false);
  const [newPlan, setNewPlan] = useState({
    plan: "",
    related: "Opportunity",
    responsible: "",
    targetDate: "",
    status: "In Progress",
  });

  const { data, isLoading } = useQuery({
    queryKey: ["planningData"],
    queryFn: async () => {
      const res = await api.get("/api/admin/planning");
      return res.data;
    },
    staleTime: 0,
    refetchOnMount: "always",
  });

  const strategicPlans = data?.strategicPlans || [];
  const objectives = data?.objectives || [];
  const actionPlans = data?.actionPlans || [];
  const riskPreview = data?.riskPreview || [];

  const createPlanMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await api.post("/api/admin/planning/action-plans", payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["planningData"] });
      setIsAddPlanModalOpen(false);
      setNewPlan({
        plan: "",
        related: "Opportunity",
        responsible: "",
        targetDate: "",
        status: "In Progress",
      });
      toast.success("Action Plan added successfully!");
    },
    onError: () => toast.error("Failed to add action plan"),
  });

  const updatePlanMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      const res = await api.put(`/api/admin/planning/action-plans/${id}`, {
        status,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["planningData"] });
      toast.success("Action plan status updated");
    },
  });

  const deletePlanMutation = useMutation({
    mutationFn: async (id) => {
      await api.delete(`/api/admin/planning/action-plans/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["planningData"] });
      toast.success("Action plan deleted");
    },
  });

  const plansByYear = useMemo(() => {
    return strategicPlans.filter((p) => Number(p.year) === selectedYear);
  }, [strategicPlans, selectedYear]);

  const chartData = useMemo(() => {
    return objectives.map((o) => ({
      name:
        o.objective.length > 18
          ? `${o.objective.slice(0, 18)}...`
          : o.objective,
      target: o.targetNumeric || 90,
      actual: o.actual || o.progress || 0,
    }));
  }, [objectives]);

  const onTrackCount = objectives.filter((o) => o.status === "On Track").length;
  const inProgressPlans = actionPlans.filter(
    (a) => a.status === "In Progress"
  ).length;
  const highRiskCount = riskPreview.filter(
    (r) => r.level === "Critical" || r.level === "High"
  ).length;

  const handleAddPlan = (e) => {
    e.preventDefault();
    if (!newPlan.plan || !newPlan.responsible) {
      toast.error("Please fill in action plan and responsible person");
      return;
    }
    createPlanMutation.mutate(newPlan);
  };

  return (
    <div className="w-full space-y-5 pb-8 font-sans text-slate-800">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
            05 / PLAN · CLAUSE 6
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
            Planning &amp; Strategic Objectives
          </h1>
          <p className="text-xs sm:text-[13px] text-slate-500 mt-1">
            Determine Risks &amp; Opportunities (6.1), Set Quality Objectives (6.2), and Manage Multi-Year Roadmaps (2026–2030).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
          <button
            type="button"
            onClick={() =>
              toast.success("Generating ISO Audit Planning Report (PDF)...")
            }
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs transition shadow-2xs"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export</span>
          </button>

          <button
            type="button"
            onClick={() => setIsAddPlanModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563eb] hover:bg-blue-700 text-white font-semibold text-xs shadow-sm transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Action Plan</span>
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-5">
          <StatCardsSkeleton count={4} />
          <TableSkeleton rows={5} cols={5} />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            <StatCard
              title="Strategic objectives"
              value={String(objectives.length).padStart(2, "0")}
              subtitle={`${onTrackCount} on track.`}
              icon={Target}
              tone="emerald"
            />
            <StatCard
              title="High risk areas"
              value={String(highRiskCount).padStart(2, "0")}
              subtitle="Action required."
              icon={AlertTriangle}
              tone="rose"
            />
            <StatCard
              title="Action plans"
              value={String(actionPlans.length).padStart(2, "0")}
              subtitle={`${inProgressPlans} in progress.`}
              icon={ClipboardList}
              tone="blue"
            />
            <StatCard
              title="Strategic initiatives"
              value={String(strategicPlans.length).padStart(2, "0")}
              subtitle="2026–2030 roadmap."
              icon={TrendingUp}
              tone="purple"
            />
          </div>

          <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200/70 font-bold text-[11px]">
                    6.2
                  </span>
                  <h2 className="text-sm font-bold text-slate-900">
                    Multi-Year Strategic Plan (Roadmap 2026–2030)
                  </h2>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Multi-year organizational initiatives, strategic objectives and ISO surveillance audit readiness
                </p>
              </div>

              <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200 overflow-x-auto">
                {[2026, 2027, 2028, 2029, 2030].map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setSelectedYear(yr)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                      selectedYear === yr
                        ? "bg-blue-600 text-white shadow-sm"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
                    }`}
                  >
                    {yr}{" "}
                    {yr === 2026 && (
                      <span className="text-[10px] opacity-80">(Active)</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-700 font-semibold text-xs border-b border-slate-200">
                    <th className="py-3 px-5 w-24">Year</th>
                    <th className="py-3 px-5">Strategy / Initiative</th>
                    <th className="py-3 px-5">Target Objective</th>
                    <th className="py-3 px-5">Timeline</th>
                    <th className="py-3 px-5 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {plansByYear.map((plan) => (
                    <tr
                      key={plan._id}
                      className="hover:bg-blue-50/30 transition"
                    >
                      <td className="py-4 px-5">
                        <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 font-black text-xs border border-blue-200">
                          {selectedYear}
                        </span>
                      </td>
                      <td className="py-4 px-5 font-bold text-slate-900">
                        {plan.initiative}
                      </td>
                      <td className="py-4 px-5 text-slate-600 text-xs sm:text-sm">
                        {plan.objective}
                      </td>
                      <td className="py-4 px-5 text-slate-500 font-medium text-xs sm:text-sm">
                        {plan.timeline}
                      </td>
                      <td className="py-4 px-5 text-center">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                            plan.status === "Completed"
                              ? "bg-emerald-100 text-emerald-800"
                              : plan.status === "In Progress"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {plan.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden flex flex-col">
              <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200/70 font-bold text-[11px]">
                    6.1
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Risk &amp; Opportunity Assessment
                    </h3>
                    <p className="text-xs text-slate-400">
                      Live top items from Risk Register
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate("/admin/risks")}
                  className="text-xs font-semibold text-blue-600 hover:underline"
                >
                  View 5x5 Matrix
                </button>
              </div>

              <div className="overflow-x-auto flex-1">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-700 font-semibold text-[11px] border-b border-slate-200">
                      <th className="py-2.5 px-3 w-8">#</th>
                      <th className="py-2.5 px-3">Risk / Opportunity</th>
                      <th className="py-2.5 px-3 text-center">Type</th>
                      <th className="py-2.5 px-3 text-center">Level</th>
                      <th className="py-2.5 px-3 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {riskPreview.map((r) => (
                      <tr key={r.id} className="hover:bg-blue-50/30 transition">
                        <td className="py-3 px-3 text-slate-400 font-medium text-center">
                          {r.id}
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-900 max-w-[200px]">
                          {r.item}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              r.type === "Risk"
                                ? "bg-rose-50 text-rose-700"
                                : "bg-emerald-50 text-emerald-700"
                            }`}
                          >
                            {r.type}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                              r.level === "Critical" || r.level === "High"
                                ? "bg-rose-100 text-rose-700 border-rose-200"
                                : "bg-amber-100 text-amber-700 border-amber-200"
                            }`}
                          >
                            {r.level}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                            {r.action}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden flex flex-col">
              <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200/70 font-bold text-[11px]">
                    6.2
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Quality Objectives (2026)
                    </h3>
                    <p className="text-xs text-slate-400">
                      Measurable quality targets &amp; progress percentage
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                  {onTrackCount} of {objectives.length} On Track
                </span>
              </div>

              <div className="p-4 space-y-3.5 flex-1">
                {objectives.map((obj) => (
                  <div
                    key={obj._id}
                    className="p-3 rounded-xl border border-slate-100 bg-slate-50/40 hover:bg-slate-50 transition"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <p className="text-xs font-bold text-slate-800">
                        {obj.objective}
                      </p>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          obj.status === "On Track"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {obj.status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                      <span>
                        KPI:{" "}
                        <strong className="text-slate-700">{obj.kpi}</strong>
                      </span>
                      <span>
                        Target:{" "}
                        <strong className="text-slate-700">{obj.target}</strong>
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-200/80 rounded-full overflow-hidden flex items-center">
                      <div
                        style={{ width: `${obj.progress}%` }}
                        className={`h-full rounded-full ${
                          obj.status === "At Risk"
                            ? "bg-amber-500"
                            : "bg-emerald-500"
                        }`}
                      />
                    </div>
                    <div className="text-right text-[10px] font-bold text-slate-600 mt-1">
                      {obj.progress}% Completed
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden flex flex-col">
              <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200/70 font-bold text-[11px]">
                    6.3
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Planning of Actions &amp; Changes
                    </h3>
                    <p className="text-xs text-slate-400">
                      Ownership, timelines and deliverables
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddPlanModalOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Plan</span>
                </button>
              </div>

              <div className="overflow-x-auto flex-1">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-700 font-semibold text-[11px] border-b border-slate-200">
                      <th className="py-2.5 px-3">Action Plan</th>
                      <th className="py-2.5 px-3">Related To</th>
                      <th className="py-2.5 px-3">Responsible</th>
                      <th className="py-2.5 px-3">Target Date</th>
                      <th className="py-2.5 px-3 text-center">Status</th>
                      <th className="py-2.5 px-3 text-right">Delete</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {actionPlans.map((ap) => (
                      <tr
                        key={ap._id}
                        className="hover:bg-blue-50/30 transition"
                      >
                        <td className="py-3 px-3 font-semibold text-slate-900 max-w-xs">
                          {ap.plan}
                        </td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-medium">
                            {ap.related}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-medium text-slate-700">
                          {ap.responsible}
                        </td>
                        <td className="py-3 px-3 text-slate-500">
                          {ap.targetDate}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <button
                            type="button"
                            onClick={() =>
                              updatePlanMutation.mutate({
                                id: ap._id,
                                status:
                                  PLAN_STATUS_CYCLE[ap.status] || "Completed",
                              })
                            }
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              ap.status === "Completed"
                                ? "bg-emerald-100 text-emerald-800"
                                : ap.status === "In Progress"
                                ? "bg-blue-100 text-blue-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {ap.status}
                          </button>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => deletePlanMutation.mutate(ap._id)}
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

            <div className="lg:col-span-5 space-y-5">
              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                    Key Objective Progress (2026)
                  </h3>
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="flex items-center gap-1 text-blue-600 font-bold">
                      <span className="w-2.5 h-2.5 rounded-sm bg-blue-600" />{" "}
                      Target
                    </span>
                    <span className="flex items-center gap-1 text-emerald-600 font-bold">
                      <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />{" "}
                      Actual
                    </span>
                  </div>
                </div>

                <div className="w-full h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={chartData}
                      margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#f1f5f9"
                      />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 9, fill: "#64748b" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 10, fill: "#64748b" }}
                        axisLine={false}
                        tickLine={false}
                        domain={[0, 100]}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#ffffff",
                          borderRadius: "8px",
                          border: "1px solid #e2e8f0",
                          fontSize: "11px",
                        }}
                      />
                      <Bar
                        dataKey="target"
                        fill="#3b82f6"
                        radius={[4, 4, 0, 0]}
                        barSize={8}
                      />
                      <Bar
                        dataKey="actual"
                        fill="#10b981"
                        radius={[4, 4, 0, 0]}
                        barSize={8}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1.5">
                    <FileCheck2 className="w-4 h-4 text-blue-600" />
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                      Management Review Inputs (Clause 9.3)
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate("/admin/management-review")}
                    className="text-[10px] font-bold text-blue-600 hover:underline"
                  >
                    Open MRM
                  </button>
                </div>

                <div className="space-y-1.5 text-xs text-slate-700">
                  <div className="flex items-center gap-2 p-1.5 rounded bg-blue-50/50">
                    <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span className="truncate">
                      Context &amp; interested parties review status
                    </span>
                  </div>
                  <div className="flex items-center gap-2 p-1.5 rounded bg-blue-50/50">
                    <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span className="truncate">
                      Risk &amp; opportunity assessment status
                    </span>
                  </div>
                  <div className="flex items-center gap-2 p-1.5 rounded bg-blue-50/50">
                    <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span className="truncate">
                      Quality objectives performance &amp; KPI trends
                    </span>
                  </div>
                  <div className="flex items-center gap-2 p-1.5 rounded bg-blue-50/50">
                    <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span className="truncate">
                      Action plan progress &amp; resource requirements
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {isAddPlanModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
          onClick={() => setIsAddPlanModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                Add New Action Plan
              </h3>
              <button
                type="button"
                onClick={() => setIsAddPlanModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddPlan} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Action Plan Description *
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="e.g. Implement clean room hygiene automation..."
                  value={newPlan.plan}
                  onChange={(e) =>
                    setNewPlan({ ...newPlan, plan: e.target.value })
                  }
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Related To
                  </label>
                  <select
                    value={newPlan.related}
                    onChange={(e) =>
                      setNewPlan({ ...newPlan, related: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs sm:text-sm text-slate-800 outline-none"
                  >
                    <option value="Opportunity">Opportunity</option>
                    <option value="Risk">Risk</option>
                    <option value="Objective">Objective</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Status
                  </label>
                  <select
                    value={newPlan.status}
                    onChange={(e) =>
                      setNewPlan({ ...newPlan, status: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs sm:text-sm text-slate-800 outline-none"
                  >
                    <option value="In Progress">In Progress</option>
                    <option value="Planned">Planned</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Responsible Person *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Production Head"
                    value={newPlan.responsible}
                    onChange={(e) =>
                      setNewPlan({ ...newPlan, responsible: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs sm:text-sm text-slate-800 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Target Date
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 31 Dec 2026"
                    value={newPlan.targetDate}
                    onChange={(e) =>
                      setNewPlan({ ...newPlan, targetDate: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs sm:text-sm text-slate-800 outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddPlanModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createPlanMutation.isPending}
                  className="px-4 py-2 rounded-lg text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm disabled:opacity-60"
                >
                  {createPlanMutation.isPending
                    ? "Saving..."
                    : "Save Action Plan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
