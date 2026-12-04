import { useState } from "react";
import {
  Activity,
  Plus,
  Download,
  Search,
  RotateCcw,
  Eye,
  Edit3,
  MoreHorizontal,
  ChevronRight,
  HelpCircle,
  Link2,
  X,
} from "lucide-react";
import { toast } from "react-hot-toast";

const INITIAL_RESOURCE_TABS_DATA = {
  register: [
    {
      id: "TRN-018",
      title: "Internal auditor training",
      subtext: "Management system record",
      owner: "18 Nov 2026",
      status: "Scheduled",
      clause: "Clause 7.2",
      notes: "Annual ISO 9001:2015 / 19011 internal auditor refresher course.",
    },
    {
      id: "CMP-007",
      title: "Process owner competency",
      subtext: "Management system record",
      owner: "Quality team",
      status: "Gap identified",
      clause: "Clause 7.2",
      notes: "Skill matrix review flagged training need for Line 2 lead operators.",
    },
    {
      id: "RES-021",
      title: "Calibration equipment",
      subtext: "Management system record",
      owner: "Metrology lab",
      status: "Due for review",
      clause: "Clause 7.1.5",
      notes: "Vernier caliper and torque gauges scheduled for NABL/ISO calibration.",
    },
    {
      id: "COM-012",
      title: "Monthly quality bulletin",
      subtext: "Management system record",
      owner: "All employees",
      status: "Published",
      clause: "Clause 7.4",
      notes: "KPI trends, customer feedback summary & quality policy reminder.",
    },
  ],
  competency: [
    {
      id: "CMP-001",
      title: "CNC Lead Operator Qualification",
      subtext: "Competency assessment",
      owner: "Production Dept",
      status: "Verified",
      clause: "Clause 7.2",
      notes: "Level 4 machining & SPC control assessment passed.",
    },
    {
      id: "CMP-004",
      title: "QA Lab Calibration Technician",
      subtext: "Competency assessment",
      owner: "Quality Control",
      status: "Verified",
      clause: "Clause 7.2",
      notes: "Certified for metrology uncertainty and instrument verification.",
    },
    {
      id: "CMP-007",
      title: "Process owner competency",
      subtext: "Competency assessment",
      owner: "Quality team",
      status: "Gap identified",
      clause: "Clause 7.2",
      notes: "Root cause analysis (8D / Fishbone) refresher assigned.",
    },
  ],
  training: [
    {
      id: "TRN-018",
      title: "Internal auditor training",
      subtext: "Annual training plan",
      owner: "18 Nov 2026",
      status: "Scheduled",
      clause: "Clause 7.2",
      notes: "12 cross-functional staff nominated across 4 departments.",
    },
    {
      id: "TRN-019",
      title: "IMS Awareness & Clause 7.3 Workshop",
      subtext: "Annual training plan",
      owner: "HR & QMS Lead",
      status: "Published",
      clause: "Clause 7.3",
      notes: "Completed by 38 of 42 employees across all 3 sites.",
    },
    {
      id: "TRN-020",
      title: "Lean Kaizen & Scrap Reduction",
      subtext: "Annual training plan",
      owner: "Plant Head",
      status: "Due for review",
      clause: "Clause 7.2",
      notes: "Effectiveness check scheduled 30 days post-training.",
    },
  ],
  awareness: [
    {
      id: "AWR-003",
      title: "Quality Policy & Objectives Briefing",
      subtext: "Awareness campaign",
      owner: "All sites",
      status: "Published",
      clause: "Clause 7.3",
      notes: "Displayed on shop-floor boards & employee onboarding portal.",
    },
    {
      id: "AWR-005",
      title: "Nonconformity Consequences Induction",
      subtext: "Awareness campaign",
      owner: "Line Supervisors",
      status: "Scheduled",
      clause: "Clause 7.3",
      notes: "Monthly toolbox talk covering customer defect impact.",
    },
  ],
  communication: [
    {
      id: "COM-012",
      title: "Monthly quality bulletin",
      subtext: "Internal & external matrix",
      owner: "All employees",
      status: "Published",
      clause: "Clause 7.4",
      notes: "Published monthly via intranet, notice boards & email.",
    },
    {
      id: "COM-014",
      title: "Customer Audit & Complaint Escalation",
      subtext: "Internal & external matrix",
      owner: "Sales & QA Lead",
      status: "Verified",
      clause: "Clause 7.4",
      notes: "24-hour acknowledgment SLA & escalation channel.",
    },
  ],
};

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

