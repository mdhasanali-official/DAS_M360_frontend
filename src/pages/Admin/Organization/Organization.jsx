import { useState } from "react";
import {
  Building2,
  Globe2,
  Users,
  ShieldCheck,
  CheckCircle2,
  Plus,
  Bell,
  Search,
  Download,
  Edit3,
  Trash2,
  RotateCcw,
  Check,
  ClipboardCheck,
  X,
} from "lucide-react";
import { toast } from "react-hot-toast";

const INITIAL_INTERNAL_ISSUES = [
  {
    id: "INT-01",
    text: "Human Resources (Staff skills, competence, retention)",
    standard: "ISO 9001",
    clause: "4.1 / 7.2",
    status: "Approved",
    reviewNote: "Verified during Q3 competency audit.",
  },
  {
    id: "INT-02",
    text: "Infrastructure & Facility Maintenance (Lines 1-4 & Safety)",
    standard: "ISO 45001",
    clause: "4.1 / 7.1.3",
    status: "Approved",
    reviewNote: "Preventive maintenance active.",
  },
  {
    id: "INT-03",
    text: "Technology & Production Automation Readiness",
    standard: "ISO 9001",
    clause: "4.1 / 8.5",
    status: "Active",
    reviewNote: "Under optimization review for Line 2.",
  },
  {
    id: "INT-04",
    text: "Financial Resources & Capex Cashflow",
    standard: "ISO 9001",
    clause: "4.1 / 7.1.1",
    status: "Approved",
    reviewNote: "Approved in annual budget review.",
  },
  {
    id: "INT-05",
    text: "Information Security & Cloud ERP Access Governance",
    standard: "ISO 27001",
    clause: "4.1 / A.5",
    status: "Active",
    reviewNote: "Pending quarterly role review.",
  },
  {
    id: "INT-06",
    text: "Energy Efficiency & Shop-Floor Waste Control",
    standard: "ISO 14001",
    clause: "4.1 / 6.1.2",
    status: "Approved",
    reviewNote: "Aligned with environmental targets.",
  },
];

const INITIAL_EXTERNAL_ISSUES = [
  {
    id: "EXT-01",
    text: "Market & Customer Preference Trends (Export CE/Halal)",
    standard: "ISO 9001",
    clause: "4.1 / 8.2",
    status: "Approved",
    reviewNote: "Tracked via quarterly sales analysis.",
  },
  {
    id: "EXT-02",
    text: "Competitor Activities & Raw Material Price Fluctuations",
    standard: "ISO 9001",
    clause: "4.1 / 6.1",
    status: "Active",
    reviewNote: "Dual-sourcing review in progress.",
  },
  {
    id: "EXT-03",
    text: "Legal, Statutory & Food/Product Safety Regulations",
    standard: "ISO 22000",
    clause: "4.1 / 4.2",
    status: "Approved",
    reviewNote: "Compliance register verified.",
  },
  {
    id: "EXT-04",
    text: "Cybersecurity & Client Data Protection Mandates",
    standard: "ISO 27001",
    clause: "4.1 / 4.2",
    status: "Active",
    reviewNote: "Requires annual penetration testing.",
  },
  {
    id: "EXT-05",
    text: "Environmental & Climate Impact on Supply Chain",
    standard: "ISO 14001",
    clause: "4.1 / 4.2",
    status: "Approved",
    reviewNote: "Zero-effluent compliance confirmed.",
  },
  {
    id: "EXT-06",
    text: "Occupational Health & Labor Statutory Requirements",
    standard: "ISO 45001",
    clause: "4.1 / 6.1.3",
    status: "Approved",
    reviewNote: "OSHA & local labor audit passed.",
  },
];

