import { useState, useEffect, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  FileText,
  Users,
  Search,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Layers,
  Wrench,
  Radio,
  X,
  FileSpreadsheet,
  ExternalLink,
  Upload,
} from "lucide-react";
import { toast } from "react-hot-toast";
import StatCard from "../../../components/StatCard";
import api from "../../../utils/api";
import {
  StatCardsSkeleton,
  TableSkeleton,
} from "../../../components/Shared/Skeleton";

export default function Support({ defaultTab = "documents" }) {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState(defaultTab);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  const [docSearch, setDocSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isAddDocModalOpen, setIsAddDocModalOpen] = useState(false);
  const [docFile, setDocFile] = useState(null);

  const [newDoc, setNewDoc] = useState({
    code: "",
    title: "",
    type: "SOP",
    dept: "Quality",
    version: "v1.0",
    owner: "",
    approver: "Quality Director",
    retention: "5 Years",
    location: "QMS Cloud Vault",
  });

  const { data, isLoading } = useQuery({
    queryKey: ["supportData"],
    queryFn: async () => {
      const res = await api.get("/api/admin/support");
      return res.data;
    },
    staleTime: 0,
    refetchOnMount: "always",
  });

  const documents = data?.documents || [];
  const trainingList = data?.trainings || [];
  const calibrationList = data?.calibrations || [];

  const createDocMutation = useMutation({
    mutationFn: async () => {
      const formData = new FormData();
      Object.entries(newDoc).forEach(([k, v]) => formData.append(k, v));
      if (docFile) {
        formData.append("file", docFile);
      }
      const res = await api.post("/api/admin/support/documents", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["supportData"] });
      setIsAddDocModalOpen(false);
      setDocFile(null);
      setNewDoc({
        code: "",
        title: "",
        type: "SOP",
        dept: "Quality",
        version: "v1.0",
        owner: "",
        approver: "Quality Director",
        retention: "5 Years",
        location: "QMS Cloud Vault",
      });
      toast.success("Controlled document added");
    },
    onError: (err) =>
      toast.error(err.response?.data?.message || "Failed to add document"),
  });

  const updateDocMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      const res = await api.put(`/api/admin/support/documents/${id}`, {
        status,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["supportData"] });
      toast.success("Document status updated");
    },
  });

  const deleteDocMutation = useMutation({
    mutationFn: async (id) => {
      await api.delete(`/api/admin/support/documents/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["supportData"] });
      toast.success("Document deleted");
    },
  });

  const updateTrainingMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      const res = await api.put(`/api/admin/support/trainings/${id}`, {
        status,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["supportData"] });
      toast.success("Training status updated");
    },
  });

  const updateCalibrationMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      const res = await api.put(`/api/admin/support/calibrations/${id}`, {
        status,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["supportData"] });
      toast.success("Calibration status updated");
    },
  });

  const filteredDocs = useMemo(() => {
    const q = docSearch.toLowerCase();
    return documents.filter((doc) => {
      const matchesSearch =
        doc.title.toLowerCase().includes(q) ||
        doc.code.toLowerCase().includes(q) ||
        (doc.owner || "").toLowerCase().includes(q) ||
        (doc.dept || "").toLowerCase().includes(q);
      const matchesType = typeFilter === "all" || doc.type === typeFilter;
      const matchesStatus =
        statusFilter === "all" || doc.status === statusFilter;
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [documents, docSearch, typeFilter, statusFilter]);

  const approvedDocs = documents.filter((d) => d.status === "Approved").length;
  const completedTrainings = trainingList.filter(
    (t) => t.status === "Completed"
  ).length;
  const dueCalibrations = calibrationList.filter(
    (c) => c.status === "Due Soon"
  ).length;

  return (
    <div className="w-full space-y-5 pb-8 font-sans text-slate-800">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
            08 / DO · CLAUSE 7.5
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
            Document Control &amp; Support
          </h1>
          <p className="text-xs sm:text-[13px] text-slate-500 mt-1">
            Control documented information (7.5), training competency (7.2), equipment calibration (7.1.5), and communication matrix (7.4).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setIsAddDocModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563eb] hover:bg-blue-700 text-white font-semibold text-xs shadow-sm transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Controlled Document</span>
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-5">
          <StatCardsSkeleton count={6} />
          <TableSkeleton rows={6} cols={7} />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-4">
            <StatCard
              title="Controlled Docs"
              value={documents.length}
              subtitle={`${approvedDocs} Approved`}
              icon={FileText}
              tone="blue"
            />
            <StatCard
              title="Under Review"
              value={documents.length - approvedDocs}
              subtitle="Pending sign-off"
              icon={Clock}
              tone="amber"
            />
            <StatCard
              title="Training Sessions"
              value={trainingList.length}
              subtitle={`${completedTrainings} Completed`}
              icon={Users}
              tone="emerald"
            />
            <StatCard
              title="Calibrated Tools"
              value={calibrationList.length}
              subtitle="Clause 7.1.5"
              icon={Wrench}
              tone="indigo"
            />
            <StatCard
              title="Calibration Due"
              value={dueCalibrations}
              subtitle="Action required"
              icon={AlertCircle}
              tone="rose"
            />
            <StatCard
              title="Vault Storage"
              value="Cloudinary"
              subtitle="Live Synced"
              icon={Layers}
              tone="teal"
            />
          </div>

          <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab("documents")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                activeTab === "documents"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <FileText className="w-4 h-4" />
              Document Master List ({documents.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("training")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                activeTab === "training"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Users className="w-4 h-4" />
              Training Records ({trainingList.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("calibration")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                activeTab === "calibration"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Wrench className="w-4 h-4" />
              Calibration Register ({calibrationList.length})
            </button>
          </div>

          {activeTab === "documents" && (
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search document code, title, owner..."
                    value={docSearch}
                    onChange={(e) => setDocSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700"
                  >
                    <option value="all">All Types</option>
                    <option value="Manual">Manual</option>
                    <option value="Policy">Policy</option>
                    <option value="SOP">SOP</option>
                    <option value="Work Instruction">Work Instruction</option>
                    <option value="Form">Form</option>
                    <option value="External Doc">External Doc</option>
                  </select>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700"
                  >
                    <option value="all">All Status</option>
                    <option value="Approved">Approved</option>
                    <option value="Under Review">Under Review</option>
                  </select>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                      <tr>
                        <th className="px-4 py-3">Code / Type</th>
                        <th className="px-4 py-3">Document Title</th>
                        <th className="px-4 py-3">Dept / Owner</th>
                        <th className="px-4 py-3">Version / Rev</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredDocs.map((doc) => (
                        <tr
                          key={doc._id}
                          className="hover:bg-slate-50/70 transition"
                        >
                          <td className="px-4 py-3.5">
                            <span className="font-bold text-blue-700 block">
                              {doc.code}
                            </span>
                            <span className="text-[10px] text-slate-500">
                              {doc.type}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 max-w-sm">
                            <div className="font-semibold text-slate-900">
                              {doc.title}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              Retention: {doc.retention}
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="font-medium text-slate-800">
                              {doc.dept}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {doc.owner}
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="font-mono font-bold text-slate-700 block">
                              {doc.version}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {doc.revDate}
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            <button
                              type="button"
                              onClick={() =>
                                updateDocMutation.mutate({
                                  id: doc._id,
                                  status:
                                    doc.status === "Approved"
                                      ? "Under Review"
                                      : "Approved",
                                })
                              }
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                                doc.status === "Approved"
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : "bg-amber-50 text-amber-700 border-amber-200"
                              }`}
                            >
                              {doc.status === "Approved" ? (
                                <CheckCircle2 className="w-3 h-3" />
                              ) : (
                                <Clock className="w-3 h-3" />
                              )}
                              {doc.status}
                            </button>
                          </td>
                          <td className="px-4 py-3.5 text-right whitespace-nowrap">
                            {doc.fileUrl && (
                              <a
                                href={doc.fileUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 px-2 py-1 text-blue-600 hover:bg-blue-50 rounded-lg text-[11px] font-bold mr-1"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                                File
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                if (
                                  window.confirm(`Delete "${doc.code}"?`)
                                ) {
                                  deleteDocMutation.mutate(doc._id);
                                }
                              }}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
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

          {activeTab === "training" && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="px-4 py-3">Training Title</th>
                      <th className="px-4 py-3">Target Dept</th>
                      <th className="px-4 py-3">Participants</th>
                      <th className="px-4 py-3">Trainer</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {trainingList.map((t) => (
                      <tr key={t._id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3.5 font-semibold text-slate-900">
                          {t.title}
                        </td>
                        <td className="px-4 py-3.5 text-slate-700">
                          {t.targetDept}
                        </td>
                        <td className="px-4 py-3.5 font-bold text-blue-600">
                          {t.participants}
                        </td>
                        <td className="px-4 py-3.5 text-slate-600">
                          {t.trainer}
                        </td>
                        <td className="px-4 py-3.5 text-slate-500">
                          {t.scheduledDate}
                        </td>
                        <td className="px-4 py-3.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateTrainingMutation.mutate({
                                id: t._id,
                                status:
                                  t.status === "Completed"
                                    ? "Scheduled"
                                    : "Completed",
                              })
                            }
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                              t.status === "Completed"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-amber-50 text-amber-700 border-amber-200"
                            }`}
                          >
                            {t.status}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "calibration" && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="px-4 py-3">Code</th>
                      <th className="px-4 py-3">Equipment Name</th>
                      <th className="px-4 py-3">Department</th>
                      <th className="px-4 py-3">Next Calibration</th>
                      <th className="px-4 py-3">Certificate</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {calibrationList.map((c) => (
                      <tr key={c._id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3.5 font-bold text-blue-700">
                          {c.code}
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-slate-900">
                          {c.name}
                        </td>
                        <td className="px-4 py-3.5 text-slate-700">{c.dept}</td>
                        <td className="px-4 py-3.5 text-slate-600">
                          {c.nextCal}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-slate-600">
                          {c.certificate}
                        </td>
                        <td className="px-4 py-3.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateCalibrationMutation.mutate({
                                id: c._id,
                                status:
                                  c.status === "Valid" ? "Due Soon" : "Valid",
                              })
                            }
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                              c.status === "Valid"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-rose-50 text-rose-700 border-rose-200"
                            }`}
                          >
                            {c.status}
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

      {isAddDocModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setIsAddDocModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                Add Controlled Document (Clause 7.5)
              </h3>
              <button
                type="button"
                onClick={() => setIsAddDocModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                createDocMutation.mutate();
              }}
              className="space-y-3 mt-4 text-xs"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Document Code *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. SOP-QC-010"
                    value={newDoc.code}
                    onChange={(e) =>
                      setNewDoc({ ...newDoc, code: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Type
                  </label>
                  <select
                    value={newDoc.type}
                    onChange={(e) =>
                      setNewDoc({ ...newDoc, type: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  >
                    <option value="SOP">SOP</option>
                    <option value="Manual">Manual</option>
                    <option value="Policy">Policy</option>
                    <option value="Work Instruction">Work Instruction</option>
                    <option value="Form">Form</option>
                    <option value="External Doc">External Doc</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Document Title *
                </label>
                <input
                  type="text"
                  required
                  value={newDoc.title}
                  onChange={(e) =>
                    setNewDoc({ ...newDoc, title: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Department
                  </label>
                  <input
                    type="text"
                    value={newDoc.dept}
                    onChange={(e) =>
                      setNewDoc({ ...newDoc, dept: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Owner
                  </label>
                  <input
                    type="text"
                    value={newDoc.owner}
                    onChange={(e) =>
                      setNewDoc({ ...newDoc, owner: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Attach File (Cloudinary PDF/Image/Doc)
                </label>
                <label className="flex items-center gap-2 px-3 py-2 border border-dashed border-slate-300 rounded-lg cursor-pointer hover:bg-slate-50">
                  <Upload className="w-4 h-4 text-blue-600" />
                  <span className="text-slate-600 truncate">
                    {docFile ? docFile.name : "Choose PDF, Word, Excel or Image..."}
                  </span>
                  <input
                    type="file"
                    onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddDocModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createDocMutation.isPending}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold disabled:opacity-60"
                >
                  {createDocMutation.isPending ? "Uploading..." : "Save Document"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
