import { useState } from "react";
import {
  Activity,
  GitFork,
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
  User,
  X,
  Check,
  Building2,
  FileText,
  Layers,
  ArrowRight,
  BookOpen,
} from "lucide-react";
import { toast } from "react-hot-toast";

const INITIAL_SETUP_RECORDS = {
  profile: [
    {
      id: "ORG-001",
      unit: "Northstar Services Ltd.",
      subtext: "Management system record",
      location: "Head Office",
      status: "Active",
      owner: "Managing Director",
      notes: "Primary corporate headquarters and central QMS/IMS governance.",
    },
    {
      id: "SITE-002",
      unit: "Chattogram Operations",
      subtext: "Management system record",
      location: "Chattogram",
      status: "Active",
      owner: "Plant Director",
      notes: "Coastal manufacturing & export assembly hub.",
    },
    {
      id: "SITE-003",
      unit: "Bogura Service Centre",
      subtext: "Management system record",
      location: "Bogura",
      status: "Active",
      owner: "Regional Manager",
      notes: "Northern distribution, service & after-sales calibration center.",
    },
    {
      id: "DEPT-008",
      unit: "Quality Assurance",
      subtext: "Management system record",
      location: "All sites",
      status: "Active",
      owner: "Quality Director",
      notes: "Cross-site internal audit, compliance & laboratory oversight.",
    },
  ],
  sites: [
    {
      id: "SITE-001",
      unit: "Head Office & Corporate Center",
      subtext: "Site No: 01 · Primary",
      location: "Dhaka EPZ",
      status: "Active",
      owner: "Managing Director",
      notes: "Executive governance, sales, procurement & document control.",
    },
    {
      id: "SITE-002",
      unit: "Chattogram Operations",
      subtext: "Site No: 02 · Manufacturing",
      location: "Chattogram",
      status: "Active",
      owner: "Kamal Uddin",
      notes: "CNC fabrication, assembly lines 1–4 & export packaging.",
    },
    {
      id: "SITE-003",
      unit: "Bogura Service Centre",
      subtext: "Site No: 03 · Regional Hub",
      location: "Bogura",
      status: "Active",
      owner: "Nusrat Jahan",
      notes: "Regional warehouse, field maintenance & calibration support.",
    },
  ],
  departments: [
    {
      id: "DEPT-001",
      unit: "Top Management & Strategy",
      subtext: "Executive Department",
      location: "Head Office",
      status: "Active",
      owner: "Managing Director",
      notes: "Policy, objectives & management review (Clause 5 & 9.3).",
    },
    {
      id: "DEPT-002",
      unit: "Production & Engineering",
      subtext: "Core Operations",
      location: "Chattogram",
      status: "Active",
      owner: "Kamal Uddin",
      notes: "Machining, assembly & preventive maintenance.",
    },
    {
      id: "DEPT-003",
      unit: "Quality Assurance & Lab",
      subtext: "Compliance Department",
      location: "All sites",
      status: "Active",
      owner: "Quality Director",
      notes: "Inspection, calibration, CAPA & internal audits.",
    },
    {
      id: "DEPT-004",
      unit: "Supply Chain & Procurement",
      subtext: "Support Department",
      location: "Head Office",
      status: "Active",
      owner: "Sadia Rahman",
      notes: "Vendor qualification, raw material sourcing & logistics.",
    },
  ],
  users: [
    {
      id: "USR-001",
      unit: "Demo Administrator",
      subtext: "Organization Admin",
      location: "All sites",
      status: "Active",
      owner: "System Access",
      notes: "Full administrative access across all sites and standards.",
    },
    {
      id: "USR-002",
      unit: "Kamal Uddin",
      subtext: "Plant Head · Production",
      location: "Chattogram",
      status: "Active",
      owner: "Site 02 Lead",
      notes: "Process owner for COP-04 Manufacturing & Assembly.",
    },
    {
      id: "USR-003",
      unit: "Sadia Rahman",
      subtext: "Procurement Lead",
      location: "Head Office",
      status: "Active",
      owner: "Site 01 Lead",
      notes: "Process owner for COP-03 External Provider Control.",
    },
  ],
  standards: [
    {
      id: "STD-001",
      unit: "ISO 9001:2015 Quality Management",
      subtext: "Active IMS Standard",
      location: "All 3 sites",
      status: "Active",
      owner: "Quality Director",
      notes: "Core QMS certification scope.",
    },
    {
      id: "STD-002",
      unit: "ISO 14001:2015 Environmental",
      subtext: "Active IMS Standard",
      location: "Head Office & Chattogram",
      status: "Active",
      owner: "HSE Manager",
      notes: "Environmental aspect & waste control.",
    },
    {
      id: "STD-003",
      unit: "ISO 45001:2018 OH&S",
      subtext: "Active IMS Standard",
      location: "All 3 sites",
      status: "Active",
      owner: "Safety Officer",
      notes: "Occupational health and safety compliance.",
    },
  ],
};

