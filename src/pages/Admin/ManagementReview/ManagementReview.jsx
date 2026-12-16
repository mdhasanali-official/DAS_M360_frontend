import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  UsersRound,
  Calendar,
  CheckCircle2,
  Clock,
  Plus,
  ShieldCheck,
  Award,
  FileText,
  X,
  Trash2,
} from "lucide-react";
import { toast } from "react-hot-toast";
import StatCard from "../../../components/StatCard";
import api from "../../../utils/api";
import {
  StatCardsSkeleton,
  TableSkeleton,
} from "../../../components/Shared/Skeleton";

const MANDATORY_INPUTS = [
  {
    clause: "9.3.2 a",
    item: "Status of actions from previous management reviews",
    status: "Reviewed & Approved",
  },
  {
    clause: "9.3.2 b",
    item: "Changes in external and internal issues relevant to QMS (Clause 4.1)",
    status: "Reviewed & Approved",
  },
  {
    clause: "9.3.2 c",
    item: "Customer satisfaction, quality objectives, process performance & audit results",
    status: "Reviewed & Approved",
  },
  {
    clause: "9.3.2 d–g",
    item: "External providers, resource adequacy, risk actions & continual improvement",
    status: "Reviewed & Approved",
  },
];

const ACTION_STATUS_CYCLE = {
  Planned: "In Progress",
  "In Progress": "Completed",
  Completed: "Planned",
};

