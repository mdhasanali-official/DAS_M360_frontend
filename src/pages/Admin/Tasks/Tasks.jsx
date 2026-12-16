import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  CheckSquare,
  Clock,
  AlertCircle,
  CheckCircle2,
  Plus,
  Search,
  X,
  Trash2,
} from "lucide-react";
import { toast } from "react-hot-toast";
import StatCard from "../../../components/StatCard";
import { StatCardsSkeleton, TableSkeleton } from "../../../components/Shared/Skeleton";
import api from "../../../utils/api";

export default function Tasks() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("all");
  const [deptFilter, setDeptFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [newTask, setNewTask] = useState({
    title: "",
    assignedTo: "Md. Imran Hossain",
    department: "Sales & Marketing",
    dueDate: "",
    priority: "Medium",
  });

  const { data, isLoading } = useQuery({
    queryKey: ["adminTasks"],
    queryFn: () => api.get("/api/admin/tasks").then((r) => r.data),
    staleTime: 0,
    refetchOnMount: "always",
  });

  const taskList = data?.tasks || [];

  const createMutation = useMutation({
    mutationFn: (payload) => api.post("/api/admin/tasks", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminTasks"] });
      setIsModalOpen(false);
      setNewTask({
        title: "",
        assignedTo: "Md. Imran Hossain",
        department: "Sales & Marketing",
        dueDate: "",
        priority: "Medium",
      });
      toast.success("Task assigned successfully");
    },
    onError: (err) => toast.error(err?.response?.data?.message || "Failed to assign task"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => api.put(`/api/admin/tasks/${id}`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminTasks"] });
      toast.success("Task status updated");
    },
    onError: (err) => toast.error(err?.response?.data?.message || "Failed to update task"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/api/admin/tasks/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminTasks"] });
      toast.success("Task deleted");
    },
    onError: (err) => toast.error(err?.response?.data?.message || "Failed to delete task"),
  });

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTask.title || !newTask.dueDate) return;
    createMutation.mutate(newTask);
  };

  const handleCycleStatus = (task) => {
    const nextMap = {
      "In Progress": { status: "Completed", progress: 100 },
      Completed: { status: "Overdue", progress: 40 },
      Overdue: { status: "In Progress", progress: 50 },
    };
    const next = nextMap[task.status] || { status: "Completed", progress: 100 };
    updateMutation.mutate({ id: task._id, payload: next });
  };

  const filteredTasks = taskList.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.assignedTo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || t.status.toLowerCase() === statusFilter.toLowerCase();
    const matchesDept = deptFilter === "all" || t.department === deptFilter;
    return matchesSearch && matchesStatus && matchesDept;
  });

  const totalCount = taskList.length;
  const completedCount = taskList.filter((t) => t.status === "Completed").length;
  const inProgressCount = taskList.filter((t) => t.status === "In Progress").length;
  const overdueCount = taskList.filter((t) => t.status === "Overdue").length;
  const resolutionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="w-full space-y-5 pb-8 font-sans text-slate-800">
      <div className="w-full bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <span className="p-2 bg-white/20 backdrop-blur-md rounded-xl inline-flex text-white">
                <CheckSquare className="w-6 h-6" />
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                Task & Daily Activity Management
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/20 text-white backdrop-blur-md border border-white/30 uppercase tracking-wider">
                ISO Clause 6 & 8 Execution
              </span>
            </div>
            <p className="text-blue-100 text-sm max-w-2xl leading-relaxed">
              Track day-to-day employee action items, operational checklists, overdue compliance tasks, and departmental work order progress across the enterprise.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-white text-blue-700 hover:bg-blue-50 rounded-xl text-xs font-bold transition shadow-sm active:scale-95"
            >
              <Plus className="w-4 h-4" />
              Assign New Task
            </button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-5">
          <StatCardsSkeleton count={4} />
          <TableSkeleton rows={6} cols={8} />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4">
            <StatCard title="Total Tasks" value={String(totalCount)} subtitle="All Departments" icon={CheckSquare} tone="blue" />
            <StatCard title="Completed" value={String(completedCount)} subtitle={`${resolutionRate}% Resolution Rate`} icon={CheckCircle2} tone="emerald" />
            <StatCard title="In Progress" value={String(inProgressCount)} subtitle="Active Shop Floor" icon={Clock} tone="amber" />
            <StatCard title="Overdue" value={String(overdueCount)} subtitle="Attention Required" icon={AlertCircle} tone="rose" />
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search tasks by title, assignee, or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-semibold text-slate-500">Status:</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Status</option>
                  <option value="completed">Completed</option>
                  <option value="in progress">In Progress</option>
                  <option value="overdue">Overdue</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-semibold text-slate-500">Dept:</span>
                <select
                  value={deptFilter}
                  onChange={(e) => setDeptFilter(e.target.value)}
                  className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Departments</option>
                  <option value="Sales & Marketing">Sales & Marketing</option>
                  <option value="Production">Production</option>
                  <option value="Quality Assurance">Quality Assurance</option>
                  <option value="Procurement">Procurement</option>
                  <option value="HR & Admin">HR & Admin</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="px-4 py-3">Task ID</th>
                    <th className="px-4 py-3">Task Description</th>
                    <th className="px-4 py-3">Assigned To</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Due Date</th>
                    <th className="px-4 py-3">Priority</th>
                    <th className="px-4 py-3">Progress</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredTasks.map((t) => (
                    <tr key={t._id || t.id} className="hover:bg-slate-50/70 transition">
                      <td className="px-4 py-3.5 font-bold text-blue-600 whitespace-nowrap">{t.id}</td>
                      <td className="px-4 py-3.5 font-semibold text-slate-900 max-w-sm">
                        {t.title}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <img
                            src={t.avatar}
                            alt={t.assignedTo}
                            className="w-6 h-6 rounded-full object-cover border border-slate-200"
                          />
                          <span className="font-medium text-slate-800 whitespace-nowrap">{t.assignedTo}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-700 whitespace-nowrap">{t.department}</td>
                      <td className="px-4 py-3.5 font-medium text-slate-900 whitespace-nowrap">{t.dueDate}</td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            t.priority === "High"
                              ? "bg-rose-50 text-rose-700 border border-rose-200"
                              : t.priority === "Medium"
                              ? "bg-amber-50 text-amber-700 border border-amber-200"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {t.priority}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 w-32">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                t.progress === 100
                                  ? "bg-emerald-500"
                                  : t.status === "Overdue"
                                  ? "bg-rose-500"
                                  : "bg-blue-600"
                              }`}
                              style={{ width: `${t.progress}%` }}
                            ></div>
                          </div>
                          <span className="text-[10px] font-bold text-slate-600">
                            {t.progress}%
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => handleCycleStatus(t)}
                          title="Click to cycle status"
                          className="cursor-pointer"
                        >
                          {t.status === "Completed" ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
                              <CheckCircle2 className="w-3 h-3" />
                              Completed
                            </span>
                          ) : t.status === "Overdue" ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 whitespace-nowrap">
                              <AlertCircle className="w-3 h-3" />
                              Overdue
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 whitespace-nowrap">
                              <Clock className="w-3 h-3" />
                              In Progress
                            </span>
                          )}
                        </button>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => deleteMutation.mutate(t._id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          title="Delete task"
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
        </>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="p-1.5 bg-blue-100 text-blue-700 rounded-lg">
                  <CheckSquare className="w-4 h-4" />
                </span>
                <h3 className="text-base font-bold text-slate-900">
                  Assign Operational Task
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddTask} className="space-y-3 mt-4 text-xs">
              <div>
                <label className="block text-slate-600 font-semibold mb-1">
                  Task Title & Scope *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Conduct QC Calibration check on Micrometer 01"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    Assignee *
                  </label>
                  <input
                    type="text"
                    required
                    value={newTask.assignedTo}
                    onChange={(e) => setNewTask({ ...newTask, assignedTo: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    Department *
                  </label>
                  <select
                    value={newTask.department}
                    onChange={(e) => setNewTask({ ...newTask, department: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Sales & Marketing">Sales & Marketing</option>
                    <option value="Production">Production</option>
                    <option value="Quality Assurance">Quality Assurance</option>
                    <option value="Procurement">Procurement</option>
                    <option value="HR & Admin">HR & Admin</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    Target Due Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={newTask.dueDate}
                    onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    Priority
                  </label>
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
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
                  disabled={createMutation.isPending}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold shadow-sm disabled:opacity-60"
                >
                  {createMutation.isPending ? "Assigning..." : "Assign Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