const INITIAL_PROCESSES = [
  {
    id: "PRC-01",
    code: "COP-01",
    name: "Customer Order Processing & Contract Review",
    category: "Core",
    owner: "Md. Imran Hossain (Sales Lead)",
    inputs: "Customer RFQ, Purchase Order, Specifications",
    outputs: "Accepted Order, Work Order, Delivery Schedule",
    resources: "ERP Sales Module, CRM, Email Server",
    kpi: "Order Confirmation within 24h (Current: 98%)",
    cycleTime: "1.2 Days",
    riskLevel: "Low",
    status: "Optimal",
    clause: "Clause 8.2",
  },
  {
    id: "PRC-02",
    code: "COP-02",
    name: "Product Design & Development",
    category: "Core",
    owner: "Tanvir Ahmed (R&D Lead)",
    inputs: "Customer Specs, Regulatory Standards, Market Needs",
    outputs: "Approved Drawings, BOM, Prototype Testing Sign-off",
    resources: "CAD/CAM Workstations, Prototype Lab",
    kpi: "First Time Right Prototype (Current: 91%)",
    cycleTime: "14 Days",
    riskLevel: "Medium",
    status: "Optimal",
    clause: "Clause 8.3",
  },
  {
    id: "PRC-03",
    code: "COP-03",
    name: "Procurement & External Provider Control",
    category: "Core",
    owner: "Sadia Rahman (Procurement Lead)",
    inputs: "Material Requisition, Approved Vendor List (AVL)",
    outputs: "Purchase Order, Incoming Raw Materials, GRN",
    resources: "ERP Inventory, Supplier Portal",
    kpi: "On-Time Supplier Delivery (Current: 94%)",
    cycleTime: "4.5 Days",
    riskLevel: "Medium",
    status: "Warning",
    clause: "Clause 8.4",
  },
  {
    id: "PRC-04",
    code: "COP-04",
    name: "Manufacturing, Assembly & Packaging",
    category: "Core",
    owner: "Kamal Uddin (Plant Head)",
    inputs: "Raw Materials, Work Orders, CNC Programs, SOPs",
    outputs: "Finished Goods, Production Log, Shift Reports",
    resources: "Lines 1-4, CNC Machining Centers, Skilled Operators",
    kpi: "Overall Equipment Efficiency (OEE: 86.4%)",
    cycleTime: "3.2 Hours / Batch",
    riskLevel: "High",
    status: "Optimal",
    clause: "Clause 8.5",
  },
  {
    id: "PRC-05",
    code: "MGT-01",
    name: "Strategic Planning & Risk Assessment",
    category: "Management",
    owner: "Managing Director",
    inputs: "SWOT/PESTEL, Market Intelligence, Audit Results",
    outputs: "Quality Objectives, Annual Budget, Risk Register",
    resources: "Executive Committee, ERP Dashboards",
    kpi: "Strategic Milestones Met (Current: 88%)",
    cycleTime: "Annual / Qtrly",
    riskLevel: "Medium",
    status: "Optimal",
    clause: "Clause 5 & 6",
  },
  {
    id: "PRC-06",
    code: "MGT-02",
    name: "Management Review & Continual Improvement",
    category: "Management",
    owner: "Quality Director",
    inputs: "KPI Metrics, Customer Feedback, Audit Findings, CAPA",
    outputs: "MRM Minutes, Resource Allocation, Action Items",
    resources: "Meeting Records, DAS M360 ERP",
    kpi: "Action Item Closure Rate (Current: 94%)",
    cycleTime: "Bi-Annual",
    riskLevel: "Low",
    status: "Optimal",
    clause: "Clause 9.3 & 10",
  },
  {
    id: "PRC-07",
    code: "SUP-01",
    name: "Human Resource & Competency Development",
    category: "Support",
    owner: "Farhana Islam (HR Manager)",
    inputs: "Departmental TNA, Recruitment Needs, Appraisals",
    outputs: "Qualified Staff, Training Records, Competence Matrix",
    resources: "HRIS, Training Room, External Faculty",
    kpi: "Training Plan Execution (Current: 82%)",
    cycleTime: "Monthly Cycle",
    riskLevel: "Low",
    status: "Optimal",
    clause: "Clause 7.1.2 & 7.2",
  },
  {
    id: "PRC-08",
    code: "SUP-02",
    name: "Preventive Maintenance & Calibration",
    category: "Support",
    owner: "Rafiqul Islam (Chief Engineer)",
    inputs: "Equipment Calibration Schedule, Machine Run Hours",
    outputs: "Calibration Certificates, Maintenance Logs",
    resources: "Tool Room, Standard Reference Gauges",
    kpi: "Zero Unplanned Downtime (Current: 99.1%)",
    cycleTime: "Weekly / Monthly",
    riskLevel: "Medium",
    status: "Optimal",
    clause: "Clause 7.1.3 & 7.1.5",
  },
];

const SETUP_TABS = [
  { key: "profile", label: "Organization profile" },
  { key: "sites", label: "Sites & branches" },
  { key: "departments", label: "Departments" },
  { key: "users", label: "Users & roles" },
  { key: "standards", label: "Standards & IMS" },
];