export default function Resources() {
  const [activeTab, setActiveTab] = useState("register");
  const [recordsByTab, setRecordsByTab] = useState(INITIAL_RESOURCE_TABS_DATA);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newRecord, setNewRecord] = useState({
    id: "",
    title: "",
    owner: "",
    status: "Scheduled",
    clause: "Clause 7.2",
    notes: "",
  });

  const currentList = recordsByTab[activeTab] || [];
  const filteredRecords = currentList.filter((rec) => {
    const matchesSearch =
      rec.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rec.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rec.owner.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "All" || rec.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleReset = () => {
    setSearchQuery("");
    setStatusFilter("All");
  };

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
      newRecord.id.trim() ||
      `${prefix}-${String(currentList.length + 22).padStart(3, "0")}`;

    const entry = {
      id: generatedId,
      title: newRecord.title.trim(),
      subtext: "Management system record",
      owner: newRecord.owner.trim() || "Quality team",
      status: newRecord.status,
      clause: newRecord.clause,
      notes: newRecord.notes.trim() || "Added to Resources & Competency workspace.",
    };

    setRecordsByTab((prev) => ({
      ...prev,
      [activeTab]: [entry, ...prev[activeTab]],
    }));
    setNewRecord({
      id: "",
      title: "",
      owner: "",
      status: "Scheduled",
      clause: "Clause 7.2",
      notes: "",
    });
    setIsAddModalOpen(false);
    toast.success(`Record ${generatedId} added`);
  };

  return (
    <div className="w-full space-y-5 pb-8 font-sans text-slate-800">
      {/* Top Page Header (Prime / Prince layout) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
            07 / DO · CLAUSES 7.1–7.4
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
            Resources & Competency
          </h1>
          <p className="text-xs sm:text-[13px] text-slate-500 mt-1">
            Manage resources, infrastructure, competence, awareness and communication.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start md:self-auto">
          <button
            type="button"
            onClick={() => toast.success("Exported Resources & Competency register")}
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

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Employees</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">42</h3>
            <p className="text-[11px] text-slate-400 mt-1">Across all sites</p>
          </div>
          <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <Activity className="w-4 h-4" />
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Competency gaps</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">07</h3>
            <p className="text-[11px] text-slate-400 mt-1">Require development</p>
          </div>
          <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Activity className="w-4 h-4" />
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Training completion</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">86%</h3>
            <p className="text-[11px] text-slate-400 mt-1">Current training plan</p>
          </div>
          <span className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <Activity className="w-4 h-4" />
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Resources to review</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">05</h3>
            <p className="text-[11px] text-slate-400 mt-1">Equipment / infrastructure</p>
          </div>
          <span className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
            <Activity className="w-4 h-4" />
          </span>
        </div>
      </div>

      {/* Main Workspace Card */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Resources & Competency workspace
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

        {/* Sub-Tabs */}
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

        {/* Toolbar */}
        <div className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-semibold text-slate-800">
              {WORKSPACE_TABS.find((t) => t.key === activeTab)?.label}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[11px] font-medium">
              {filteredRecords.length} records
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search records..."
                className="pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 w-44 sm:w-52"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none"
            >
              <option value="All">All</option>
              <option value="Scheduled">Scheduled</option>
              <option value="Gap identified">Gap identified</option>
              <option value="Due for review">Due for review</option>
              <option value="Published">Published</option>
              <option value="Verified">Verified</option>
            </select>

            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1 px-2.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-xs text-slate-600 transition"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-medium text-slate-400 bg-slate-50/40">
                <th className="py-3 px-5">Record ID</th>
                <th className="py-3 px-4">Resource / activity</th>
                <th className="py-3 px-4">Owner / due date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredRecords.map((rec) => {
                const badge = STATUS_BADGE_STYLES[rec.status] || {
                  pill: "bg-slate-100 text-slate-700 border-slate-200",
                  dot: "bg-slate-500",
                };
                return (
                  <tr key={rec.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-5 font-semibold text-blue-600 whitespace-nowrap">
                      {rec.id}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800">{rec.title}</div>
                      <div className="text-[11px] text-slate-400">{rec.subtext}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{rec.owner}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${badge.pill}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                        {rec.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="inline-flex items-center gap-2 text-slate-400">
                        <button
                          type="button"
                          onClick={() => setSelectedRecord(rec)}
                          className="p-1 hover:text-blue-600 transition"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedRecord(rec)}
                          className="p-1 hover:text-slate-700 transition"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedRecord(rec)}
                          className="p-1 hover:text-slate-700 transition"
                        >
                          <MoreHorizontal className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredRecords.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-xs text-slate-400">
                    No matching records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
          <span>
            Showing 1–{filteredRecords.length} of {currentList.length} records
          </span>
          <span>Workspace synced</span>
        </div>
      </div>

      {/* Bottom 2 Cards: Module guidance & Traceability links */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-4 sm:p-5">
          <div className="flex items-start justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Module guidance</h3>
              <p className="text-[11px] text-slate-400">What this module manages</p>
            </div>
            <HelpCircle className="w-4 h-4 text-slate-400" />
          </div>

          <div className="space-y-2">
            {[
              { num: "01", title: "Resource register", tab: "register" },
              { num: "02", title: "Competency matrix", tab: "competency" },
              { num: "03", title: "Training plan", tab: "training" },
              { num: "04", title: "Awareness", tab: "awareness" },
            ].map((item) => (
              <button
                key={item.num}
                type="button"
                onClick={() => setActiveTab(item.tab)}
                className="w-full p-2.5 rounded-lg border border-slate-100 hover:border-slate-200 hover:bg-slate-50/70 flex items-center justify-between text-left transition"
              >
                <div className="flex items-center gap-3">
                  <span className="px-2 py-1 rounded bg-slate-100 text-slate-500 text-[11px] font-semibold tabular-nums">
                    {item.num}
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-slate-800">{item.title}</div>
                    <div className="text-[11px] text-slate-400">
                      Linked to Clauses 7.1–7.4 · Evidence and ownership tracked
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-300" />
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Traceability links</h3>
                <p className="text-[11px] text-slate-400">Connected management-system records</p>
              </div>
              <Link2 className="w-4 h-4 text-slate-400" />
            </div>

            <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 grid grid-cols-3 gap-3 items-center">
              <div>
                <span className="w-2 h-2 rounded-full bg-blue-600 inline-block mb-1.5" />
                <div className="text-xs font-semibold text-slate-800">Requirement / clause</div>
                <div className="text-[11px] text-slate-400">Clauses 7.1–7.4</div>
              </div>
              <div>
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block mb-1.5" />
                <div className="text-xs font-semibold text-slate-800">Process & owner</div>
                <div className="text-[11px] text-slate-400">Assigned responsibility</div>
              </div>
              <div>
                <span className="w-2 h-2 rounded-full bg-purple-500 inline-block mb-1.5" />
                <div className="text-xs font-semibold text-slate-800">Evidence / action</div>
                <div className="text-[11px] text-slate-400">Record and audit history</div>
              </div>
            </div>
          </div>

          <div className="mt-4 p-3 rounded-lg bg-slate-50 border border-slate-100 text-[11px] text-slate-500 flex items-center gap-2">
            <span className="w-4 h-4 rounded-full border border-emerald-500 text-emerald-600 flex items-center justify-center text-[10px]">
              ✓
            </span>
            <span>Cross-module traceability linked across Resources, Training & Clause 7.5 Records.</span>
          </div>
        </div>
      </div>

      {/* View Record Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-bold text-blue-600">{selectedRecord.id}</span>
                <h3 className="text-base font-bold text-slate-900">{selectedRecord.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Owner / Due Date</span>
                <span className="font-semibold text-slate-900">{selectedRecord.owner}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">ISO Clause</span>
                <span className="font-semibold text-slate-900">{selectedRecord.clause}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Status</span>
                <span className="font-semibold text-blue-700">{selectedRecord.status}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 text-slate-600">
                {selectedRecord.notes}
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Record Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <form
            onSubmit={handleAddRecord}
            className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Add Record ({WORKSPACE_TABS.find((t) => t.key === activeTab)?.label})
              </h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Record ID</label>
                <input
                  type="text"
                  value={newRecord.id}
                  onChange={(e) => setNewRecord({ ...newRecord, id: e.target.value })}
                  placeholder="Auto-generated if empty"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Resource / Activity *</label>
                <input
                  type="text"
                  required
                  value={newRecord.title}
                  onChange={(e) => setNewRecord({ ...newRecord, title: e.target.value })}
                  placeholder="e.g. Equipment Calibration / Safety Training"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Owner / Due Date</label>
                  <input
                    type="text"
                    value={newRecord.owner}
                    onChange={(e) => setNewRecord({ ...newRecord, owner: e.target.value })}
                    placeholder="e.g. Quality team"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={newRecord.status}
                    onChange={(e) => setNewRecord({ ...newRecord, status: e.target.value })}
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
                <label className="block font-semibold text-slate-700 mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={newRecord.notes}
                  onChange={(e) => setNewRecord({ ...newRecord, notes: e.target.value })}
                  placeholder="Evidence or competency details..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="px-3.5 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#2563eb] text-white rounded-lg text-xs font-semibold hover:bg-blue-700"
              >
                Save Record
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