export default function ManagementReview() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("meetings");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [newMeeting, setNewMeeting] = useState({
    title: "",
    date: "",
    chairperson: "Managing Director",
    secretary: "Quality Director",
    attendees: 8,
  });

  const { data, isLoading } = useQuery({
    queryKey: ["mrmData"],
    queryFn: async () => {
      const res = await api.get("/api/admin/mrm");
      return res.data;
    },
    staleTime: 0,
    refetchOnMount: "always",
  });

  const meetings = data?.meetings || [];
  const actionItems = data?.actionItems || [];

  const createMeetingMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await api.post("/api/admin/mrm/meetings", payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mrmData"] });
      setIsModalOpen(false);
      setNewMeeting({
        title: "",
        date: "",
        chairperson: "Managing Director",
        secretary: "Quality Director",
        attendees: 8,
      });
      toast.success("MRM Meeting scheduled");
    },
    onError: () => toast.error("Failed to schedule MRM"),
  });

  const updateMeetingMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      const res = await api.put(`/api/admin/mrm/meetings/${id}`, { status });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mrmData"] });
      toast.success("Meeting status updated");
    },
  });

  const deleteMeetingMutation = useMutation({
    mutationFn: async (id) => {
      await api.delete(`/api/admin/mrm/meetings/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mrmData"] });
      toast.success("Meeting deleted");
    },
  });

  const updateActionMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      const res = await api.put(`/api/admin/mrm/actions/${id}`, { status });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mrmData"] });
      toast.success("Action item status updated");
    },
  });

  const completedMeetings = meetings.filter(
    (m) => m.status === "Completed"
  ).length;
  const completedActions = actionItems.filter(
    (a) => a.status === "Completed"
  ).length;

  return (
    <div className="w-full space-y-5 pb-8 font-sans text-slate-800">
      <div className="w-full bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <span className="p-2 bg-white/20 backdrop-blur-md rounded-xl inline-flex text-white">
                <UsersRound className="w-6 h-6" />
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                Management Review (MRM)
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/20 text-white backdrop-blur-md border border-white/30 uppercase tracking-wider">
                Clause 9.3
              </span>
            </div>
            <p className="text-blue-100 text-sm max-w-2xl leading-relaxed">
              Top management reviews the management system at planned intervals to ensure continuing suitability, adequacy, and effectiveness.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-white text-blue-700 hover:bg-blue-50 rounded-xl text-xs font-bold transition shadow-sm active:scale-95"
            >
              <Plus className="w-4 h-4" />
              Schedule MRM
            </button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-5">
          <StatCardsSkeleton count={6} />
          <TableSkeleton rows={4} cols={6} />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-4">
            <StatCard
              title="MRM Meetings"
              value={meetings.length}
              subtitle="Total Recorded"
              icon={Calendar}
              tone="blue"
            />
            <StatCard
              title="Completed"
              value={completedMeetings}
              subtitle="Minutes Filed"
              icon={CheckCircle2}
              tone="emerald"
            />
            <StatCard
              title="Scheduled"
              value={meetings.length - completedMeetings}
              subtitle="Upcoming"
              icon={Clock}
              tone="amber"
            />
            <StatCard
              title="Mandatory Inputs"
              value="12 / 12"
              subtitle="Clause 9.3.2"
              icon={FileText}
              tone="indigo"
            />
            <StatCard
              title="MRM Actions"
              value={actionItems.length}
              subtitle={`${completedActions} Completed`}
              icon={Award}
              tone="purple"
            />
            <StatCard
              title="Governance"
              value="Compliant"
              subtitle="Audit Ready"
              icon={ShieldCheck}
              tone="teal"
            />
          </div>

          <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab("meetings")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                activeTab === "meetings"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              MRM Meetings ({meetings.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("actions")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                activeTab === "actions"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              Output Action Items ({actionItems.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("inputs")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                activeTab === "inputs"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              Clause 9.3.2 Inputs Checklist
            </button>
          </div>

          {activeTab === "meetings" && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="px-4 py-3">MRM ID</th>
                      <th className="px-4 py-3">Meeting Title</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Chairperson</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {meetings.map((m) => (
                      <tr key={m._id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3.5 font-bold text-blue-700">
                          {m.mrmCode}
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-slate-900">
                          {m.title}
                        </td>
                        <td className="px-4 py-3.5 text-slate-600">{m.date}</td>
                        <td className="px-4 py-3.5 text-slate-700">
                          {m.chairperson}
                        </td>
                        <td className="px-4 py-3.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateMeetingMutation.mutate({
                                id: m._id,
                                status:
                                  m.status === "Completed"
                                    ? "Scheduled"
                                    : "Completed",
                              })
                            }
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                              m.status === "Completed"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-amber-50 text-amber-700 border-amber-200"
                            }`}
                          >
                            {m.status}
                          </button>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => deleteMeetingMutation.mutate(m._id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg"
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
          )}

          {activeTab === "actions" && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="px-4 py-3">Action ID</th>
                      <th className="px-4 py-3">Output Type</th>
                      <th className="px-4 py-3">Action Item</th>
                      <th className="px-4 py-3">Owner</th>
                      <th className="px-4 py-3">Due Date</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {actionItems.map((a) => (
                      <tr key={a._id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3.5 font-bold text-blue-700">
                          {a.actionCode}
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-slate-700">
                          {a.outputType}
                        </td>
                        <td className="px-4 py-3.5 max-w-sm text-slate-800">
                          {a.action}
                        </td>
                        <td className="px-4 py-3.5 text-slate-700">
                          {a.owner}
                        </td>
                        <td className="px-4 py-3.5 text-slate-500">
                          {a.dueDate}
                        </td>
                        <td className="px-4 py-3.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateActionMutation.mutate({
                                id: a._id,
                                status:
                                  ACTION_STATUS_CYCLE[a.status] || "Completed",
                              })
                            }
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                              a.status === "Completed"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-amber-50 text-amber-700 border-amber-200"
                            }`}
                          >
                            {a.status}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "inputs" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {MANDATORY_INPUTS.map((inp) => (
                <div
                  key={inp.clause}
                  className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-bold text-[11px]">
                      Clause {inp.clause}
                    </span>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      {inp.status}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-900">
                    {inp.item}
                  </p>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                Schedule Management Review
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                createMeetingMutation.mutate(newMeeting);
              }}
              className="space-y-3 mt-4 text-xs"
            >
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Meeting Title *
                </label>
                <input
                  type="text"
                  required
                  value={newMeeting.title}
                  onChange={(e) =>
                    setNewMeeting({ ...newMeeting, title: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={newMeeting.date}
                    onChange={(e) =>
                      setNewMeeting({ ...newMeeting, date: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Chairperson
                  </label>
                  <input
                    type="text"
                    value={newMeeting.chairperson}
                    onChange={(e) =>
                      setNewMeeting({
                        ...newMeeting,
                        chairperson: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold"
                >
                  Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
