import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Activity,
  Plus,
  Download,
  Search,
  RotateCcw,
  MoreHorizontal,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "react-hot-toast";
import StatCard from "../../../components/StatCard";
import api from "../../../utils/api";
import {
  StatCardsSkeleton,
  TableSkeleton,
} from "../../../components/Shared/Skeleton";

const WORKSPACE_TABS = [
  { key: "register", label: "Resource register" },
  { key: "competency", label: "Competency matrix" },
  { key: "training", label: "Training plan" },
  { key: "awareness", label: "Awareness" },
  { key: "communication", label: "Communication matrix" },
];

const STATUS_BADGE_STYLES = {
  Scheduled: {
    pill: "bg-sky-50 text-sky-700 border-sky-200/70",
    dot: "bg-sky-500",
  },
  "Gap identified": {
    pill: "bg-rose-50 text-rose-700 border-rose-200/70",
    dot: "bg-rose-500",
  },
  "Due for review": {
    pill: "bg-amber-50 text-amber-700 border-amber-200/70",
    dot: "bg-amber-500",
  },
  Published: {
    pill: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
    dot: "bg-emerald-500",
  },
  Verified: {
    pill: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
    dot: "bg-emerald-500",
  },
};

const STATUS_CYCLE = {
  Scheduled: "Published",
  "Gap identified": "Verified",
  "Due for review": "Verified",
  Published: "Scheduled",
  Verified: "Due for review",
};

