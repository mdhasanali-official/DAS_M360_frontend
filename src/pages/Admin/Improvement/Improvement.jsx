import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  Target,
  BarChart3,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";
import { toast } from "react-hot-toast";
import StatCard from "../../../components/StatCard";
import api from "../../../utils/api";
import {
  StatCardsSkeleton,
  TableSkeleton,
} from "../../../components/Shared/Skeleton";

const NC_STATUS_CYCLE = {
  Open: "In Progress",
  "In Progress": "Completed",
  Completed: "Open",
};

const IDEA_STATUS_CYCLE = {
  Planned: "In Progress",
  "In Progress": "Implemented",
  Implemented: "Planned",
};

export default function Improvement() {
  const queryClient = useQueryClient();
  const [isAddNCOpen, setIsAddNCOpen] = useState(false);
  const [newNC, setNewNC] = useState({
    source: "Internal Audit",
    desc: "",
    root: "",
    target: "",
  });

  const { data, isLoading } = useQuery({
    queryKey: ["improvementData"],
    queryFn: async () => {
      const res = await api.get("/api/admin/improvement");
      return res.data;
    },
    staleTime: 0,
    refetchOnMount: "always",
  });

  const ncList = data?.nonconformities || [];
  const ideasList = data?.ideas || [];
  const projectsList = data?.projects || [];

  const createNcMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await api.post("/api/admin/improvement/nc", payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["improvementData"] });
      setIsAddNCOpen(false);
      setNewNC({ source: "Internal Audit", desc: "", root: "", target: "" });
      toast.success("Nonconformity logged successfully!");
    },
    onError: () => toast.error("Failed to log nonconformity"),
  });

  const updateNcMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      const res = await api.put(`/api/admin/improvement/nc/${id}`, { status });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["improvementData"] });
      toast.success("NC status updated");
    },
  });

  const deleteNcMutation = useMutation({
    mutationFn: async (id) => {
      await api.delete(`/api/admin/improvement/nc/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["improvementData"] });
      toast.success("NC deleted");
    },
  });

  const updateIdeaMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      const res = await api.put(`/api/admin/improvement/ideas/${id}`, {
        status,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["improvementData"] });
      toast.success("Idea status updated");
    },
  });

  const capaMetrics = useMemo(() => {
    const completed = ncList.filter((n) => n.status === "Completed").length;
    const inProgress = ncList.filter((n) => n.status === "In Progress").length;
    const open = ncList.filter((n) => n.status === "Open").length;
    const rate =
      ncList.length > 0 ? Math.round((completed / ncList.length) * 100) : 0;

    return {
      completed,
      rate,
      chart: [
        { name: "Completed", value: completed || 1, color: "#10b981" },
        { name: "In Progress", value: inProgress, color: "#38bdf8" },
        { name: "Open", value: open, color: "#ef4444" },
      ],
    };
  }, [ncList]);

  const implementedIdeas = ideasList.filter(
    (i) => i.status === "Implemented"
  ).length;
  const onTrackProjects = projectsList.filter(
    (p) => p.status === "On Track" || p.status === "Completed"
  ).length;

  return (
    <div className="w-full space-y-5 pb-8 font-sans text-slate-800">
      <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-sky-600 rounded-2xl p-6 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="p-2 rounded-xl bg-white/20 backdrop-blur-md">
              <TrendingUp className="w-6 h-6 text-white" />
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Improvement Module (PDCA)
            </h1>
            <span className="px-3 py-1 rounded-full bg-white/20 text-xs font-bold tracking-wide uppercase">
              ISO 9001:2015 Clause 10
            </span>
          </div>
          <p className="text-sm sm:text-base text-blue-100 font-normal leading-relaxed max-w-2xl">
            Nonconformity • Corrective Action (CAPA) • Continual Improvement (10.3) • Lessons Learned
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setIsAddNCOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-blue-700 hover:bg-blue-50 font-semibold text-sm shadow-md transition"
          >
            <Plus className="w-4 h-4" />
            <span>New Nonconformity</span>
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-5">
          <StatCardsSkeleton count={5} />
          <TableSkeleton rows={5} cols={6} />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-3.5 sm:gap-4">
            <StatCard
              title="Total NCs"
              value={ncList.length}
              subtitle="Logged Records"
              icon={AlertTriangle}
              tone="rose"
              className="lg:col-span-2"
            />
            <StatCard
              title="Closed CAPAs"
              value={capaMetrics.completed}
              subtitle={`${capaMetrics.rate}% Closure`}
              icon={CheckCircle2}
              tone="emerald"
              className="lg:col-span-2"
            />
            <StatCard
              title="Improvement Ideas"
              value={ideasList.length}
              subtitle={`Implemented: ${implementedIdeas}`}
              icon={Lightbulb}
              tone="orange"
              className="lg:col-span-2"
            />
            <StatCard
              title="Improvement Projects"
              value={projectsList.length}
              subtitle={`On Track: ${onTrackProjects}`}
              icon={Target}
              tone="blue"
              className="lg:col-span-3"
            />
            <StatCard
              title="Closure Rate"
              value={`${capaMetrics.rate}%`}
              subtitle="Live CAPA Progress"
              icon={BarChart3}
              tone="purple"
              className="col-span-2 lg:col-span-3"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between">
              <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs">
                    10.2
                  </span>
                  <h2 className="text-base font-bold text-slate-900">
                    Nonconformity &amp; Corrective Action (CAPA)
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddNCOpen(true)}
                  className="text-xs font-bold text-blue-600 hover:underline"
                >
                  + Log NC
                </button>
              </div>

              <div className="overflow-x-auto flex-1">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-700 font-semibold text-[11px] border-b border-slate-200">
                      <th className="py-2.5 px-3 w-8">#</th>
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">Source</th>
                      <th className="py-2.5 px-3">Description</th>
                      <th className="py-2.5 px-3">Root Cause</th>
                      <th className="py-2.5 px-3 text-center">Status</th>
                      <th className="py-2.5 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {ncList.map((nc) => (
                      <tr
                        key={nc._id}
                        className="hover:bg-blue-50/30 transition"
                      >
                        <td className="py-3 px-3 text-slate-400 font-medium">
                          {nc.ncNo}
                        </td>
                        <td className="py-3 px-3 text-slate-500 whitespace-nowrap">
                          {nc.date}
                        </td>
                        <td className="py-3 px-3 font-semibold text-slate-700 whitespace-nowrap">
                          {nc.source}
                        </td>
                        <td className="py-3 px-3 font-medium text-slate-900 max-w-xs">
                          {nc.desc}
                        </td>
                        <td className="py-3 px-3 text-slate-600">{nc.root}</td>
                        <td className="py-3 px-3 text-center">
                          <button
                            type="button"
                            onClick={() =>
                              updateNcMutation.mutate({
                                id: nc._id,
                                status: NC_STATUS_CYCLE[nc.status] || "Completed",
                              })
                            }
                            className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                              nc.status === "Completed"
                                ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                                : nc.status === "In Progress"
                                ? "bg-amber-100 text-amber-800 border-amber-200"
                                : "bg-rose-100 text-rose-800 border-rose-200"
                            }`}
                          >
                            {nc.status}
                          </button>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => deleteNcMutation.mutate(nc._id)}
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

            <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
              <h3 className="text-sm font-bold text-slate-900 mb-2">
                CAPA Closure Distribution
              </h3>
              <div className="w-full h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={capaMetrics.chart}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={68}
                      dataKey="value"
                    >
                      {capaMetrics.chart.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-1 text-xs pt-2 border-t border-slate-100">
                {capaMetrics.chart.map((c) => (
                  <div key={c.name} className="flex justify-between">
                    <span className="text-slate-600">{c.name}</span>
                    <span className="font-bold text-slate-900">{c.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900 mb-3">
                Continual Improvement Ideas (Clause 10.3)
              </h3>
              <div className="space-y-2 text-xs">
                {ideasList.map((item) => (
                  <div
                    key={item._id}
                    className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">
                        {item.idea}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {item.source} • {item.benefit}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateIdeaMutation.mutate({
                          id: item._id,
                          status:
                            IDEA_STATUS_CYCLE[item.status] || "Implemented",
                        })
                      }
                      className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                        item.status === "Implemented"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {item.status}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900 mb-3">
                Continual Improvement Projects
              </h3>
              <div className="space-y-2 text-xs">
                {projectsList.map((proj) => (
                  <div
                    key={proj._id}
                    className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">
                        {proj.title}
                      </p>
                      <p className="text-[10px] text-slate-500">
                        {proj.objective} • {proj.owner}
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800 shrink-0">
                      {proj.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {isAddNCOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
          onClick={() => setIsAddNCOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                Log Nonconformity (Clause 10.2)
              </h3>
              <button
                type="button"
                onClick={() => setIsAddNCOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                createNcMutation.mutate(newNC);
              }}
              className="space-y-3 mt-4 text-xs"
            >
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Source
                </label>
                <select
                  value={newNC.source}
                  onChange={(e) =>
                    setNewNC({ ...newNC, source: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                >
                  <option value="Internal Audit">Internal Audit</option>
                  <option value="Customer Complaint">Customer Complaint</option>
                  <option value="Process Monitoring">Process Monitoring</option>
                  <option value="Certification Audit">
                    Certification Audit
                  </option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Description *
                </label>
                <textarea
                  rows={2}
                  required
                  value={newNC.desc}
                  onChange={(e) =>
                    setNewNC({ ...newNC, desc: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Root Cause *
                </label>
                <input
                  type="text"
                  required
                  value={newNC.root}
                  onChange={(e) =>
                    setNewNC({ ...newNC, root: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddNCOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold"
                >
                  Log NC
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