const INITIAL_SWOT = {
  strengths: [
    "Highly experienced core technical team",
    "Strong market brand reputation & trust",
    "Established ISO-certified IMS processes",
    "Solid nationwide supply chain network",
  ],
  weaknesses: [
    "Limited end-to-end automation in packing",
    "High dependence on specialized key staff",
    "Operational overhead cost during off-seasons",
  ],
  opportunities: [
    "Rapidly expanding national & export demand",
    "New certified product line launch",
    "Full digital transformation & automated ERP",
  ],
  threats: [
    "Increasing aggressive price competition",
    "Frequent shifts in regulatory & tax laws",
    "Supply chain disruption & inflation risks",
  ],
};

const INITIAL_PESTEL = [
  {
    letter: "P",
    name: "Political",
    color: "bg-blue-600 text-white",
    points: "Government industrial policy, Trade & export regulations, Political stability",
  },
  {
    letter: "E",
    name: "Economic",
    color: "bg-emerald-600 text-white",
    points: "Inflation & lending interest rates, Currency exchange rate, GDP growth",
  },
  {
    letter: "S",
    name: "Social",
    color: "bg-purple-600 text-white",
    points: "Consumer purchasing behaviour, Demographic changes, Safety awareness trends",
  },
  {
    letter: "T",
    name: "Technological",
    color: "bg-amber-500 text-white",
    points: "Automation & Robotics, Cloud-based ERP systems, Digital traceability",
  },
  {
    letter: "E",
    name: "Environmental",
    color: "bg-teal-600 text-white",
    points: "Climate impact on raw materials, Waste management & zero-effluent compliance",
  },
  {
    letter: "L",
    name: "Legal",
    color: "bg-rose-600 text-white",
    points: "Labor employment laws, Quality & HSE compliance, ISO certifications",
  },
];

const INITIAL_PARTIES = [
  {
    id: 1,
    party: "Customers & Consumers",
    category: "Customer",
    relevance: "High",
    standard: "ISO 9001",
    status: "Approved",
    requirements: "Consistent premium quality, On-time delivery, Fair pricing, Safe packaging",
    method: "Email, Meetings, Feedback Portal",
    person: "Sales & Marketing Director",
  },
  {
    id: 2,
    party: "Employees & Staff",
    category: "Internal",
    relevance: "High",
    standard: "ISO 45001",
    status: "Approved",
    requirements: "Safe working environment, Timely compensation, Training & Career growth",
    method: "Townhalls, Notices, HR App",
    person: "Head of Human Resources",
  },
  {
    id: 3,
    party: "Suppliers & Vendors",
    category: "External",
    relevance: "Medium",
    standard: "ISO 9001",
    status: "Active",
    requirements: "Clear purchase orders, Fair payment terms, Long-term partnership",
    method: "Vendor Meetings, Supplier Audits",
    person: "Procurement Manager",
  },
  {
    id: 4,
    party: "Regulatory Authorities (BSTI, DoE, ISO)",
    category: "External",
    relevance: "High",
    standard: "ISO 14001",
    status: "Approved",
    requirements: "Full legal statutory compliance, Periodic lab tests, Timely audits",
    method: "Official Submissions, On-site Audits",
    person: "Compliance & Legal Officer",
  },
  {
    id: 5,
    party: "Shareholders & Board of Directors",
    category: "Internal",
    relevance: "High",
    standard: "ISO 9001",
    status: "Approved",
    requirements: "Sustainable profitability, Brand reputation, Corporate governance",
    method: "Monthly Board Meetings, Financial Reports",
    person: "Managing Director (MD)",
  },
  {
    id: 6,
    party: "IT Security & Cloud Auditors",
    category: "External",
    relevance: "Medium",
    standard: "ISO 27001",
    status: "Active",
    requirements: "Data privacy, Access control, Zero data breach SLA",
    method: "Security Audits, Incident Portal",
    person: "IT Lead",
  },
];

const STANDARD_OPTIONS = [
  "All",
  "ISO 9001",
  "ISO 14001",
  "ISO 45001",
  "ISO 27001",
  "ISO 22000",
];

