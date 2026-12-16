import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Users,
  FileText,
  Target,
  BarChart3,
  Download,
  Edit3,
  GitFork,
} from "lucide-react";
import { ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { toast } from "react-hot-toast";
import StatCard from "../../../components/StatCard";
import api from "../../../utils/api";
import {
  StatCardsSkeleton,
  SectionGridSkeleton,
} from "../../../components/Shared/Skeleton";

const STATUS_CYCLE = {
  Planned: "In Progress",
  "In Progress": "Completed",
  Completed: "Planned",
};

export default function Leadership() {
  const queryClient = useQueryClient();
  const [isEditPolicyOpen, setIsEditPolicyOpen] = useState(false);
  const [policyDraft, setPolicyDraft] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["leadershipData"],
    queryFn: async () => {
      const res = await api.get("/api/admin/leadership");
      return res.data;
    },
    staleTime: 0,
    refetchOnMount: "always",
  });

  const leadership = data?.leadership;
  const objectives = data?.objectives || [];
  const meetings = leadership?.meetings || [];
  const actions = leadership?.actions || [];

  const updatePolicyMutation = useMutation({
    mutationFn: async (qualityPolicy) => {
      const res = await api.put("/api/admin/leadership/policy", {
        qualityPolicy,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leadershipData"] });
      setIsEditPolicyOpen(false);
      toast.success("Quality Policy updated & recorded!");
    },
    onError: () => toast.error("Failed to update policy"),
  });

  const updateMeetingMutation = useMutation({
    mutationFn: async ({ meetingId, status }) => {
      const res = await api.put(
        `/api/admin/leadership/meetings/${meetingId}`,
        { status }
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leadershipData"] });
      toast.success("Meeting status updated");
    },
  });

  const updateActionMutation = useMutation({
    mutationFn: async ({ actionId, status }) => {
      const res = await api.put(
        `/api/admin/leadership/actions/${actionId}`,
        { status }
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leadershipData"] });
      toast.success("Action status updated");
    },
  });

  const commitmentMetrics = useMemo(() => {
    const completedMeetings = meetings.filter(
      (m) => m.status === "Completed"
    ).length;
    const completedActions = actions.filter(
      (a) => a.status === "Completed"
    ).length;
    const total = meetings.length + actions.length;
    const rate =
      total > 0
        ? Math.round(((completedMeetings + completedActions) / total) * 100)
        : 92;

    return {
      rate,
      chart: [
        { name: "Policy & Direction", value: 20, color: "#2563eb" },
        {
          name: "Objectives Achieved",
          value: Math.max(10, objectives.length * 3),
          color: "#10b981",
        },
        {
          name: "Meetings Held",
          value: Math.max(8, completedMeetings * 5),
          color: "#f59e0b",
        },
        {
          name: "Actions Closed",
          value: Math.max(8, completedActions * 5),
          color: "#8b5cf6",
        },
      ],
    };
  }, [meetings, actions, objectives]);

  const openPolicyModal = () => {
    setPolicyDraft(leadership?.qualityPolicy || "");
    setIsEditPolicyOpen(true);
  };

  return (
    <div className="w-full space-y-5 pb-8 font-sans text-slate-800">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
            04 / PLAN · CLAUSE 5
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
            Leadership &amp; Commitment
          </h1>
          <p className="text-xs sm:text-[13px] text-slate-500 mt-1">
            Direction, Leadership Commitment (5.1), Quality Policy (5.2), and Roles, Responsibilities &amp; Authorities (5.3).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
          <button
            type="button"
            onClick={() =>
              toast.success("Generating Leadership Commitment Report (PDF)...")
            }
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs transition shadow-2xs"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export</span>
          </button>

          <button
            type="button"
            onClick={openPolicyModal}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563eb] hover:bg-blue-700 text-white font-semibold text-xs shadow-sm transition disabled:opacity-60"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Policy</span>
          </button>
        </div>
      </div>

      {isLoading || !leadership ? (
        <div className="space-y-5">
          <StatCardsSkeleton count={5} />
          <SectionGridSkeleton cols={2} rows={2} />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-3.5 sm:gap-4">
            <StatCard
              title="Policies"
              value="05"
              subtitle="Active directives."
              icon={FileText}
              tone="blue"
              className="lg:col-span-2"
            />
            <StatCard
              title="Quality objectives"
              value={String(objectives.length).padStart(2, "0")}
              subtitle="Live tracked."
              icon={Target}
              tone="emerald"
              className="lg:col-span-2"
            />
            <StatCard
              title="Responsibilities"
              value="24"
              subtitle="Defined roles."
              icon={GitFork}
              tone="amber"
              className="lg:col-span-2"
            />
            <StatCard
              title="Meetings"
              value={String(meetings.length).padStart(2, "0")}
              subtitle="Scheduled this year."
              icon={Users}
              tone="purple"
              className="lg:col-span-3"
            />
            <StatCard
              title="Commitment"
              value={`${commitmentMetrics.rate}%`}
              subtitle="Achievement rate."
              icon={BarChart3}
              tone="sky"
              className="col-span-2 lg:col-span-3"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200/90 shadow-2xs p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 pb-3 border-b border-slate-100 mb-3">
                  <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200/70 font-bold text-[11px]">
                    5.1
                  </span>
                  <h2 className="text-sm font-bold text-slate-900">
                    Leadership &amp; Commitment Overview
                  </h2>
                </div>

                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                  Top management demonstrates commitment by establishing organizational direction, setting verified quality policies, assigning departmental roles, and driving a company-wide culture of continual improvement.
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4">
                  <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-200/80 text-center">
                    <FileText className="w-4 h-4 text-rose-600 mx-auto mb-1" />
                    <p className="text-xs font-bold text-slate-800">
                      Drive Policy
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      &amp; Direction
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-200/80 text-center">
                    <Target className="w-4 h-4 text-blue-600 mx-auto mb-1" />
                    <p className="text-xs font-bold text-slate-800">
                      Set Objectives
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      &amp; Review
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-200/80 text-center">
                    <Users className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
                    <p className="text-xs font-bold text-slate-800">
                      Assign Roles
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      &amp; Authorities
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-200/80 text-center">
                    <BarChart3 className="w-4 h-4 text-amber-600 mx-auto mb-1" />
                    <p className="text-xs font-bold text-slate-800">Monitor</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      Performance
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200/90 shadow-2xs p-5 flex flex-col justify-between relative overflow-hidden">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200/70 font-bold text-[11px]">
                      5.2
                    </span>
                    <h3 className="text-sm font-bold text-slate-900">
                      Quality Policy Statement
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={openPolicyModal}
                    className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>
                </div>

                <div className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/80 relative mb-3">
                  <p className="text-xs sm:text-[13px] text-slate-700 italic leading-relaxed">
                    &ldquo;{leadership.qualityPolicy}&rdquo;
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs pt-2 border-t border-slate-100">
                  <div>
                    <p className="font-bold text-slate-800">
                      {leadership.policyVersion}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Policy Revision
                    </p>
                  </div>
                  <div>
                    <p className="font-bold text-slate-800">
                      {leadership.effectiveDate}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Effective Date
                    </p>
                  </div>
                  <div>
                    <p className="font-bold text-slate-800">
                      {leadership.nextReviewDate}
                    </p>
                    <p className="text-[10px] text-slate-400">Next Review</p>
                  </div>
                  <div>
                    <p className="font-bold text-emerald-600">
                      {leadership.approvedBy}
                    </p>
                    <p className="text-[10px] text-slate-400">Approved By</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden flex flex-col justify-between">
              <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">
                  Quality Objectives (Clause 5.2 &amp; 6.2)
                </h3>
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/70">
                  Active Goals
                </span>
              </div>

              <div className="overflow-x-auto flex-1">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-700 font-semibold text-[11px] border-b border-slate-200">
                      <th className="py-2.5 px-3">Objective</th>
                      <th className="py-2.5 px-3 text-center">Target</th>
                      <th className="py-2.5 px-3 text-center">Status</th>
                      <th className="py-2.5 px-3 text-center">Progress</th>
                      <th className="py-2.5 px-3 text-center">Due Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {objectives.map((obj) => (
                      <tr key={obj._id} className="hover:bg-blue-50/30">
                        <td className="py-3 px-3 font-semibold text-slate-900">
                          {obj.objective}
                        </td>
                        <td className="py-3 px-3 text-center font-medium">
                          {obj.target}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              obj.status === "At Risk"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-emerald-100 text-emerald-800"
                            }`}
                          >
                            {obj.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <div className="flex items-center gap-1.5 justify-center">
                            <div className="w-12 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                style={{ width: `${obj.progress}%` }}
                                className={`h-full rounded-full ${
                                  obj.status === "At Risk"
                                    ? "bg-amber-500"
                                    : "bg-emerald-500"
                                }`}
                              />
                            </div>
                            <span className="font-bold text-[10px]">
                              {obj.progress}%
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-center text-slate-500">
                          {obj.dueDate}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200/70 font-bold text-[11px]">
                    5.3
                  </span>
                  <h3 className="text-sm font-bold text-slate-900">
                    Organization Structure &amp; Responsibilities
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    toast("Full organogram chart opened", { icon: "🏛️" })
                  }
                  className="text-xs font-semibold text-blue-600 hover:underline"
                >
                  View Details
                </button>
              </div>

              <div className="space-y-3 my-2">
                <div className="p-3 rounded-xl bg-slate-900 text-white text-center shadow-2xs max-w-sm mx-auto">
                  <p className="text-xs font-bold tracking-wide">
                    Managing Director (MD)
                  </p>
                  <p className="text-[10px] text-slate-300">
                    Leadership &amp; Strategic Direction
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                  <div className="p-2.5 rounded-lg bg-slate-50/70 border border-slate-200/80 text-center">
                    <p className="text-[11px] font-bold text-slate-900">
                      Quality Management
                    </p>
                    <p className="text-[9px] text-blue-600 font-medium mt-0.5">
                      QMS Oversight
                    </p>
                    <div className="mt-2 text-[9px] text-slate-500 text-left space-y-0.5">
                      <p>• QMS Policy</p>
                      <p>• Objectives</p>
                      <p>• MS Performance</p>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-slate-50/70 border border-slate-200/80 text-center">
                    <p className="text-[11px] font-bold text-slate-900">
                      Operations
                    </p>
                    <p className="text-[9px] text-emerald-600 font-medium mt-0.5">
                      Process Execution
                    </p>
                    <div className="mt-2 text-[9px] text-slate-500 text-left space-y-0.5">
                      <p>• Production/Service</p>
                      <p>• Process Mgmt</p>
                      <p>• Operational Control</p>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-slate-50/70 border border-slate-200/80 text-center">
                    <p className="text-[11px] font-bold text-slate-900">
                      Human Resources
                    </p>
                    <p className="text-[9px] text-amber-600 font-medium mt-0.5">
                      Competency &amp; People
                    </p>
                    <div className="mt-2 text-[9px] text-slate-500 text-left space-y-0.5">
                      <p>• Competency</p>
                      <p>• Training</p>
                      <p>• Awareness</p>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-slate-50/70 border border-slate-200/80 text-center">
                    <p className="text-[11px] font-bold text-slate-900">
                      Finance &amp; Admin
                    </p>
                    <p className="text-[9px] text-purple-600 font-medium mt-0.5">
                      Resource Planning
                    </p>
                    <div className="mt-2 text-[9px] text-slate-500 text-left space-y-0.5">
                      <p>• Budgeting</p>
                      <p>• Financial Support</p>
                      <p>• Resource Mgmt</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-4 bg-white rounded-xl p-4 border border-slate-200/90 shadow-2xs flex flex-col justify-between">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                  Leadership Meetings (2026)
                </h3>
                <span className="text-[10px] text-blue-600 font-bold">
                  Click status to update
                </span>
              </div>

              <div className="space-y-2 text-xs">
                {meetings.map((m) => (
                  <div
                    key={m._id}
                    className="p-2 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-bold text-slate-800">{m.date}</p>
                      <p className="text-[10px] text-slate-500">{m.topic}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateMeetingMutation.mutate({
                          meetingId: m._id,
                          status: STATUS_CYCLE[m.status] || "Completed",
                        })
                      }
                      className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                        m.status === "Completed"
                          ? "bg-emerald-100 text-emerald-800"
                          : m.status === "In Progress"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {m.status}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                  Leadership Actions &amp; Follow-up
                </h3>
                <span className="text-[10px] text-emerald-600 font-bold">
                  {actions.length} Tasks
                </span>
              </div>

              <div className="space-y-1.5 text-xs">
                {actions.map((a) => (
                  <div
                    key={a._id}
                    className="p-1.5 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-semibold text-slate-800 text-[11px]">
                        {a.title}
                      </p>
                      <p className="text-[9px] text-slate-400">
                        {a.owner} • Target: {a.targetDate}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateActionMutation.mutate({
                          actionId: a._id,
                          status: STATUS_CYCLE[a.status] || "Completed",
                        })
                      }
                      className={`px-1.5 py-0.5 rounded text-[9px] font-bold shrink-0 ${
                        a.status === "Completed"
                          ? "bg-emerald-100 text-emerald-800"
                          : a.status === "In Progress"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {a.status}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between pb-1 border-b border-slate-100 mb-1">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                  Leadership Commitment Rate
                </h3>
                <span className="text-[10px] text-slate-500 font-semibold">
                  2026
                </span>
              </div>

              <div className="relative w-32 h-32 mx-auto">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={commitmentMetrics.chart}
                      cx="50%"
                      cy="50%"
                      innerRadius={36}
                      outerRadius={50}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {commitmentMetrics.chart.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-xl font-black text-slate-900 leading-none">
                    {commitmentMetrics.rate}%
                  </span>
                  <span className="text-[9px] font-semibold text-slate-400 mt-0.5">
                    Commitment
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-1 text-[10px]">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-600">
                    <span className="w-2 h-2 rounded-full bg-blue-600" /> Policy
                    &amp; Direction
                  </span>
                  <span className="font-bold text-slate-900">100%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-600">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />{" "}
                    Objectives Active
                  </span>
                  <span className="font-bold text-slate-900">
                    {objectives.length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-600">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />{" "}
                    Meetings &amp; Actions
                  </span>
                  <span className="font-bold text-slate-900">
                    {commitmentMetrics.rate}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {isEditPolicyOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
          onClick={() => setIsEditPolicyOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                Edit Quality Policy Statement
              </h3>
              <button
                type="button"
                onClick={() => setIsEditPolicyOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Policy Statement (Clause 5.2) *
                </label>
                <textarea
                  rows={4}
                  value={policyDraft}
                  onChange={(e) => setPolicyDraft(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEditPolicyOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={updatePolicyMutation.isPending}
                  onClick={() => updatePolicyMutation.mutate(policyDraft)}
                  className="px-4 py-2 rounded-lg text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm disabled:opacity-60"
                >
                  {updatePolicyMutation.isPending
                    ? "Saving..."
                    : "Save Policy Statement"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
