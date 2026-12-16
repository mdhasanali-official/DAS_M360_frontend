import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  FileCheck2,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Clock,
  Plus,
  Search,
  ShieldCheck,
  Award,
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

const AUDIT_STATUS_CYCLE = {
  Scheduled: "In Progress",
  "In Progress": "Completed",
  Completed: "Scheduled",
};

const FINDING_STATUS_CYCLE = {
  Open: "In Progress",
  "In Progress": "Closed & Verified",
  "Closed & Verified": "Open",
};

export default function Audits() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("schedule");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [newAudit, setNewAudit] = useState({
    title: "",
    type: "Internal",
    clauses: "",
    leadAuditor: "",
    auditeeDept: "",
    plannedDate: "",
  });

  const { data, isLoading } = useQuery({
    queryKey: ["auditsData"],
    queryFn: async () => {
      const res = await api.get("/api/admin/audits");
      return res.data;
    },
    staleTime: 0,
    refetchOnMount: "always",
  });

  const auditList = data?.audits || [];
  const findingsLog = data?.findings || [];

  const createAuditMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await api.post("/api/admin/audits", payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auditsData"] });
      setIsModalOpen(false);
      setNewAudit({
        title: "",
        type: "Internal",
        clauses: "",
        leadAuditor: "",
        auditeeDept: "",
        plannedDate: "",
      });
      toast.success("Audit scheduled successfully");
    },
    onError: () => toast.error("Failed to schedule audit"),
  });

  const updateAuditMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      const res = await api.put(`/api/admin/audits/${id}`, { status });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auditsData"] });
      toast.success("Audit status updated");
    },
  });

  const deleteAuditMutation = useMutation({
    mutationFn: async (id) => {
      await api.delete(`/api/admin/audits/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auditsData"] });
      toast.success("Audit deleted");
    },
  });

  const updateFindingMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      const res = await api.put(`/api/admin/audits/findings/${id}`, { status });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auditsData"] });
      toast.success("Finding status updated");
    },
  });

  const filteredAudits = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return auditList.filter((a) => {
      const matchesSearch =
        a.title.toLowerCase().includes(q) ||
        (a.auditCode || "").toLowerCase().includes(q) ||
        (a.auditeeDept || "").toLowerCase().includes(q) ||
        (a.leadAuditor || "").toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === "all" ||
        a.status.toLowerCase() === statusFilter.toLowerCase();
      return matchesSearch && matchesStatus;
    });
  }, [auditList, searchTerm, statusFilter]);

  const completedCount = auditList.filter(
    (a) => a.status === "Completed"
  ).length;
  const upcomingCount = auditList.filter(
    (a) => a.status !== "Completed"
  ).length;
  const openFindings = findingsLog.filter(
    (f) => f.status !== "Closed & Verified"
  ).length;

  return (
    <div className="w-full space-y-5 pb-8 font-sans text-slate-800">
      <div className="w-full bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <span className="p-2 bg-white/20 backdrop-blur-md rounded-xl inline-flex text-white">
                <FileCheck2 className="w-6 h-6" />
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                Internal &amp; External Audit Management
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/20 text-white backdrop-blur-md border border-white/30 uppercase tracking-wider">
                Clause 9.2
              </span>
            </div>
            <p className="text-blue-100 text-sm max-w-2xl leading-relaxed">
              Plan, execute, and verify internal audits, supplier audits, and third-party certification surveillance audits.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-white text-blue-700 hover:bg-blue-50 rounded-xl text-xs font-bold transition shadow-sm active:scale-95"
            >
              <Plus className="w-4 h-4" />
              Schedule Audit
            </button>
          </div>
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
              title="Annual Program"
              value={auditList.length}
              subtitle="Audits Planned"
              icon={Calendar}
              tone="blue"
            />
            <StatCard
              title="Completed"
              value={completedCount}
              subtitle="Verified Runs"
              icon={CheckCircle2}
              tone="emerald"
            />
            <StatCard
              title="Upcoming"
              value={upcomingCount}
              subtitle="Scheduled / Active"
              icon={Clock}
              tone="amber"
            />
            <StatCard
              title="Open Findings"
              value={openFindings}
              subtitle="Action Required"
              icon={AlertCircle}
              tone="rose"
            />
            <StatCard
              title="Findings Logged"
              value={findingsLog.length}
              subtitle="NC & OFI"
              icon={Award}
              tone="indigo"
            />
            <StatCard
              title="CB Status"
              value="Certified"
              subtitle="Audit Ready"
              icon={ShieldCheck}
              tone="teal"
            />
          </div>

          <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
            <button
              type="button"
              onClick={() => setActiveTab("schedule")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === "schedule"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Calendar className="w-4 h-4" />
              Annual Audit Program ({auditList.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("findings")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === "findings"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <AlertCircle className="w-4 h-4" />
              Audit Findings Log ({findingsLog.length})
            </button>
          </div>

          {activeTab === "schedule" && (
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search audit code, title, department..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700"
                >
                  <option value="all">All Status</option>
                  <option value="Scheduled">Scheduled</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                      <tr>
                        <th className="px-4 py-3">Audit Code</th>
                        <th className="px-4 py-3">Audit Title &amp; Scope</th>
                        <th className="px-4 py-3">Lead Auditor</th>
                        <th className="px-4 py-3">Planned Date</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredAudits.map((a) => (
                        <tr key={a._id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3.5 font-bold text-blue-700">
                            {a.auditCode}
                          </td>
                          <td className="px-4 py-3.5 max-w-sm">
                            <div className="font-semibold text-slate-900">
                              {a.title}
                            </div>
                            <div className="text-[10px] text-slate-500">
                              {a.clauses} • {a.auditeeDept}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-slate-700">
                            {a.leadAuditor}
                          </td>
                          <td className="px-4 py-3.5 text-slate-600">
                            {a.plannedDate}
                          </td>
                          <td className="px-4 py-3.5">
                            <button
                              type="button"
                              onClick={() =>
                                updateAuditMutation.mutate({
                                  id: a._id,
                                  status:
                                    AUDIT_STATUS_CYCLE[a.status] || "Completed",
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
                          <td className="px-4 py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => deleteAuditMutation.mutate(a._id)}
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
            </div>
          )}

          {activeTab === "findings" && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="px-4 py-3">Finding ID</th>
                      <th className="px-4 py-3">Clause / Type</th>
                      <th className="px-4 py-3">Description</th>
                      <th className="px-4 py-3">Department</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {findingsLog.map((f) => (
                      <tr key={f._id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3.5 font-bold text-blue-700">
                          {f.findingCode}
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="font-semibold text-slate-800 block">
                            {f.clause}
                          </span>
                          <span className="text-[10px] text-rose-600 font-bold">
                            {f.type}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 max-w-sm text-slate-700">
                          {f.description}
                        </td>
                        <td className="px-4 py-3.5 text-slate-700">{f.dept}</td>
                        <td className="px-4 py-3.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateFindingMutation.mutate({
                                id: f._id,
                                status:
                                  FINDING_STATUS_CYCLE[f.status] ||
                                  "Closed & Verified",
                              })
                            }
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                              f.status === "Closed & Verified"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-amber-50 text-amber-700 border-amber-200"
                            }`}
                          >
                            {f.status}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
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
            className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                Schedule Audit (Clause 9.2)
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
                createAuditMutation.mutate(newAudit);
              }}
              className="space-y-3 mt-4 text-xs"
            >
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Audit Title *
                </label>
                <input
                  type="text"
                  required
                  value={newAudit.title}
                  onChange={(e) =>
                    setNewAudit({ ...newAudit, title: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Type
                  </label>
                  <select
                    value={newAudit.type}
                    onChange={(e) =>
                      setNewAudit({ ...newAudit, type: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  >
                    <option value="Internal">Internal</option>
                    <option value="External (CB)">External (CB)</option>
                    <option value="Supplier Audit">Supplier Audit</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Planned Date
                  </label>
                  <input
                    type="date"
                    value={newAudit.plannedDate}
                    onChange={(e) =>
                      setNewAudit({ ...newAudit, plannedDate: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Lead Auditor
                  </label>
                  <input
                    type="text"
                    value={newAudit.leadAuditor}
                    onChange={(e) =>
                      setNewAudit({ ...newAudit, leadAuditor: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Auditee Department
                  </label>
                  <input
                    type="text"
                    value={newAudit.auditeeDept}
                    onChange={(e) =>
                      setNewAudit({ ...newAudit, auditeeDept: e.target.value })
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