export default function Process() {
  const [activeModuleTab, setActiveModuleTab] = useState("setup");

  // A. Organization Setup states
  const [setupTab, setSetupTab] = useState("profile");
  const [setupRecords, setSetupRecords] = useState(INITIAL_SETUP_RECORDS);
  const [setupSearch, setSetupSearch] = useState("");
  const [setupStatusFilter, setSetupStatusFilter] = useState("All");
  const [selectedSetupRecord, setSelectedSetupRecord] = useState(null);
  const [isAddRecordOpen, setIsAddRecordOpen] = useState(false);
  const [newRecord, setNewRecord] = useState({
    id: "",
    unit: "",
    location: "",
    owner: "",
    status: "Active",
    notes: "",
  });

  // B. Organization Scope Statement (Clause 4.3) states
  const [scopeStatement, setScopeStatement] = useState(
    "Design, manufacture, precision machining, assembly, testing, and dispatch of industrial components and integrated client services across Head Office (Site 01 - Dhaka), Chattogram Operations (Site 02), and Bogura Service Centre (Site 03), including all applicable statutory, regulatory, environmental, and occupational health & safety requirements."
  );
  const [scopeExclusions, setScopeExclusions] = useState(
    "No exclusions claimed; all requirements of ISO 9001:2015, ISO 14001:2015, and ISO 45001:2018 are applicable across listed sites."
  );
  const [revChecked, setRevChecked] = useState(true);
  const [revDate, setRevDate] = useState("2026-12-04");
  const [scopeVersion, setScopeVersion] = useState("v2.1");
  const [isEditingScope, setIsEditingScope] = useState(false);

  // C. Process Management (COP & Process Landscape) states
  const [processes, setProcesses] = useState(INITIAL_PROCESSES);
  const [processViewTab, setProcessViewTab] = useState("interaction"); // 'interaction' | 'cards' | 'manual'
  const [activeCategory, setActiveCategory] = useState("all");
  const [processSearch, setProcessSearch] = useState("");
  const [selectedProcess, setSelectedProcess] = useState(null);
  const [isAddProcessOpen, setIsAddProcessOpen] = useState(false);
  const [newProcess, setNewProcess] = useState({
    code: "",
    name: "",
    category: "Core",
    owner: "",
    inputs: "",
    outputs: "",
    resources: "",
    kpi: "",
    cycleTime: "",
    riskLevel: "Low",
    clause: "Clause 4.4",
  });

  const activeRecords = setupRecords[setupTab] || [];
  const filteredSetupRecords = activeRecords.filter((rec) => {
    const matchesSearch =
      rec.id.toLowerCase().includes(setupSearch.toLowerCase()) ||
      rec.unit.toLowerCase().includes(setupSearch.toLowerCase()) ||
      rec.location.toLowerCase().includes(setupSearch.toLowerCase());
    const matchesStatus =
      setupStatusFilter === "All" || rec.status === setupStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredProcesses = processes.filter((p) => {
    const matchesCategory =
      activeCategory === "all" ||
      p.category.toLowerCase() === activeCategory.toLowerCase();
    const matchesSearch =
      p.name.toLowerCase().includes(processSearch.toLowerCase()) ||
      p.code.toLowerCase().includes(processSearch.toLowerCase()) ||
      p.owner.toLowerCase().includes(processSearch.toLowerCase()) ||
      p.kpi.toLowerCase().includes(processSearch.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleAddSetupRecord = (e) => {
    e.preventDefault();
    if (!newRecord.unit.trim()) return;
    const generatedId =
      newRecord.id.trim() ||
      `${setupTab.slice(0, 3).toUpperCase()}-${String(activeRecords.length + 1).padStart(3, "0")}`;
    const entry = {
      id: generatedId,
      unit: newRecord.unit.trim(),
      subtext: "Management system record",
      location: newRecord.location.trim() || "Head Office",
      status: newRecord.status,
      owner: newRecord.owner.trim() || "Assigned Lead",
      notes: newRecord.notes.trim() || "Added to Organization Setup workspace.",
    };
    setSetupRecords((prev) => ({
      ...prev,
      [setupTab]: [entry, ...prev[setupTab]],
    }));
    setNewRecord({
      id: "",
      unit: "",
      location: "",
      owner: "",
      status: "Active",
      notes: "",
    });
    setIsAddRecordOpen(false);
    toast.success(`Record ${generatedId} added`);
  };

  const handleSaveScope = () => {
    const numMatch = scopeVersion.match(/v(\d+)\.(\d+)/i);
    if (numMatch && revChecked) {
      const major = numMatch[1];
      const minor = Number(numMatch[2]) + 1;
      setScopeVersion(`v${major}.${minor}`);
    }
    setIsEditingScope(false);
    toast.success("Organization Scope Statement updated");
  };

  const handleAddProcess = (e) => {
    e.preventDefault();
    if (!newProcess.name.trim()) return;
    const entry = {
      id: `PRC-${String(processes.length + 1).padStart(2, "0")}`,
      code: newProcess.code.trim() || `COP-${String(processes.length + 1).padStart(2, "0")}`,
      name: newProcess.name.trim(),
      category: newProcess.category,
      owner: newProcess.owner.trim() || "Process Owner",
      inputs: newProcess.inputs.trim() || "Customer / Operational Triggers",
      outputs: newProcess.outputs.trim() || "Verified Deliverables & Logs",
      resources: newProcess.resources.trim() || "ERP & Standard Tools",
      kpi: newProcess.kpi.trim() || "Target Compliance >= 95%",
      cycleTime: newProcess.cycleTime.trim() || "2 Days",
      riskLevel: newProcess.riskLevel,
      status: "Optimal",
      clause: newProcess.clause.trim() || "Clause 4.4",
    };
    setProcesses((prev) => [entry, ...prev]);
    setNewProcess({
      code: "",
      name: "",
      category: "Core",
      owner: "",
      inputs: "",
      outputs: "",
      resources: "",
      kpi: "",
      cycleTime: "",
      riskLevel: "Low",
      clause: "Clause 4.4",
    });
    setIsAddProcessOpen(false);
    toast.success(`${entry.code} process added`);
  };

  return (
    <div className="w-full space-y-5 pb-8 font-sans text-slate-800">
      {/* Top Page Header (Prime Style) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
            02 / FOUNDATION
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
            Organization & Process Management
          </h1>
          <p className="text-xs sm:text-[13px] text-slate-500 mt-1">
            Configure the organization, scope statement (Clause 4.3), departments, standards and core COP processes.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start md:self-auto">
          <button
            type="button"
            onClick={() => toast.success("Exported Organization & Process register")}
            className="flex items-center gap-2 px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold transition shadow-2xs"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (activeModuleTab === "process") {
                setIsAddProcessOpen(true);
              } else if (activeModuleTab === "scope") {
                setIsEditingScope(true);
              } else {
                setIsAddRecordOpen(true);
              }
            }}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#2563eb] hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>
              {activeModuleTab === "process"
                ? "Add new process"
                : activeModuleTab === "scope"
                ? "Edit scope"
                : "Add new record"}
            </span>
          </button>
        </div>
      </div>

      {/* Top Section Switcher (A: Organization Setup | B: Scope Statement 4.3 | C: Process Management COP) */}
      <div className="bg-white p-1.5 rounded-xl border border-slate-200/90 shadow-2xs inline-flex flex-wrap gap-1">
        <button
          type="button"
          onClick={() => setActiveModuleTab("setup")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
            activeModuleTab === "setup"
              ? "bg-[#2563eb] text-white shadow-2xs"
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>A. Organization Setup</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveModuleTab("scope")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
            activeModuleTab === "scope"
              ? "bg-[#2563eb] text-white shadow-2xs"
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>B. Organization Scope Statement (4.3)</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveModuleTab("process")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
            activeModuleTab === "process"
              ? "bg-[#2563eb] text-white shadow-2xs"
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          }`}
        >
          <GitFork className="w-3.5 h-3.5" />
          <span>C. Process Management (COP)</span>
        </button>
      </div>

      {/* ================= A. ORGANIZATION SETUP (PRIME LAYOUT) ================= */}
      {activeModuleTab === "setup" && (
        <div className="space-y-5">
          {/* Top 4 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">Active sites</p>
                <h3 className="text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
                  {String(setupRecords.sites.length).padStart(2, "0")}
                </h3>
                <p className="text-[11px] text-slate-400 mt-1">Across operating locations.</p>
              </div>
              <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <Activity className="w-4 h-4" />
              </span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">Departments</p>
                <h3 className="text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
                  08
                </h3>
                <p className="text-[11px] text-slate-400 mt-1">Configured departments.</p>
              </div>
              <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Activity className="w-4 h-4" />
              </span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">Users</p>
                <h3 className="text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
                  42
                </h3>
                <p className="text-[11px] text-slate-400 mt-1">Active user accounts.</p>
              </div>
              <span className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                <Activity className="w-4 h-4" />
              </span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">Standards</p>
                <h3 className="text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
                  {String(setupRecords.standards.length).padStart(2, "0")}
                </h3>
                <p className="text-[11px] text-slate-400 mt-1">Selected for this workspace.</p>
              </div>
              <span className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                <Activity className="w-4 h-4" />
              </span>
            </div>
          </div>

          {/* Organization Setup Workspace Card */}
          <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Organization Setup workspace
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Manage records, ownership, evidence and status in one place.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModuleTab("scope")}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-slate-50"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>

            {/* Sub-Tabs */}
            <div className="px-4 sm:px-5 border-b border-slate-100 flex items-center gap-5 overflow-x-auto">
              {SETUP_TABS.map((t) => {
                const active = setupTab === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setSetupTab(t.key)}
                    className={`py-3 text-xs font-medium whitespace-nowrap border-b-2 transition ${
                      active
                        ? "border-blue-600 text-blue-600 font-semibold"
                        : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* Filter & Search Toolbar */}
            <div className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-semibold text-slate-800">
                  {SETUP_TABS.find((t) => t.key === setupTab)?.label}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[11px] font-medium">
                  {filteredSetupRecords.length} records
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={setupSearch}
                    onChange={(e) => setSetupSearch(e.target.value)}
                    placeholder="Search records..."
                    className="pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 w-44 sm:w-52"
                  />
                </div>
                <select
                  value={setupStatusFilter}
                  onChange={(e) => setSetupStatusFilter(e.target.value)}
                  className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none"
                >
                  <option value="All">All</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    setSetupSearch("");
                    setSetupStatusFilter("All");
                  }}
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
                    <th className="py-3 px-4">Organization / unit</th>
                    <th className="py-3 px-4">Location / scope</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredSetupRecords.map((rec) => (
                    <tr key={rec.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3.5 px-5 font-semibold text-blue-600 whitespace-nowrap">
                        {rec.id}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800">{rec.unit}</div>
                        <div className="text-[11px] text-slate-400">{rec.subtext}</div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">{rec.location}</td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          {rec.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex items-center gap-2 text-slate-400">
                          <button
                            type="button"
                            onClick={() => setSelectedSetupRecord(rec)}
                            className="p-1 hover:text-blue-600 transition"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedSetupRecord(rec)}
                            className="p-1 hover:text-slate-700 transition"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedSetupRecord(rec)}
                            className="p-1 hover:text-slate-700 transition"
                          >
                            <MoreHorizontal className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredSetupRecords.length === 0 && (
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
                Showing 1–{filteredSetupRecords.length} of {activeRecords.length} records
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
                  { num: "01", title: "Organization profile", sub: "Linked to Foundation · Evidence and ownership tracked", tab: "profile" },
                  { num: "02", title: "Sites & branches", sub: "Linked to Foundation · Evidence and ownership tracked", tab: "sites" },
                  { num: "03", title: "Departments", sub: "Linked to Foundation · Evidence and ownership tracked", tab: "departments" },
                  { num: "04", title: "Users & roles", sub: "Linked to Foundation · Evidence and ownership tracked", tab: "users" },
                ].map((item) => (
                  <button
                    key={item.num}
                    type="button"
                    onClick={() => setSetupTab(item.tab)}
                    className="w-full p-2.5 rounded-lg border border-slate-100 hover:border-slate-200 hover:bg-slate-50/70 flex items-center justify-between text-left transition"
                  >
                    <div className="flex items-center gap-3">
                      <span className="px-2 py-1 rounded bg-slate-100 text-slate-500 text-[11px] font-semibold tabular-nums">
                        {item.num}
                      </span>
                      <div>
                        <div className="text-xs font-semibold text-slate-800">{item.title}</div>
                        <div className="text-[11px] text-slate-400">{item.sub}</div>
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
                  <button
                    type="button"
                    onClick={() => setActiveModuleTab("scope")}
                    className="text-left hover:opacity-80 transition"
                  >
                    <span className="w-2 h-2 rounded-full bg-blue-600 inline-block mb-1.5" />
                    <div className="text-xs font-semibold text-slate-800">Requirement / clause</div>
                    <div className="text-[11px] text-slate-400">Clause 4.3 Scope</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveModuleTab("process")}
                    className="text-left hover:opacity-80 transition"
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block mb-1.5" />
                    <div className="text-xs font-semibold text-slate-800">Process & owner</div>
                    <div className="text-[11px] text-slate-400">COP & Ownership</div>
                  </button>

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
                <span>Cross-module traceability connected between Setup, Clause 4.3 Scope, and COP Processes.</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= B. ORGANIZATION SCOPE STATEMENT (CLAUSE 4.3) ================= */}
      {activeModuleTab === "scope" && (
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-5 sm:p-6 space-y-5">
          {/* Top Bar matching Sketch: Scope Statement (left) + Rev. Date checkbox (top right) */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold">
                Clause 4.3
              </span>
              <h2 className="text-base font-bold text-slate-900">
                Organization Scope Statement
              </h2>
            </div>

            <div className="flex items-center gap-3 self-start sm:self-auto">
              <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={revChecked}
                  onChange={(e) => setRevChecked(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span>Rev. Date:</span>
                <input
                  type="date"
                  value={revDate}
                  onChange={(e) => setRevDate(e.target.value)}
                  className="bg-transparent text-xs font-semibold text-slate-900 focus:outline-none"
                />
              </label>

              {!isEditingScope ? (
                <button
                  type="button"
                  onClick={() => setIsEditingScope(true)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Scope</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSaveScope}
                  className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Save & Update Version</span>
                </button>
              )}
            </div>
          </div>

          {/* Handwritten Diagram Box: Top-right Rev Date, Inner Scope Statement, Bottom-right Version */}
          <div className="relative rounded-xl border-2 border-slate-300 bg-slate-50/40 p-5 sm:p-6 min-h-[240px] flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Scope Statement
                </span>
                <span className="text-[11px] font-medium text-slate-500">
                  IMS Boundaries & Applicability
                </span>
              </div>

              {isEditingScope ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Certified Scope Statement
                    </label>
                    <textarea
                      rows={4}
                      value={scopeStatement}
                      onChange={(e) => setScopeStatement(e.target.value)}
                      className="w-full p-3 bg-white border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Clause Exclusions & Justification
                    </label>
                    <textarea
                      rows={2}
                      value={scopeExclusions}
                      onChange={(e) => setScopeExclusions(e.target.value)}
                      className="w-full p-3 bg-white border border-slate-300 rounded-lg text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm sm:text-[15px] leading-relaxed font-medium text-slate-800">
                    {scopeStatement}
                  </p>
                  <div className="p-3 rounded-lg bg-white border border-slate-200 text-xs text-slate-600">
                    <span className="font-semibold text-slate-800">Exclusions / Applicability: </span>
                    {scopeExclusions}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Row with Version on Bottom-Right */}
            <div className="mt-6 pt-3 border-t border-slate-200 flex items-center justify-between text-xs">
              <span className="text-slate-400">
                Approved by Top Management · Documented Information (Clause 4.3)
              </span>
              <div className="flex items-center gap-2">
                <span className="text-slate-500 font-medium">Version:</span>
                {isEditingScope ? (
                  <input
                    type="text"
                    value={scopeVersion}
                    onChange={(e) => setScopeVersion(e.target.value)}
                    className="w-16 px-2 py-0.5 bg-white border border-slate-300 rounded text-xs font-bold text-slate-900 text-center"
                  />
                ) : (
                  <span className="px-2.5 py-0.5 rounded-md bg-slate-900 text-white font-bold text-xs">
                    {scopeVersion}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= C. PROCESS MANAGEMENT (COP & TURTLE DIAGRAM) ================= */}
      {activeModuleTab === "process" && (
        <div className="space-y-5">
          {/* Stat Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">Total Processes</p>
                <h3 className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                  {String(processes.length).padStart(2, "0")}
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Mapped & active</p>
              </div>
              <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">Core (COP)</p>
                <h3 className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                  {String(processes.filter((p) => p.category === "Core").length).padStart(2, "0")}
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Customer oriented</p>
              </div>
              <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <GitFork className="w-4 h-4" />
              </span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">Management & Support</p>
                <h3 className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                  {String(processes.filter((p) => p.category !== "Core").length).padStart(2, "0")}
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">MGT & SUP processes</p>
              </div>
              <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Activity className="w-4 h-4" />
              </span>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">Avg KPI Health</p>
                <h3 className="text-2xl font-bold text-emerald-600 mt-1 tabular-nums">91.8%</h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Target &gt; 85%</p>
              </div>
              <span className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                <Activity className="w-4 h-4" />
              </span>
            </div>
          </div>

          {/* Sub-view switcher inside Process Management: 4.4 Process Interaction Map | COP Cards | Process Manual */}
          <div className="bg-white p-1.5 rounded-xl border border-slate-200/90 shadow-2xs inline-flex flex-wrap gap-1">
            <button
              type="button"
              onClick={() => setProcessViewTab("interaction")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                processViewTab === "interaction"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <GitFork className="w-3.5 h-3.5" />
              <span>4.4 Process Interaction Map</span>
            </button>
            <button
              type="button"
              onClick={() => setProcessViewTab("cards")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                processViewTab === "cards"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>COP & Process Cards ({processes.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setProcessViewTab("manual")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                processViewTab === "manual"
                  ? "bg-slate-900 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Process Manual (Total: {processes.length})</span>
            </button>
          </div>

          {/* VIEW 1: 4.4 PROCESS INTERACTION MAP (FLOWCHART) */}
          {processViewTab === "interaction" && (
            <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-5 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-bold">
                      Clause 4.4
                    </span>
                    <h3 className="text-sm font-bold text-slate-900">
                      Process Interaction Map (Customer-to-Customer Flow)
                    </h3>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Click any process node on the map to inspect its Turtle Diagram (Inputs, Outputs, Owner & KPI)
                  </p>
                </div>
                <span className="text-[11px] font-semibold text-slate-500">
                  Total Processes: {processes.length}
                </span>
              </div>

              {/* Layer 1: Management Direction (MGT) */}
              <div className="p-4 rounded-xl bg-purple-50/50 border border-purple-200/80">
                <div className="text-[10px] font-bold uppercase tracking-wider text-purple-700 mb-2.5 text-center">
                  Management Oriented Processes (Direction, Policy & MRM Feedback Loop)
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-3xl mx-auto">
                  {processes
                    .filter((p) => p.category === "Management")
                    .map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedProcess(p)}
                        className="p-3 rounded-lg bg-white border border-purple-200 hover:border-purple-400 text-left transition shadow-2xs flex items-center justify-between gap-2"
                      >
                        <div>
                          <span className="text-[10px] font-bold text-purple-700">{p.code} · {p.clause}</span>
                          <div className="text-xs font-bold text-slate-900 mt-0.5">{p.name}</div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-purple-400 shrink-0" />
                      </button>
                    ))}
                </div>
              </div>

              {/* Downward Arrows Indicator */}
              <div className="flex justify-center text-slate-400 text-xs font-semibold">
                ↓ Objectives, Resources & Risk Controls Feed Core Processes ↓
              </div>

              {/* Layer 2: Core Customer-Oriented Process (COP) Horizontal Interaction Flow */}
              <div className="p-4 rounded-xl bg-blue-50/40 border border-blue-200/80 overflow-x-auto">
                <div className="text-[10px] font-bold uppercase tracking-wider text-blue-700 mb-3 text-center">
                  Core Customer Oriented Processes (COP Interaction Sequence)
                </div>

                <div className="flex flex-col lg:flex-row items-center justify-between gap-2 min-w-[780px] lg:min-w-0">
                  {/* Start Node: Customer Requirements */}
                  <div className="w-full lg:w-36 p-3 rounded-xl bg-slate-900 text-white text-center shrink-0 shadow-xs">
                    <span className="text-[10px] uppercase tracking-wider text-sky-300 font-bold block">Input</span>
                    <span className="text-xs font-bold block mt-0.5">Customer Needs</span>
                  </div>

                  {processes
                    .filter((p) => p.category === "Core")
                    .map((p) => (
                      <div key={p.id} className="flex flex-col lg:flex-row items-center gap-2 flex-1 w-full">
                        <ArrowRight className="w-4 h-4 text-blue-500 rotate-90 lg:rotate-0 shrink-0" />
                        <button
                          type="button"
                          onClick={() => setSelectedProcess(p)}
                          className="w-full p-3 rounded-xl bg-white border-2 border-blue-200 hover:border-blue-500 text-left transition shadow-2xs"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 text-[10px] font-bold">
                              {p.code}
                            </span>
                            <span className="text-[10px] text-emerald-600 font-semibold">{p.status}</span>
                          </div>
                          <div className="text-xs font-bold text-slate-900 mt-1.5 line-clamp-2 leading-snug">
                            {p.name}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-1 truncate">{p.clause}</div>
                        </button>
                      </div>
                    ))}

                  <ArrowRight className="w-4 h-4 text-emerald-500 rotate-90 lg:rotate-0 shrink-0" />

                  {/* End Node: Customer Satisfaction */}
                  <div className="w-full lg:w-36 p-3 rounded-xl bg-emerald-600 text-white text-center shrink-0 shadow-xs">
                    <span className="text-[10px] uppercase tracking-wider text-emerald-100 font-bold block">Output</span>
                    <span className="text-xs font-bold block mt-0.5">Customer Satisfaction</span>
                  </div>
                </div>

                {/* Feedback loop indicator */}
                <div className="mt-3 pt-2.5 border-t border-blue-100 flex items-center justify-center gap-2 text-[11px] font-medium text-blue-700">
                  <span>⟲ Continuous Feedback & Performance Data Loop back to Customer Requirements & Management Review (Clause 9.1 / 9.3)</span>
                </div>
              </div>

              {/* Upward Arrows Indicator */}
              <div className="flex justify-center text-slate-400 text-xs font-semibold">
                ↑ People, Calibration, Infrastructure & Document Control Enable Core Processes ↑
              </div>

              {/* Layer 3: Support Processes (SUP) */}
              <div className="p-4 rounded-xl bg-teal-50/50 border border-teal-200/80">
                <div className="text-[10px] font-bold uppercase tracking-wider text-teal-700 mb-2.5 text-center">
                  Support Processes (Competence, Calibration, Maintenance & Document Control)
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-3xl mx-auto">
                  {processes
                    .filter((p) => p.category === "Support")
                    .map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedProcess(p)}
                        className="p-3 rounded-lg bg-white border border-teal-200 hover:border-teal-400 text-left transition shadow-2xs flex items-center justify-between gap-2"
                      >
                        <div>
                          <span className="text-[10px] font-bold text-teal-700">{p.code} · {p.clause}</span>
                          <div className="text-xs font-bold text-slate-900 mt-0.5">{p.name}</div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-teal-500 shrink-0" />
                      </button>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* VIEW 2: COP & PROCESS CARDS */}
          {processViewTab === "cards" && (
            <>
              {/* Search & Category Filter */}
              <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search process by name, COP code, owner, KPI..."
                    value={processSearch}
                    onChange={(e) => setProcessSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {[
                    { key: "all", label: "All Processes" },
                    { key: "core", label: "COP (Core)" },
                    { key: "management", label: "Management" },
                    { key: "support", label: "Support" },
                  ].map((cat) => (
                    <button
                      key={cat.key}
                      type="button"
                      onClick={() => setActiveCategory(cat.key)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                        activeCategory === cat.key
                          ? "bg-[#2563eb] text-white shadow-2xs"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Process Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredProcesses.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => setSelectedProcess(p)}
                    className="bg-white p-5 rounded-xl border border-slate-200/90 shadow-2xs hover:border-blue-400 hover:shadow-sm transition cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/80">
                            {p.code}
                          </span>
                          <span className="text-[11px] font-medium text-slate-400">{p.clause}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              p.category === "Core"
                                ? "bg-indigo-50 text-indigo-700 border border-indigo-200"
                                : p.category === "Management"
                                ? "bg-purple-50 text-purple-700 border border-purple-200"
                                : "bg-teal-50 text-teal-700 border border-teal-200"
                            }`}
                          >
                            {p.category === "Core" ? "COP" : p.category}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              p.status === "Optimal"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {p.status}
                          </span>
                        </div>
                      </div>

                      <h3 className="text-sm font-bold text-slate-900 mb-1">{p.name}</h3>

                      <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-3">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        <span>Owner: </span>
                        <span className="font-semibold text-slate-700">{p.owner}</span>
                      </div>

                      <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 space-y-2 text-xs">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                            Inputs:
                          </span>
                          <p className="text-slate-700 text-[11px] truncate">{p.inputs}</p>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                            Outputs:
                          </span>
                          <p className="text-slate-700 text-[11px] truncate">{p.outputs}</p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <div>
                        <span className="text-[10px] text-slate-400 block">Target KPI:</span>
                        <span className="font-semibold text-blue-600">{p.kpi}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block">Cycle Time:</span>
                        <span className="font-bold text-slate-800">{p.cycleTime}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* VIEW 3: PROCESS MANUAL (SEPARATE TAB AS SPECIFIED) */}
          {processViewTab === "manual" && (
            <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Process Manual & Controlled Interaction Matrix
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Total Processes: {processes.length} · Controlled Clause 4.4 documentation
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-semibold">
                  Manual Ref: PM-IMS-4.4
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-[11px] font-medium text-slate-400 bg-slate-50/40">
                      <th className="py-3 px-4">Manual Code</th>
                      <th className="py-3 px-4">Process Code & Name</th>
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4">Owner</th>
                      <th className="py-3 px-4">Clause</th>
                      <th className="py-3 px-4 text-right">Turtle View</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {processes.map((p, idx) => (
                      <tr key={p.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-3 px-4 font-semibold text-slate-600 whitespace-nowrap">
                          PM-{String(idx + 1).padStart(2, "0")}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900">
                            {p.code} — {p.name}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate max-w-md">
                            {p.inputs} → {p.outputs}
                          </div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-[11px] font-semibold">
                            {p.category === "Core" ? "COP" : p.category}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-700 whitespace-nowrap">{p.owner}</td>
                        <td className="py-3 px-4 text-slate-500 whitespace-nowrap">{p.clause}</td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setSelectedProcess(p)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 hover:bg-blue-50 text-slate-700 hover:text-blue-700 text-[11px] font-semibold transition"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Open</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Setup Record View Modal */}
      {selectedSetupRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-bold text-blue-600">
                  {selectedSetupRecord.id}
                </span>
                <h3 className="text-base font-bold text-slate-900">
                  {selectedSetupRecord.unit}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSetupRecord(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Location / Scope</span>
                <span className="font-semibold text-slate-900">{selectedSetupRecord.location}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Owner</span>
                <span className="font-semibold text-slate-900">{selectedSetupRecord.owner}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Status</span>
                <span className="font-semibold text-emerald-700">{selectedSetupRecord.status}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 text-slate-600">
                {selectedSetupRecord.notes}
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedSetupRecord(null)}
                className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Setup Record Modal */}
      {isAddRecordOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <form
            onSubmit={handleAddSetupRecord}
            className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Add Record ({SETUP_TABS.find((t) => t.key === setupTab)?.label})
              </h3>
              <button
                type="button"
                onClick={() => setIsAddRecordOpen(false)}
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
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Organization / Unit Name *</label>
                <input
                  type="text"
                  required
                  value={newRecord.unit}
                  onChange={(e) => setNewRecord({ ...newRecord, unit: e.target.value })}
                  placeholder="e.g. Dhaka Warehouse / HR Dept"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Location / Scope</label>
                <input
                  type="text"
                  value={newRecord.location}
                  onChange={(e) => setNewRecord({ ...newRecord, location: e.target.value })}
                  placeholder="e.g. Head Office / All sites"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Responsible Owner</label>
                <input
                  type="text"
                  value={newRecord.owner}
                  onChange={(e) => setNewRecord({ ...newRecord, owner: e.target.value })}
                  placeholder="e.g. Operations Manager"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsAddRecordOpen(false)}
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

      {/* Add Process Modal */}
      {isAddProcessOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <form
            onSubmit={handleAddProcess}
            className="bg-white rounded-2xl max-w-lg w-full p-5 shadow-2xl border border-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">Add New Process (COP / MGT / SUP)</h3>
              <button
                type="button"
                onClick={() => setIsAddProcessOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Process Code</label>
                <input
                  type="text"
                  value={newProcess.code}
                  onChange={(e) => setNewProcess({ ...newProcess, code: e.target.value })}
                  placeholder="e.g. COP-05"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Category</label>
                <select
                  value={newProcess.category}
                  onChange={(e) => setNewProcess({ ...newProcess, category: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                >
                  <option value="Core">Core (COP)</option>
                  <option value="Management">Management</option>
                  <option value="Support">Support</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">Process Name *</label>
                <input
                  type="text"
                  required
                  value={newProcess.name}
                  onChange={(e) => setNewProcess({ ...newProcess, name: e.target.value })}
                  placeholder="e.g. Logistics & Final Dispatch"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Process Owner</label>
                <input
                  type="text"
                  value={newProcess.owner}
                  onChange={(e) => setNewProcess({ ...newProcess, owner: e.target.value })}
                  placeholder="Owner name"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Target KPI</label>
                <input
                  type="text"
                  value={newProcess.kpi}
                  onChange={(e) => setNewProcess({ ...newProcess, kpi: e.target.value })}
                  placeholder="e.g. On-Time Dispatch >= 98%"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Inputs</label>
                <input
                  type="text"
                  value={newProcess.inputs}
                  onChange={(e) => setNewProcess({ ...newProcess, inputs: e.target.value })}
                  placeholder="Key process inputs"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Outputs</label>
                <input
                  type="text"
                  value={newProcess.outputs}
                  onChange={(e) => setNewProcess({ ...newProcess, outputs: e.target.value })}
                  placeholder="Key process outputs"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsAddProcessOpen(false)}
                className="px-3.5 py-2 border border-slate-200 rounded-lg text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-[#2563eb] text-white rounded-lg text-xs font-semibold hover:bg-blue-700"
              >
                Add Process
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Turtle Diagram Modal */}
      {selectedProcess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-700">
                    {selectedProcess.code}
                  </span>
                  <h3 className="text-base font-bold text-slate-900">
                    {selectedProcess.name}
                  </h3>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  ISO 9001:2015 Clause 4.4 Process Turtle Diagram
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProcess(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-100">
                  <h4 className="font-bold text-blue-900 text-xs mb-1">Inputs (With What?)</h4>
                  <p className="text-slate-700">{selectedProcess.inputs}</p>
                </div>
                <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-100">
                  <h4 className="font-bold text-emerald-900 text-xs mb-1">Outputs (Deliverables)</h4>
                  <p className="text-slate-700">{selectedProcess.outputs}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <h4 className="font-bold text-slate-800 text-xs mb-1">With Who? (Competency & Owner)</h4>
                  <p className="text-slate-700">{selectedProcess.owner}</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <h4 className="font-bold text-slate-800 text-xs mb-1">With What Resources?</h4>
                  <p className="text-slate-700">{selectedProcess.resources}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-100">
                  <h4 className="font-bold text-indigo-900 text-xs mb-1">How? (KPI & Metrics)</h4>
                  <p className="text-slate-700">{selectedProcess.kpi}</p>
                </div>
                <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-100">
                  <h4 className="font-bold text-amber-900 text-xs mb-1">Risk Level & Cycle</h4>
                  <p className="text-slate-700">
                    Risk: <span className="font-bold">{selectedProcess.riskLevel}</span> | Cycle:{" "}
                    <span className="font-bold">{selectedProcess.cycleTime}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedProcess(null)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold text-xs hover:bg-blue-700"
                >
                  Close Turtle View
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