export default function Organization() {
  // Clause 4.1 Issue states
  const [internalIssues, setInternalIssues] = useState(INITIAL_INTERNAL_ISSUES);
  const [externalIssues, setExternalIssues] = useState(INITIAL_EXTERNAL_ISSUES);
  const [issueSearch, setIssueSearch] = useState("");
  const [issueStatusFilter, setIssueStatusFilter] = useState("All");
  const [issueStdFilter, setIssueStdFilter] = useState("All");

  // Modals for Clause 4.1 Add & Review
  const [isAddIssueModalOpen, setIsAddIssueModalOpen] = useState(false);
  const [newIssue, setNewIssue] = useState({
    type: "internal",
    text: "",
    standard: "ISO 9001",
    clause: "4.1",
    status: "Active",
    reviewNote: "",
  });
  const [reviewingIssue, setReviewingIssue] = useState(null);

  // Clause 4.2 Interested Parties states
  const [searchTerm, setSearchTerm] = useState("");
  const [partyStatusFilter, setPartyStatusFilter] = useState("All");
  const [partiesList, setPartiesList] = useState(INITIAL_PARTIES);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newParty, setNewParty] = useState({
    party: "",
    category: "External",
    relevance: "High",
    standard: "ISO 9001",
    status: "Active",
    requirements: "",
    method: "",
    person: "",
  });

  const filterIssues = (list) =>
    list.filter((item) => {
      const matchesSearch =
        item.text.toLowerCase().includes(issueSearch.toLowerCase()) ||
        item.standard.toLowerCase().includes(issueSearch.toLowerCase()) ||
        item.id.toLowerCase().includes(issueSearch.toLowerCase());
      const matchesStatus =
        issueStatusFilter === "All" || item.status === issueStatusFilter;
      const matchesStd =
        issueStdFilter === "All" || item.standard === issueStdFilter;
      return matchesSearch && matchesStatus && matchesStd;
    });

  const filteredInternal = filterIssues(internalIssues);
  const filteredExternal = filterIssues(externalIssues);

  const handleResetIssues = () => {
    setIssueSearch("");
    setIssueStatusFilter("All");
    setIssueStdFilter("All");
  };

  const handleAddIssue = (e) => {
    e.preventDefault();
    if (!newIssue.text.trim()) return;
    const isInternal = newIssue.type === "internal";
    const list = isInternal ? internalIssues : externalIssues;
    const entry = {
      id: `${isInternal ? "INT" : "EXT"}-${String(list.length + 1).padStart(2, "0")}`,
      text: newIssue.text.trim(),
      standard: newIssue.standard,
      clause: newIssue.clause.trim() || "4.1",
      status: newIssue.status,
      reviewNote: newIssue.reviewNote.trim() || "Added for context optimization.",
    };
    if (isInternal) {
      setInternalIssues([entry, ...internalIssues]);
    } else {
      setExternalIssues([entry, ...externalIssues]);
    }
    setNewIssue({
      type: "internal",
      text: "",
      standard: "ISO 9001",
      clause: "4.1",
      status: "Active",
      reviewNote: "",
    });
    setIsAddIssueModalOpen(false);
    toast.success("Context issue added");
  };

  const handleSaveIssueReview = (e) => {
    e.preventDefault();
    if (!reviewingIssue) return;
    const updateFn = (list) =>
      list.map((item) =>
        item.id === reviewingIssue.id
          ? {
              ...item,
              status: reviewingIssue.status,
              standard: reviewingIssue.standard,
              reviewNote: reviewingIssue.reviewNote,
            }
          : item
      );
    if (reviewingIssue.bucket === "internal") {
      setInternalIssues(updateFn);
    } else {
      setExternalIssues(updateFn);
    }
    setReviewingIssue(null);
    toast.success("Context issue review updated");
  };

  const handleAddParty = (e) => {
    e.preventDefault();
    if (!newParty.party || !newParty.requirements) {
      toast.error("Please fill in the party name and requirements");
      return;
    }
    const created = { id: Date.now(), ...newParty };
    setPartiesList([created, ...partiesList]);
    setIsAddModalOpen(false);
    setNewParty({
      party: "",
      category: "External",
      relevance: "High",
      standard: "ISO 9001",
      status: "Active",
      requirements: "",
      method: "",
      person: "",
    });
    toast.success("New Interested Party added successfully!");
  };

  const handleTogglePartyStatus = (id) => {
    setPartiesList((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, status: p.status === "Approved" ? "Active" : "Approved" }
          : p
      )
    );
    toast.success("Stakeholder review status updated");
  };

  const handleDeleteParty = (id) => {
    setPartiesList(partiesList.filter((p) => p.id !== id));
    toast.success("Party removed");
  };

  const filteredParties = partiesList.filter((p) => {
    const matchesSearch =
      p.party.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.requirements.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.person.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.standard.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      partyStatusFilter === "All" || p.status === partyStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const approvedCount =
    internalIssues.filter((i) => i.status === "Approved").length +
    externalIssues.filter((i) => i.status === "Approved").length;

  return (
    <div className="w-full space-y-5 pb-8 font-sans text-slate-800">
      {/* 1. PRIME TOP PAGE HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
            03 / PLAN · CLAUSES 4.1 & 4.2
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
            Context of the Organization
          </h1>
          <p className="text-xs sm:text-[13px] text-slate-500 mt-1">
            Analyze internal & external organizational factors mapped by ISO standards, review for optimization, and manage interested parties.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
          <button
            type="button"
            onClick={() => toast.success("Generating ISO Audit Dossier (PDF)...")}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs transition shadow-2xs"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export</span>
          </button>

          <button
            type="button"
            onClick={() => setIsAddIssueModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563eb] hover:bg-blue-700 text-white font-semibold text-xs shadow-sm transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Context Issue</span>
          </button>
        </div>
      </div>

      {/* 2. PRIME SUMMARY METRICS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200/90 shadow-2xs flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Internal issues</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
              {String(internalIssues.length).padStart(2, "0")}
            </h3>
            <p className="text-[11px] text-slate-400 mt-1">Strengths & weaknesses.</p>
          </div>
          <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Bell className="w-4 h-4" />
          </span>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200/90 shadow-2xs flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">External issues</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
              {String(externalIssues.length).padStart(2, "0")}
            </h3>
            <p className="text-[11px] text-slate-400 mt-1">Opportunities & threats.</p>
          </div>
          <span className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Globe2 className="w-4 h-4" />
          </span>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200/90 shadow-2xs flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Stakeholders</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1.5 tabular-nums">
              {String(partiesList.length).padStart(2, "0")}
            </h3>
            <p className="text-[11px] text-slate-400 mt-1">Interested parties.</p>
          </div>
          <span className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <Users className="w-4 h-4" />
          </span>
        </div>

        <div className="bg-white rounded-xl p-4 border border-slate-200/90 shadow-2xs flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Reviewed & approved</p>
            <h3 className="text-2xl font-bold text-emerald-600 mt-1.5 tabular-nums">
              {approvedCount}/{internalIssues.length + externalIssues.length}
            </h3>
            <p className="text-[11px] text-slate-400 mt-1">Clause 4.1 & 4.2 compliant.</p>
          </div>
          <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </span>
        </div>
      </div>

      {/* 3. CLAUSE 4.1: INTERNAL & EXTERNAL ISSUES (PRIME WORKSPACE CARD) */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200/80 font-bold text-[11px]">
              4.1
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Internal & External Issues Analysis
              </h2>
              <p className="text-xs text-slate-400">
                ISO standard-mapped points · Add & review for optimization
              </p>
            </div>
          </div>

          {/* Prime Controls: Search, ISO Standard Filter, Status (All / Active / Approved), Reset, + Add */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={issueSearch}
                onChange={(e) => setIssueSearch(e.target.value)}
                placeholder="Search issues or ISO..."
                className="pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 w-44"
              />
            </div>

            <select
              value={issueStdFilter}
              onChange={(e) => setIssueStdFilter(e.target.value)}
              className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 font-medium focus:outline-none"
            >
              {STANDARD_OPTIONS.map((std) => (
                <option key={std} value={std}>
                  {std === "All" ? "All Standards" : std}
                </option>
              ))}
            </select>

            <select
              value={issueStatusFilter}
              onChange={(e) => setIssueStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 font-medium focus:outline-none"
            >
              <option value="All">All</option>
              <option value="Active">Active</option>
              <option value="Approved">Approved</option>
            </select>

            <button
              type="button"
              onClick={handleResetIssues}
              className="flex items-center gap-1 px-2.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-medium text-slate-600 transition"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={() => setIsAddIssueModalOpen(true)}
              className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Internal Issues */}
          <div className="p-4 rounded-xl bg-slate-50/60 border border-slate-200/80">
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-200/70 flex items-center justify-center">
                  <Building2 className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900">Internal Issues</h3>
                  <p className="text-[11px] text-slate-500">Organizational factors & capabilities</p>
                </div>
              </div>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                {filteredInternal.length} Items
              </span>
            </div>

            <ul className="space-y-2.5">
              {filteredInternal.map((issue) => (
                <li
                  key={issue.id}
                  className="p-3 rounded-lg bg-white border border-slate-200/80 text-sm text-slate-700 hover:border-slate-300 transition space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="font-medium leading-snug text-xs sm:text-sm">
                        {issue.text}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pl-6 pt-1 border-t border-slate-100">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100 text-[10px] font-bold">
                        {issue.standard}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium">
                        {issue.clause}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          issue.status === "Approved"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            issue.status === "Approved" ? "bg-emerald-500" : "bg-amber-500"
                          }`}
                        />
                        {issue.status}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setReviewingIssue({ ...issue, bucket: "internal" })
                      }
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 text-[11px] font-semibold transition"
                    >
                      <ClipboardCheck className="w-3 h-3" />
                      <span>Review</span>
                    </button>
                  </div>
                </li>
              ))}
              {filteredInternal.length === 0 && (
                <li className="py-6 text-center text-xs text-slate-400">
                  No internal issues match selected filters.
                </li>
              )}
            </ul>
          </div>

          {/* External Issues */}
          <div className="p-4 rounded-xl bg-slate-50/60 border border-slate-200/80">
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 border border-amber-200/70 flex items-center justify-center">
                  <Globe2 className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900">External Issues</h3>
                  <p className="text-[11px] text-slate-500">Market, regulatory & environmental factors</p>
                </div>
              </div>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                {filteredExternal.length} Items
              </span>
            </div>

            <ul className="space-y-2.5">
              {filteredExternal.map((issue) => (
                <li
                  key={issue.id}
                  className="p-3 rounded-lg bg-white border border-slate-200/80 text-sm text-slate-700 hover:border-slate-300 transition space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                      <span className="font-medium leading-snug text-xs sm:text-sm">
                        {issue.text}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pl-6 pt-1 border-t border-slate-100">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100 text-[10px] font-bold">
                        {issue.standard}
                      </span>
                      <span className="text-[10px] text-slate-400 font-medium">
                        {issue.clause}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          issue.status === "Approved"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            issue.status === "Approved" ? "bg-emerald-500" : "bg-amber-500"
                          }`}
                        />
                        {issue.status}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setReviewingIssue({ ...issue, bucket: "external" })
                      }
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 text-[11px] font-semibold transition"
                    >
                      <ClipboardCheck className="w-3 h-3" />
                      <span>Review</span>
                    </button>
                  </div>
                </li>
              ))}
              {filteredExternal.length === 0 && (
                <li className="py-6 text-center text-xs text-slate-400">
                  No external issues match selected filters.
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* 4. SWOT & PESTEL ANALYSIS GRID (PRIME CLEAN CARDS) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden flex flex-col">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">SWOT Matrix</h2>
              <p className="text-xs text-slate-400">Internal strengths/weaknesses and external opportunities/threats</p>
            </div>
            <button
              onClick={() => toast("SWOT Matrix update mode active", { icon: "📝" })}
              className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
            >
              <Edit3 className="w-3.5 h-3.5" /> Edit Matrix
            </button>
          </div>

          <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5 flex-1">
            <div className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/80">
              <div className="flex items-center gap-2 mb-2.5">
                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">Strengths</h4>
              </div>
              <ul className="space-y-1.5">
                {INITIAL_SWOT.strengths.map((item, i) => (
                  <li key={i} className="text-xs text-slate-600 flex items-start gap-2">
                    <span className="text-emerald-600 font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/80">
              <div className="flex items-center gap-2 mb-2.5">
                <span className="w-2 h-2 rounded-full bg-rose-600" />
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">Weaknesses</h4>
              </div>
              <ul className="space-y-1.5">
                {INITIAL_SWOT.weaknesses.map((item, i) => (
                  <li key={i} className="text-xs text-slate-600 flex items-start gap-2">
                    <span className="text-rose-600 font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/80">
              <div className="flex items-center gap-2 mb-2.5">
                <span className="w-2 h-2 rounded-full bg-blue-600" />
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">Opportunities</h4>
              </div>
              <ul className="space-y-1.5">
                {INITIAL_SWOT.opportunities.map((item, i) => (
                  <li key={i} className="text-xs text-slate-600 flex items-start gap-2">
                    <span className="text-blue-600 font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/80">
              <div className="flex items-center gap-2 mb-2.5">
                <span className="w-2 h-2 rounded-full bg-amber-600" />
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">Threats</h4>
              </div>
              <ul className="space-y-1.5">
                {INITIAL_SWOT.threats.map((item, i) => (
                  <li key={i} className="text-xs text-slate-600 flex items-start gap-2">
                    <span className="text-amber-600 font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden flex flex-col">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">PESTEL Analysis</h2>
              <p className="text-xs text-slate-400">Macro-environmental scanning indicators</p>
            </div>
            <span className="text-[11px] font-medium text-slate-400">6 Pillars</span>
          </div>

          <div className="p-4 space-y-2.5 flex-1 overflow-y-auto">
            {INITIAL_PESTEL.map((p) => (
              <div
                key={p.name}
                className="p-2.5 rounded-lg border border-slate-100 hover:border-slate-200 hover:bg-slate-50/50 transition flex items-start gap-3"
              >
                <div
                  className={`w-7 h-7 rounded-lg ${p.color} font-bold text-xs flex items-center justify-center shrink-0`}
                >
                  {p.letter}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900">{p.name}</p>
                  <p className="text-xs text-slate-500 leading-snug mt-0.5">{p.points}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 5. CLAUSE 4.2: INTERESTED PARTIES TABLE (PRIME STYLE) */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200/80 font-bold text-[11px]">
                4.2
              </span>
              <h2 className="text-sm font-bold text-slate-900">
                Interested Parties & Stakeholders Register
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Identifying needs, expectations, ISO mapping and approval status
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search stakeholder or standard..."
                className="pl-9 pr-3.5 py-1.5 text-xs sm:text-sm bg-white border border-slate-200 rounded-lg text-slate-800 placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 w-48 sm:w-56"
              />
            </div>

            <select
              value={partyStatusFilter}
              onChange={(e) => setPartyStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 font-medium focus:outline-none"
            >
              <option value="All">All</option>
              <option value="Active">Active</option>
              <option value="Approved">Approved</option>
            </select>

            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setPartyStatusFilter("All");
              }}
              className="flex items-center gap-1 px-2.5 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-medium text-slate-600 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Add New</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 text-slate-700 font-semibold text-xs border-b border-slate-200">
                <th className="py-3 px-4 w-12 text-center">#</th>
                <th className="py-3 px-4">Interested Party</th>
                <th className="py-3 px-4">ISO Standard</th>
                <th className="py-3 px-4 text-center">Relevance</th>
                <th className="py-3 px-4">Key Requirements / Expectations</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Responsible Person</th>
                <th className="py-3 px-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredParties.map((p, idx) => (
                <tr key={p.id} className="hover:bg-blue-50/30 transition">
                  <td className="py-3.5 px-4 text-slate-400 font-medium text-center text-xs">{idx + 1}</td>
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900 whitespace-nowrap">{p.party}</div>
                    <div className="text-[11px] text-slate-400">{p.category} · {p.method}</div>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100 text-[11px] font-bold">
                      {p.standard}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        p.relevance === "High"
                          ? "bg-rose-100 text-rose-700 border border-rose-200"
                          : "bg-amber-100 text-amber-700 border border-amber-200"
                      }`}
                    >
                      {p.relevance}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 max-w-xs leading-relaxed text-xs">
                    {p.requirements}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        p.status === "Approved"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-amber-50 text-amber-700 border border-amber-200"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          p.status === "Approved" ? "bg-emerald-500" : "bg-amber-500"
                        }`}
                      />
                      {p.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-slate-800 text-xs whitespace-nowrap">
                    {p.person}
                  </td>
                  <td className="py-3.5 px-3 text-center whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleTogglePartyStatus(p.id)}
                        className="px-2 py-1 rounded bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 text-[11px] font-semibold transition"
                      >
                        Review
                      </button>
                      <button
                        onClick={() => handleDeleteParty(p.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                        title="Remove"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 6. LINK TO FURTHER ISO MODULES (PRIME CLEAN CARDS) */}
      <div className="bg-white rounded-xl border border-slate-200/90 p-5 shadow-2xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Traceability & Module Integration
            </h3>
            <p className="text-xs text-slate-400">
              How Clause 4 outputs feed into Risks, Strategy and Process Management
            </p>
          </div>
          <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full">
            PDCA Alignment
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-50/60 border border-slate-200/80">
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200/70 font-bold text-[11px]">
                6.1
              </span>
              <h4 className="text-xs font-bold text-slate-900">Risk & Opportunity Management</h4>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Identified context issues and stakeholder needs feed directly into the 5x5 Risk Assessment Matrix.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50/60 border border-slate-200/80">
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200/70 font-bold text-[11px]">
                6.2
              </span>
              <h4 className="text-xs font-bold text-slate-900">Strategic Quality Objectives</h4>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Supports multi-year roadmap (2026–2030) and department-wise annual KPI target allocation.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50/60 border border-slate-200/80">
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200/70 font-bold text-[11px]">
                4.4
              </span>
              <h4 className="text-xs font-bold text-slate-900">Process Management & Mapping</h4>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Provides inputs for defining Core (COP), Support, and Management process boundaries and interactions.
            </p>
          </div>
        </div>
      </div>

      {/* ADD CONTEXT ISSUE MODAL */}
      {isAddIssueModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <form
            onSubmit={handleAddIssue}
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Add Context Issue (Clause 4.1)</h3>
              <button
                type="button"
                onClick={() => setIsAddIssueModalOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Issue Type</label>
                  <select
                    value={newIssue.type}
                    onChange={(e) => setNewIssue({ ...newIssue, type: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  >
                    <option value="internal">Internal Issue</option>
                    <option value="external">External Issue</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">ISO Standard</label>
                  <select
                    value={newIssue.standard}
                    onChange={(e) => setNewIssue({ ...newIssue, standard: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  >
                    {STANDARD_OPTIONS.filter((s) => s !== "All").map((std) => (
                      <option key={std} value={std}>
                        {std}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Issue Description *</label>
                <textarea
                  rows={2}
                  required
                  value={newIssue.text}
                  onChange={(e) => setNewIssue({ ...newIssue, text: e.target.value })}
                  placeholder="Describe internal or external factor..."
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Status</label>
                  <select
                    value={newIssue.status}
                    onChange={(e) => setNewIssue({ ...newIssue, status: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  >
                    <option value="Active">Active</option>
                    <option value="Approved">Approved</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Clause Point</label>
                  <input
                    type="text"
                    value={newIssue.clause}
                    onChange={(e) => setNewIssue({ ...newIssue, clause: e.target.value })}
                    placeholder="e.g. 4.1 / 6.1"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Optimization / Review Note</label>
                <input
                  type="text"
                  value={newIssue.reviewNote}
                  onChange={(e) => setNewIssue({ ...newIssue, reviewNote: e.target.value })}
                  placeholder="Action or review comment"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsAddIssueModalOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-xs font-bold bg-blue-600 text-white hover:bg-blue-700"
              >
                Save Issue
              </button>
            </div>
          </form>
        </div>
      )}

      {/* REVIEW CONTEXT ISSUE MODAL */}
      {reviewingIssue && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <form
            onSubmit={handleSaveIssueReview}
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[11px] font-bold text-blue-600">{reviewingIssue.id}</span>
                <h3 className="text-base font-bold text-slate-900">Review for Optimization</h3>
              </div>
              <button
                type="button"
                onClick={() => setReviewingIssue(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 font-medium text-slate-800">
                {reviewingIssue.text}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">ISO Standard</label>
                  <select
                    value={reviewingIssue.standard}
                    onChange={(e) =>
                      setReviewingIssue({ ...reviewingIssue, standard: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  >
                    {STANDARD_OPTIONS.filter((s) => s !== "All").map((std) => (
                      <option key={std} value={std}>
                        {std}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Status</label>
                  <select
                    value={reviewingIssue.status}
                    onChange={(e) =>
                      setReviewingIssue({ ...reviewingIssue, status: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  >
                    <option value="Active">Active</option>
                    <option value="Approved">Approved</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Optimization / Audit Review Note</label>
                <textarea
                  rows={3}
                  value={reviewingIssue.reviewNote}
                  onChange={(e) =>
                    setReviewingIssue({ ...reviewingIssue, reviewNote: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setReviewingIssue(null)}
                className="px-4 py-2 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 inline-flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Save Review</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ADD INTERESTED PARTY MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Add New Interested Party</h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddParty} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Interested Party / Stakeholder Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Export Buyers, Financial Auditor"
                  value={newParty.party}
                  onChange={(e) => setNewParty({ ...newParty, party: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={newParty.category}
                    onChange={(e) => setNewParty({ ...newParty, category: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 outline-none"
                  >
                    <option value="Customer">Customer</option>
                    <option value="Internal">Internal</option>
                    <option value="External">External</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">ISO Standard</label>
                  <select
                    value={newParty.standard}
                    onChange={(e) => setNewParty({ ...newParty, standard: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 outline-none"
                  >
                    {STANDARD_OPTIONS.filter((s) => s !== "All").map((std) => (
                      <option key={std} value={std}>
                        {std}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Relevance</label>
                  <select
                    value={newParty.relevance}
                    onChange={(e) => setNewParty({ ...newParty, relevance: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 outline-none"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Key Requirements / Expectations *
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="e.g. Compliance with statutory ISO standards..."
                  value={newParty.requirements}
                  onChange={(e) => setNewParty({ ...newParty, requirements: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Communication Method</label>
                  <input
                    type="text"
                    placeholder="e.g. Official Email, Portal"
                    value={newParty.method}
                    onChange={(e) => setNewParty({ ...newParty, method: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Responsible Person</label>
                  <input
                    type="text"
                    placeholder="e.g. Quality Manager"
                    value={newParty.person}
                    onChange={(e) => setNewParty({ ...newParty, person: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm"
                >
                  Save Stakeholder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
