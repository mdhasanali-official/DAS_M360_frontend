import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Cog,
  FileText,
  Truck,
  CheckCircle2,
  AlertTriangle,
  Factory,
  Download,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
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

const PRODUCTION_CHART_DATA = [
  { week: "Week 1", planned: 80, actual: 55 },
  { week: "Week 2", planned: 82, actual: 68 },
  { week: "Week 3", planned: 85, actual: 66 },
  { week: "Week 4", planned: 90, actual: 75 },
];

const EFFICIENCY_DONUT_DATA = [
  { name: "Efficient Output", value: 92, color: "#10b981" },
  { name: "Loss / Rework", value: 8, color: "#cbd5e1" },
];

const ORDER_STATUS_CYCLE = {
  Planned: "In Production",
  "In Production": "In Progress",
  "In Progress": "Completed",
  Completed: "Delayed",
  Delayed: "Planned",
};

export default function Operations() {
  const queryClient = useQueryClient();
  const [isAddOrderOpen, setIsAddOrderOpen] = useState(false);
  const [newOrder, setNewOrder] = useState({
    orderCode: "",
    customer: "",
    product: "",
    status: "Planned",
  });

  const { data, isLoading } = useQuery({
    queryKey: ["operationsData"],
    queryFn: async () => {
      const res = await api.get("/api/admin/operations");
      return res.data;
    },
    staleTime: 0,
    refetchOnMount: "always",
  });

  const ordersList = data?.orders || [];
  const suppliersList = data?.suppliers || [];

  const createOrderMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await api.post("/api/admin/operations/orders", payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["operationsData"] });
      setIsAddOrderOpen(false);
      setNewOrder({ orderCode: "", customer: "", product: "", status: "Planned" });
      toast.success("Order added successfully!");
    },
    onError: () => toast.error("Failed to create order"),
  });

  const updateOrderMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      const res = await api.put(`/api/admin/operations/orders/${id}`, {
        status,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["operationsData"] });
      toast.success("Order status updated");
    },
  });

  const deleteOrderMutation = useMutation({
    mutationFn: async (id) => {
      await api.delete(`/api/admin/operations/orders/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["operationsData"] });
      toast.success("Order deleted");
    },
  });

  const completedCount = ordersList.filter(
    (o) => o.status === "Completed"
  ).length;
  const inProdCount = ordersList.filter(
    (o) => o.status === "In Production" || o.status === "In Progress"
  ).length;
  const delayedCount = ordersList.filter((o) => o.status === "Delayed").length;

  const handleAddOrder = (e) => {
    e.preventDefault();
    if (!newOrder.customer || !newOrder.product) {
      toast.error("Please fill in customer and product");
      return;
    }
    createOrderMutation.mutate(newOrder);
  };

  return (
    <div className="w-full space-y-5 pb-8 font-sans text-slate-800">
      <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-sky-600 rounded-2xl p-6 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="p-2 rounded-xl bg-white/20 backdrop-blur-md">
              <Cog className="w-6 h-6 text-white" />
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Operations Module
            </h1>
            <span className="px-3 py-1 rounded-full bg-white/20 text-xs font-bold tracking-wide uppercase">
              ISO 9001:2015 Clause 8
            </span>
          </div>
          <p className="text-sm sm:text-base text-blue-100 font-normal leading-relaxed max-w-2xl">
            Plan • Control • Deliver • Monitor • Ensure Conformity • Product &amp; Service Provision
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setIsAddOrderOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-blue-700 hover:bg-blue-50 font-semibold text-sm shadow-md transition"
          >
            <Plus className="w-4 h-4" />
            <span>Create Order</span>
          </button>

          <button
            type="button"
            onClick={() =>
              toast.success("Generating Clause 8 Operations Audit Report (PDF)...")
            }
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-800/80 hover:bg-blue-900 text-white font-semibold text-sm border border-white/20 shadow transition"
          >
            <Download className="w-4 h-4" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-5">
          <StatCardsSkeleton count={6} />
          <TableSkeleton rows={5} cols={5} />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-4">
            <StatCard
              title="Total Orders"
              value={ordersList.length}
              subtitle="Live Orders"
              icon={FileText}
              tone="blue"
            />
            <StatCard
              title="On-Time Delivery"
              value="92%"
              subtitle="Target ≥ 90%"
              icon={Truck}
              tone="emerald"
            />
            <StatCard
              title="Suppliers Tracked"
              value={suppliersList.length}
              subtitle="Clause 8.4"
              icon={Cog}
              tone="purple"
            />
            <StatCard
              title="In Production"
              value={inProdCount}
              subtitle="In Progress"
              icon={Factory}
              tone="orange"
            />
            <StatCard
              title="Completed"
              value={completedCount}
              subtitle="Delivered"
              icon={CheckCircle2}
              tone="teal"
            />
            <StatCard
              title="Delayed / NCR"
              value={delayedCount}
              subtitle="Needs Attention"
              icon={AlertTriangle}
              tone="rose"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Production &amp; Service Orders (Clause 8.5)
                  </h3>
                  <p className="text-xs text-slate-400">
                    Click status pill to update order stage
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddOrderOpen(true)}
                  className="text-xs font-bold text-blue-600 hover:underline"
                >
                  + Add Order
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                    <tr>
                      <th className="px-4 py-3">Order ID</th>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Product / Service</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {ordersList.map((o) => (
                      <tr key={o._id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-bold text-blue-600">
                          {o.orderCode}
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-900">
                          {o.customer}
                        </td>
                        <td className="px-4 py-3 text-slate-700">{o.product}</td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() =>
                              updateOrderMutation.mutate({
                                id: o._id,
                                status:
                                  ORDER_STATUS_CYCLE[o.status] || "Completed",
                              })
                            }
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                              o.status === "Completed"
                                ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                                : o.status === "Delayed"
                                ? "bg-rose-100 text-rose-800 border-rose-200"
                                : "bg-amber-100 text-amber-800 border-amber-200"
                            }`}
                          >
                            {o.status}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => deleteOrderMutation.mutate(o._id)}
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
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide mb-3">
                  Weekly Production Plan vs Actual
                </h3>
                <div className="w-full h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={PRODUCTION_CHART_DATA}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#f1f5f9"
                      />
                      <XAxis dataKey="week" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Bar
                        dataKey="planned"
                        fill="#3b82f6"
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar
                        dataKey="actual"
                        fill="#10b981"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide mb-3">
                  Supplier Performance (Clause 8.4)
                </h3>
                <div className="space-y-2 text-xs">
                  {suppliersList.map((s) => (
                    <div
                      key={s._id}
                      className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100"
                    >
                      <span className="font-semibold text-slate-800">
                        {s.name}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold">
                        {s.overall}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Overall Operational Efficiency
              </h3>
              <p className="text-xs text-slate-500">
                92% first-pass yield across active production batches
              </p>
            </div>
            <div className="w-24 h-24">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={EFFICIENCY_DONUT_DATA}
                    cx="50%"
                    cy="50%"
                    innerRadius={28}
                    outerRadius={40}
                    dataKey="value"
                  >
                    {EFFICIENCY_DONUT_DATA.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}

      {isAddOrderOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setIsAddOrderOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                Create Production Order
              </h3>
              <button
                type="button"
                onClick={() => setIsAddOrderOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddOrder} className="space-y-3 mt-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Customer Name *
                </label>
                <input
                  type="text"
                  required
                  value={newOrder.customer}
                  onChange={(e) =>
                    setNewOrder({ ...newOrder, customer: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Product / Service *
                </label>
                <input
                  type="text"
                  required
                  value={newOrder.product}
                  onChange={(e) =>
                    setNewOrder({ ...newOrder, product: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Status
                </label>
                <select
                  value={newOrder.status}
                  onChange={(e) =>
                    setNewOrder({ ...newOrder, status: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                >
                  <option value="Planned">Planned</option>
                  <option value="In Production">In Production</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="Delayed">Delayed</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddOrderOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createOrderMutation.isPending}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold"
                >
                  Save Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
