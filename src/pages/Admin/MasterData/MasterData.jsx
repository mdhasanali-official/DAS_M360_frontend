import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Database,
  Plus,
  Search,
  Building,
  FileText,
  CheckCircle2,
  Edit,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "react-hot-toast";
import api from "../../../utils/api";
import { TableSkeleton } from "../../../components/Shared/Skeleton";

const EMPTY_DEPT = {
  deptId: "",
  name: "",
  code: "",
  head: "",
  staffCount: 0,
  status: "Active",
};

const EMPTY_PREFIX = {
  prefixId: "",
  type: "",
  prefix: "",
  reviewCycle: "Annual",
  retention: "5 Years",
};

export default function MasterData() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("departments");
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deptForm, setDeptForm] = useState(EMPTY_DEPT);
  const [prefixForm, setPrefixForm] = useState(EMPTY_PREFIX);

  const { data: departments = [], isLoading: deptLoading } = useQuery({
    queryKey: ["masterDepartments"],
    queryFn: async () => {
      const res = await api.get("/api/admin/master-data/departments");
      return res.data.departments || [];
    },
  });

  const { data: docPrefixes = [], isLoading: prefixLoading } = useQuery({
    queryKey: ["masterPrefixes"],
    queryFn: async () => {
      const res = await api.get("/api/admin/master-data/prefixes");
      return res.data.prefixes || [];
    },
  });

  const saveDeptMutation = useMutation({
    mutationFn: async (payload) => {
      if (editingItem?._id) {
        const res = await api.put(
          `/api/admin/master-data/departments/${editingItem._id}`,
          payload
        );
        return res.data;
      }
      const res = await api.post("/api/admin/master-data/departments", payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["masterDepartments"] });
      toast.success(
        editingItem ? "Department updated" : "Department created"
      );
      closeModal();
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Failed to save department");
    },
  });

  const deleteDeptMutation = useMutation({
    mutationFn: async (id) => {
      await api.delete(`/api/admin/master-data/departments/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["masterDepartments"] });
      toast.success("Department deleted");
    },
    onError: () => {
      toast.error("Failed to delete department");
    },
  });

  const savePrefixMutation = useMutation({
    mutationFn: async (payload) => {
      if (editingItem?._id) {
        const res = await api.put(
          `/api/admin/master-data/prefixes/${editingItem._id}`,
          payload
        );
        return res.data;
      }
      const res = await api.post("/api/admin/master-data/prefixes", payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["masterPrefixes"] });
      toast.success(editingItem ? "Prefix updated" : "Prefix created");
      closeModal();
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Failed to save prefix");
    },
  });

  const deletePrefixMutation = useMutation({
    mutationFn: async (id) => {
      await api.delete(`/api/admin/master-data/prefixes/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["masterPrefixes"] });
      toast.success("Prefix deleted");
    },
    onError: () => {
      toast.error("Failed to delete prefix");
    },
  });

  const openAddModal = () => {
    setEditingItem(null);
    setDeptForm(EMPTY_DEPT);
    setPrefixForm(EMPTY_PREFIX);
    setIsModalOpen(true);
  };

  const openEditDept = (dept) => {
    setEditingItem(dept);
    setDeptForm({
      deptId: dept.deptId || "",
      name: dept.name || "",
      code: dept.code || "",
      head: dept.head || "",
      staffCount: dept.staffCount || 0,
      status: dept.status || "Active",
    });
    setIsModalOpen(true);
  };

  const openEditPrefix = (pfx) => {
    setEditingItem(pfx);
    setPrefixForm({
      prefixId: pfx.prefixId || "",
      type: pfx.type || "",
      prefix: pfx.prefix || "",
      reviewCycle: pfx.reviewCycle || "Annual",
      retention: pfx.retention || "5 Years",
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (activeTab === "departments") {
      saveDeptMutation.mutate(deptForm);
    } else {
      savePrefixMutation.mutate(prefixForm);
    }
  };

  const filteredDepartments = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return departments;
    return departments.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.code.toLowerCase().includes(q) ||
        d.deptId.toLowerCase().includes(q) ||
        (d.head || "").toLowerCase().includes(q)
    );
  }, [departments, searchTerm]);

  const filteredPrefixes = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return docPrefixes;
    return docPrefixes.filter(
      (p) =>
        p.type.toLowerCase().includes(q) ||
        p.prefix.toLowerCase().includes(q) ||
        p.prefixId.toLowerCase().includes(q)
    );
  }, [docPrefixes, searchTerm]);

  return (
    <div className="w-full space-y-5 pb-8 font-sans text-slate-800">
      <div className="w-full bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <span className="p-2 bg-white/20 backdrop-blur-md rounded-xl inline-flex text-white">
                <Database className="w-6 h-6" />
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                Master Data Configuration
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/20 text-white backdrop-blur-md border border-white/30 uppercase tracking-wider">
                System Taxonomy
              </span>
            </div>
            <p className="text-blue-100 text-sm max-w-2xl leading-relaxed">
              Standardize departmental hierarchies, document coding prefixes, review cycles, and retention taxonomies across your ISO Management System.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={openAddModal}
              className="flex items-center gap-2 px-4 py-2.5 bg-white text-blue-700 hover:bg-blue-50 rounded-xl text-xs font-bold transition shadow-sm active:scale-95"
            >
              <Plus className="w-4 h-4" />
              {activeTab === "departments" ? "Add Department" : "Add Prefix"}
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setActiveTab("departments")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === "departments"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Building className="w-4 h-4" />
            Departments &amp; HODs ({departments.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("prefixes")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === "prefixes"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <FileText className="w-4 h-4" />
            Document Prefixes &amp; Retention ({docPrefixes.length})
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search master records..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {activeTab === "departments" &&
        (deptLoading ? (
          <TableSkeleton rows={6} cols={7} />
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="px-4 py-3">Dept ID</th>
                    <th className="px-4 py-3">Department Name</th>
                    <th className="px-4 py-3">Code</th>
                    <th className="px-4 py-3">Department Head</th>
                    <th className="px-4 py-3">Active Staff</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredDepartments.map((d) => (
                    <tr key={d._id} className="hover:bg-slate-50/70 transition">
                      <td className="px-4 py-3.5 font-bold text-blue-600">
                        {d.deptId}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-900">
                        {d.name}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-slate-700 font-semibold">
                        {d.code}
                      </td>
                      <td className="px-4 py-3.5 text-slate-800 font-medium">
                        {d.head || "—"}
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">
                        {d.staffCount} Personnel
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            d.status === "Active"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-slate-100 text-slate-600 border-slate-200"
                          }`}
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          {d.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditDept(d)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                          title="Edit"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (
                              window.confirm(`Delete department "${d.name}"?`)
                            ) {
                              deleteDeptMutation.mutate(d._id);
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg ml-1"
                          title="Delete"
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
        ))}

      {activeTab === "prefixes" &&
        (prefixLoading ? (
          <TableSkeleton rows={6} cols={6} />
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="px-4 py-3">Prefix ID</th>
                    <th className="px-4 py-3">Document Classification</th>
                    <th className="px-4 py-3">Standard Prefix</th>
                    <th className="px-4 py-3">Mandatory Review Cycle</th>
                    <th className="px-4 py-3">Default Retention Period</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPrefixes.map((p) => (
                    <tr key={p._id} className="hover:bg-slate-50/70 transition">
                      <td className="px-4 py-3.5 font-bold text-blue-600">
                        {p.prefixId}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-900">
                        {p.type}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-blue-700 font-bold">
                        {p.prefix}
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">
                        {p.reviewCycle}
                      </td>
                      <td className="px-4 py-3.5 font-medium text-slate-900">
                        {p.retention}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditPrefix(p)}
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                          title="Edit"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Delete prefix "${p.type}"?`)) {
                              deletePrefixMutation.mutate(p._id);
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg ml-1"
                          title="Delete"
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
        ))}

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={closeModal}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {editingItem ? "Edit" : "Add"}{" "}
                {activeTab === "departments"
                  ? "Department"
                  : "Document Prefix"}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {activeTab === "departments" ? (
              <form onSubmit={handleSubmit} className="space-y-3 mt-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">
                      Dept ID
                    </label>
                    <input
                      type="text"
                      placeholder="Auto if empty"
                      value={deptForm.deptId}
                      onChange={(e) =>
                        setDeptForm({ ...deptForm, deptId: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">
                      Code *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. QC"
                      value={deptForm.code}
                      onChange={(e) =>
                        setDeptForm({ ...deptForm, code: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    Department Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Quality Control & Assurance"
                    value={deptForm.name}
                    onChange={(e) =>
                      setDeptForm({ ...deptForm, name: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">
                      Department Head
                    </label>
                    <input
                      type="text"
                      placeholder="HOD Name"
                      value={deptForm.head}
                      onChange={(e) =>
                        setDeptForm({ ...deptForm, head: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">
                      Staff Count
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={deptForm.staffCount}
                      onChange={(e) =>
                        setDeptForm({
                          ...deptForm,
                          staffCount: Number(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    Status
                  </label>
                  <select
                    value={deptForm.status}
                    onChange={(e) =>
                      setDeptForm({ ...deptForm, status: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-4 py-2 border border-slate-200 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saveDeptMutation.isPending}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold disabled:opacity-60"
                  >
                    {saveDeptMutation.isPending ? "Saving..." : "Save"}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3 mt-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">
                      Prefix ID
                    </label>
                    <input
                      type="text"
                      placeholder="Auto if empty"
                      value={prefixForm.prefixId}
                      onChange={(e) =>
                        setPrefixForm({
                          ...prefixForm,
                          prefixId: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">
                      Standard Prefix *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. SOP-"
                      value={prefixForm.prefix}
                      onChange={(e) =>
                        setPrefixForm({ ...prefixForm, prefix: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    Document Classification *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Standard Operating Procedure"
                    value={prefixForm.type}
                    onChange={(e) =>
                      setPrefixForm({ ...prefixForm, type: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">
                      Review Cycle
                    </label>
                    <input
                      type="text"
                      value={prefixForm.reviewCycle}
                      onChange={(e) =>
                        setPrefixForm({
                          ...prefixForm,
                          reviewCycle: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">
                      Retention Period
                    </label>
                    <input
                      type="text"
                      value={prefixForm.retention}
                      onChange={(e) =>
                        setPrefixForm({
                          ...prefixForm,
                          retention: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-4 py-2 border border-slate-200 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savePrefixMutation.isPending}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold disabled:opacity-60"
                  >
                    {savePrefixMutation.isPending ? "Saving..." : "Save"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