export default function Resources() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("register");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newRecord, setNewRecord] = useState({
    recordId: "",
    title: "",
    owner: "",
    status: "Scheduled",
    clause: "Clause 7.2",
    notes: "",
  });

  const { data, isLoading } = useQuery({
    queryKey: ["resourceRecords"],
    queryFn: async () => {
      const res = await api.get("/api/admin/resources");
      return res.data.records || [];
    },
    staleTime: 0,
    refetchOnMount: "always",
  });

  const allRecords = data || [];

  const createMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await api.post("/api/admin/resources", payload);
      return res.data;
    },
    onSuccess: (resData) => {
      queryClient.invalidateQueries({ queryKey: ["resourceRecords"] });
      setIsAddModalOpen(false);
      setNewRecord({
        recordId: "",
        title: "",
        owner: "",
        status: "Scheduled",
        clause: "Clause 7.2",
        notes: "",
      });
      toast.success(`Record ${resData.record?.recordId || ""} added`);
    },
    onError: () => toast.error("Failed to add record"),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      const res = await api.put(`/api/admin/resources/${id}`, { status });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["resourceRecords"] });
      toast.success("Status updated");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      await api.delete(`/api/admin/resources/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["resourceRecords"] });
      toast.success("Record deleted");
    },
  });

  const currentList = useMemo(
    () => allRecords.filter((r) => r.tab === activeTab),
    [allRecords, activeTab]
  );

  const filteredRecords = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return currentList.filter((rec) => {
      const matchesSearch =
        rec.recordId.toLowerCase().includes(q) ||
        rec.title.toLowerCase().includes(q) ||
        (rec.owner || "").toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === "All" || rec.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [currentList, searchQuery, statusFilter]);

  const gapCount = allRecords.filter(
    (r) => r.status === "Gap identified"
  ).length;
  const reviewCount = allRecords.filter(
    (r) => r.status === "Due for review"
  ).length;
  const verifiedCount = allRecords.filter(
    (r) => r.status === "Verified" || r.status === "Published"
  ).length;

  const handleAddRecord = (e) => {
    e.preventDefault();
    if (!newRecord.title.trim()) return;
    const prefix =
      activeTab === "competency"
        ? "CMP"
        : activeTab === "training"
        ? "TRN"
        : activeTab === "awareness"
        ? "AWR"
        : activeTab === "communication"
        ? "COM"
        : "RES";
    const generatedId =
      newRecord.recordId.trim() ||
      `${prefix}-${String(allRecords.length + 22).padStart(3, "0")}`;

    createMutation.mutate({
      tab: activeTab,
      recordId: generatedId,
      title: newRecord.title.trim(),
      subtext: "Management system record",
      owner: newRecord.owner.trim() || "Quality team",
      status: newRecord.status,
      clause: newRecord.clause,
      notes:
        newRecord.notes.trim() || "Added to Resources & Competency workspace.",
    });
  };

  return (
    <div className="w-full space-y-5 pb-8 font-sans text-slate-800">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
            07 / DO · CLAUSES 7.1–7.4
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
            Resources &amp; Competency
          </h1>
          <p className="text-xs sm:text-[13px] text-slate-500 mt-1">
            Manage resources, infrastructure, competence, awareness and communication.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start md:self-auto">
          <button
            type="button"
            onClick={() =>
              toast.success("Exported Resources & Competency register")
            }
            className="flex items-center gap-2 px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold transition shadow-2xs"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export</span>
          </button>
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#2563eb] hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add new record</span>
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-5">
          <StatCardsSkeleton count={4} />
          <TableSkeleton rows={5} cols={6} />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            <StatCard
              title="Total records"
              value={String(allRecords.length).padStart(2, "0")}
              subtitle="Across all clauses"
              icon={Activity}
              tone="blue"
            />
            <StatCard
              title="Competency gaps"
              value={String(gapCount).padStart(2, "0")}
              subtitle="Require development"
              icon={Activity}
              tone="emerald"
            />
            <StatCard
              title="Verified / Published"
              value={String(verifiedCount).padStart(2, "0")}
              subtitle="Compliant items"
              icon={Activity}
              tone="amber"
            />
            <StatCard
              title="Resources to review"
              value={String(reviewCount).padStart(2, "0")}
              subtitle="Equipment / infrastructure"
              icon={Activity}
              tone="purple"
            />
          </div>

          <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Resources &amp; Competency workspace
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Manage records, ownership, evidence and status in one place.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(true)}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-slate-50"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>

            <div className="px-4 sm:px-5 border-b border-slate-100 flex items-center gap-5 overflow-x-auto">
              {WORKSPACE_TABS.map((tab) => {
                const active = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={`py-3 text-xs font-medium whitespace-nowrap border-b-2 transition ${
                      active
                        ? "border-blue-600 text-blue-600 font-semibold"
                        : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by ID, title or owner..."
                  className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700"
                >
                  <option value="All">All Status</option>
                  <option value="Scheduled">Scheduled</option>
                  <option value="Gap identified">Gap identified</option>
                  <option value="Due for review">Due for review</option>
                  <option value="Published">Published</option>
                  <option value="Verified">Verified</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setStatusFilter("All");
                  }}
                  className="flex items-center gap-1 px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs text-slate-600 hover:bg-slate-50"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="px-4 py-3">Record ID</th>
                    <th className="px-4 py-3">Title &amp; Notes</th>
                    <th className="px-4 py-3">Clause</th>
                    <th className="px-4 py-3">Owner / Target</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRecords.map((rec) => {
                    const style =
                      STATUS_BADGE_STYLES[rec.status] ||
                      STATUS_BADGE_STYLES.Scheduled;
                    return (
                      <tr
                        key={rec._id}
                        className="hover:bg-slate-50/70 transition"
                      >
                        <td className="px-4 py-3.5 font-bold text-blue-600 whitespace-nowrap">
                          {rec.recordId}
                        </td>
                        <td className="px-4 py-3.5 max-w-md">
                          <div className="font-semibold text-slate-900">
                            {rec.title}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {rec.notes}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                          {rec.clause}
                        </td>
                        <td className="px-4 py-3.5 font-medium text-slate-800 whitespace-nowrap">
                          {rec.owner}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() =>
                              updateMutation.mutate({
                                id: rec._id,
                                status:
                                  STATUS_CYCLE[rec.status] || "Verified",
                              })
                            }
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${style.pill}`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${style.dot}`}
                            />
                            {rec.status}
                          </button>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => deleteMutation.mutate(rec._id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setIsAddModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                Add Resource Record
              </h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddRecord} className="space-y-3 mt-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={newRecord.title}
                  onChange={(e) =>
                    setNewRecord({ ...newRecord, title: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Owner / Target
                  </label>
                  <input
                    type="text"
                    value={newRecord.owner}
                    onChange={(e) =>
                      setNewRecord({ ...newRecord, owner: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Status
                  </label>
                  <select
                    value={newRecord.status}
                    onChange={(e) =>
                      setNewRecord({ ...newRecord, status: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  >
                    <option value="Scheduled">Scheduled</option>
                    <option value="Gap identified">Gap identified</option>
                    <option value="Due for review">Due for review</option>
                    <option value="Published">Published</option>
                    <option value="Verified">Verified</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Notes
                </label>
                <textarea
                  rows={2}
                  value={newRecord.notes}
                  onChange={(e) =>
                    setNewRecord({ ...newRecord, notes: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
