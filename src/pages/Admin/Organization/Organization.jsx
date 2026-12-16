import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
  ClipboardCheck,
  X,
} from "lucide-react";
import { toast } from "react-hot-toast";
import StatCard from "../../../components/StatCard";
import api from "../../../utils/api";
import {
  StatCardsSkeleton,
  SectionGridSkeleton,
  TableSkeleton,
} from "../../../components/Shared/Skeleton";

const STANDARD_OPTIONS = [
  "All",
  "ISO 9001",
  "ISO 14001",
  "ISO 45001",
  "ISO 27001",
  "ISO 22000",
];

export default function Organization() {
  const queryClient = useQueryClient();
  const [issueSearch, setIssueSearch] = useState("");
  const [issueStatusFilter, setIssueStatusFilter] = useState("All");
  const [issueStdFilter, setIssueStdFilter] = useState("All");

  const [isAddIssueModalOpen, setIsAddIssueModalOpen] = useState(false);
  const [newIssue, setNewIssue] = useState({
    bucket: "internal",
    text: "",
    standard: "ISO 9001",
    clause: "4.1",
    status: "Active",
    reviewNote: "",
  });
  const [reviewingIssue, setReviewingIssue] = useState(null);

  const [isSwotModalOpen, setIsSwotModalOpen] = useState(false);
  const [swotDraft, setSwotDraft] = useState({
    strengths: "",
    weaknesses: "",
    opportunities: "",
    threats: "",
  });

  const [searchTerm, setSearchTerm] = useState("");
  const [partyStatusFilter, setPartyStatusFilter] = useState("All");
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

  const { data, isLoading } = useQuery({
    queryKey: ["organizationContext"],
    queryFn: async () => {
      const res = await api.get("/api/admin/organization");
      return res.data;
    },
    staleTime: 0,
    refetchOnMount: "always",
  });

  const internalIssues = data?.internalIssues || [];
  const externalIssues = data?.externalIssues || [];
  const swot = data?.swot || {
    strengths: [],
    weaknesses: [],
    opportunities: [],
    threats: [],
  };
  const pestel = data?.pestel || [];
  const partiesList = data?.parties || [];

  const createIssueMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await api.post("/api/admin/organization/issues", payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organizationContext"] });
      setIsAddIssueModalOpen(false);
      setNewIssue({
        bucket: "internal",
        text: "",
        standard: "ISO 9001",
        clause: "4.1",
        status: "Active",
        reviewNote: "",
      });
      toast.success("Context issue added");
    },
    onError: () => toast.error("Failed to add context issue"),
  });

  const updateIssueMutation = useMutation({
    mutationFn: async ({ id, payload }) => {
      const res = await api.put(
        `/api/admin/organization/issues/${id}`,
        payload
      );
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organizationContext"] });
      setReviewingIssue(null);
      toast.success("Context issue review updated");
    },
    onError: () => toast.error("Failed to update issue"),
  });

  const deleteIssueMutation = useMutation({
    mutationFn: async (id) => {
      await api.delete(`/api/admin/organization/issues/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organizationContext"] });
      setReviewingIssue(null);
      toast.success("Context issue deleted");
    },
    onError: () => toast.error("Failed to delete issue"),
  });

  const updateSwotMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await api.put("/api/admin/organization/swot", {
        swot: payload,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organizationContext"] });
      setIsSwotModalOpen(false);
      toast.success("SWOT Matrix updated");
    },
    onError: () => toast.error("Failed to update SWOT"),
  });

  const createPartyMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await api.post("/api/admin/organization/parties", payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organizationContext"] });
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
    },
    onError: () => toast.error("Failed to add interested party"),
  });

  const updatePartyMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      const res = await api.put(`/api/admin/organization/parties/${id}`, {
        status,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organizationContext"] });
      toast.success("Stakeholder review status updated");
    },
  });

  const deletePartyMutation = useMutation({
    mutationFn: async (id) => {
      await api.delete(`/api/admin/organization/parties/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["organizationContext"] });
      toast.success("Party removed");
    },
  });

  const filterIssues = (list) =>
    list.filter((item) => {
      const q = issueSearch.toLowerCase();
      const matchesSearch =
        item.text.toLowerCase().includes(q) ||
        item.standard.toLowerCase().includes(q) ||
        (item.issueId || "").toLowerCase().includes(q);
      const matchesStatus =
        issueStatusFilter === "All" || item.status === issueStatusFilter;
      const matchesStd =
        issueStdFilter === "All" || item.standard === issueStdFilter;
      return matchesSearch && matchesStatus && matchesStd;
    });

  const filteredInternal = useMemo(
    () => filterIssues(internalIssues),
    [internalIssues, issueSearch, issueStatusFilter, issueStdFilter]
  );
  const filteredExternal = useMemo(
    () => filterIssues(externalIssues),
    [externalIssues, issueSearch, issueStatusFilter, issueStdFilter]
  );

  const filteredParties = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return partiesList.filter((p) => {
      const matchesSearch =
        p.party.toLowerCase().includes(q) ||
        p.requirements.toLowerCase().includes(q) ||
        (p.person || "").toLowerCase().includes(q) ||
        (p.standard || "").toLowerCase().includes(q);
      const matchesStatus =
        partyStatusFilter === "All" || p.status === partyStatusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [partiesList, searchTerm, partyStatusFilter]);

  const approvedCount =
    internalIssues.filter((i) => i.status === "Approved").length +
    externalIssues.filter((i) => i.status === "Approved").length;

  const openSwotModal = () => {
    setSwotDraft({
      strengths: (swot.strengths || []).join("\n"),
      weaknesses: (swot.weaknesses || []).join("\n"),
      opportunities: (swot.opportunities || []).join("\n"),
      threats: (swot.threats || []).join("\n"),
    });
    setIsSwotModalOpen(true);
  };

  const handleSaveSwot = (e) => {
    e.preventDefault();
    const parseLines = (str) =>
      str
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
    updateSwotMutation.mutate({
      strengths: parseLines(swotDraft.strengths),
      weaknesses: parseLines(swotDraft.weaknesses),
      opportunities: parseLines(swotDraft.opportunities),
      threats: parseLines(swotDraft.threats),
    });
  };

  return (
    <div className="w-full space-y-5 pb-8 font-sans text-slate-800">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
            03 / PLAN · CLAUSES 4.1 &amp; 4.2
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-0.5">
            Context of the Organization
          </h1>
          <p className="text-xs sm:text-[13px] text-slate-500 mt-1">
            Analyze internal &amp; external organizational factors mapped by ISO standards, review for optimization, and manage interested parties.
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

      {isLoading ? (
        <div className="space-y-5">
          <StatCardsSkeleton count={4} />
          <SectionGridSkeleton cols={2} rows={1} />
          <TableSkeleton rows={5} cols={6} />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            <StatCard
              title="Internal issues"
              value={String(internalIssues.length).padStart(2, "0")}
              subtitle="Strengths & weaknesses."
              icon={Bell}
              tone="blue"
            />
            <StatCard
              title="External issues"
              value={String(externalIssues.length).padStart(2, "0")}
              subtitle="Opportunities & threats."
              icon={Globe2}
              tone="amber"
            />
            <StatCard
              title="Stakeholders"
              value={String(partiesList.length).padStart(2, "0")}
              subtitle="Interested parties."
              icon={Users}
              tone="purple"
            />
            <StatCard
              title="Reviewed & approved"
              value={`${approvedCount}/${
                internalIssues.length + externalIssues.length
              }`}
              subtitle="Clause 4.1 & 4.2 compliant."
              icon={ShieldCheck}
              tone="emerald"
            />
          </div>

          <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200/80 font-bold text-[11px]">
                  4.1
                </span>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Internal &amp; External Issues Analysis
                  </h2>
                  <p className="text-xs text-slate-400">
                    ISO standard-mapped points · Add &amp; review for optimization
                  </p>
                </div>
              </div>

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
                  onClick={() => {
                    setIssueSearch("");
                    setIssueStatusFilter("All");
                    setIssueStdFilter("All");
                  }}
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
              <div className="p-4 rounded-xl bg-slate-50/60 border border-slate-200/80">
                <div className="flex items-center justify-between mb-3.5">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-200/70 flex items-center justify-center">
                      <Building2 className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-slate-900">
                        Internal Issues
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        Organizational factors &amp; capabilities
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                    {filteredInternal.length} Items
                  </span>
                </div>

                <ul className="space-y-2.5">
                  {filteredInternal.map((issue) => (
                    <li
                      key={issue._id}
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
                                issue.status === "Approved"
                                  ? "bg-emerald-500"
                                  : "bg-amber-500"
                              }`}
                            />
                            {issue.status}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setReviewingIssue({ ...issue })}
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

              <div className="p-4 rounded-xl bg-slate-50/60 border border-slate-200/80">
                <div className="flex items-center justify-between mb-3.5">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 border border-amber-200/70 flex items-center justify-center">
                      <Globe2 className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-slate-900">
                        External Issues
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        Market, regulatory &amp; environmental factors
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                    {filteredExternal.length} Items
                  </span>
                </div>

                <ul className="space-y-2.5">
                  {filteredExternal.map((issue) => (
                    <li
                      key={issue._id}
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
                                issue.status === "Approved"
                                  ? "bg-emerald-500"
                                  : "bg-amber-500"
                              }`}
                            />
                            {issue.status}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setReviewingIssue({ ...issue })}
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

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden flex flex-col">
              <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    SWOT Matrix
                  </h2>
                  <p className="text-xs text-slate-400">
                    Internal strengths/weaknesses and external opportunities/threats
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openSwotModal}
                  className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit Matrix
                </button>
              </div>

              <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5 flex-1">
                <div className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/80">
                  <div className="flex items-center gap-2 mb-2.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-600" />
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                      Strengths
                    </h4>
                  </div>
                  <ul className="space-y-1.5">
                    {(swot.strengths || []).map((item, i) => (
                      <li
                        key={i}
                        className="text-xs text-slate-600 flex items-start gap-2"
                      >
                        <span className="text-emerald-600 font-bold">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/80">
                  <div className="flex items-center gap-2 mb-2.5">
                    <span className="w-2 h-2 rounded-full bg-rose-600" />
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                      Weaknesses
                    </h4>
                  </div>
                  <ul className="space-y-1.5">
                    {(swot.weaknesses || []).map((item, i) => (
                      <li
                        key={i}
                        className="text-xs text-slate-600 flex items-start gap-2"
                      >
                        <span className="text-rose-600 font-bold">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/80">
                  <div className="flex items-center gap-2 mb-2.5">
                    <span className="w-2 h-2 rounded-full bg-blue-600" />
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                      Opportunities
                    </h4>
                  </div>
                  <ul className="space-y-1.5">
                    {(swot.opportunities || []).map((item, i) => (
                      <li
                        key={i}
                        className="text-xs text-slate-600 flex items-start gap-2"
                      >
                        <span className="text-blue-600 font-bold">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/80">
                  <div className="flex items-center gap-2 mb-2.5">
                    <span className="w-2 h-2 rounded-full bg-amber-600" />
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                      Threats
                    </h4>
                  </div>
                  <ul className="space-y-1.5">
                    {(swot.threats || []).map((item, i) => (
                      <li
                        key={i}
                        className="text-xs text-slate-600 flex items-start gap-2"
                      >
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
                  <h2 className="text-sm font-bold text-slate-900">
                    PESTEL Analysis
                  </h2>
                  <p className="text-xs text-slate-400">
                    Macro-environmental scanning indicators
                  </p>
                </div>
                <span className="text-[11px] font-medium text-slate-400">
                  6 Pillars
                </span>
              </div>

              <div className="p-4 space-y-2.5 flex-1 overflow-y-auto">
                {pestel.map((p) => (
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
                      <h4 className="text-xs font-bold text-slate-900">
                        {p.name}
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                        {p.points}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200/90 shadow-2xs overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200/80 font-bold text-[11px]">
                  4.2
                </span>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Interested Parties &amp; Requirements
                  </h2>
                  <p className="text-xs text-slate-400">
                    Stakeholder expectations &amp; communication channels
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search stakeholders..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 w-44"
                  />
                </div>
                <select
                  value={partyStatusFilter}
                  onChange={(e) => setPartyStatusFilter(e.target.value)}
                  className="px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 font-medium"
                >
                  <option value="All">All Status</option>
                  <option value="Active">Active</option>
                  <option value="Approved">Approved</option>
                </select>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(true)}
                  className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Party</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="px-4 py-3">Interested Party</th>
                    <th className="px-4 py-3">Category / ISO</th>
                    <th className="px-4 py-3">Requirements &amp; Expectations</th>
                    <th className="px-4 py-3">Monitoring Method</th>
                    <th className="px-4 py-3">Owner</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredParties.map((p) => (
                    <tr key={p._id} className="hover:bg-slate-50/70 transition">
                      <td className="px-4 py-3.5 font-bold text-slate-900">
                        {p.party}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold text-[10px]">
                          {p.category}
                        </span>
                        <span className="block text-[10px] text-blue-600 font-bold mt-0.5">
                          {p.standard}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 max-w-xs text-slate-700">
                        {p.requirements}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">{p.method}</td>
                      <td className="px-4 py-3.5 font-medium text-slate-800">
                        {p.person}
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() =>
                            updatePartyMutation.mutate({
                              id: p._id,
                              status:
                                p.status === "Approved" ? "Active" : "Approved",
                            })
                          }
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            p.status === "Approved"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-amber-50 text-amber-700 border-amber-200"
                          }`}
                        >
                          {p.status}
                        </button>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Remove "${p.party}"?`)) {
                              deletePartyMutation.mutate(p._id);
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
        </>
      )}

      {isAddIssueModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          onClick={() => setIsAddIssueModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                Add Context Issue (Clause 4.1)
              </h3>
              <button
                type="button"
                onClick={() => setIsAddIssueModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                createIssueMutation.mutate(newIssue);
              }}
              className="space-y-3 mt-4 text-xs"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Type
                  </label>
                  <select
                    value={newIssue.bucket}
                    onChange={(e) =>
                      setNewIssue({ ...newIssue, bucket: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  >
                    <option value="internal">Internal Issue</option>
                    <option value="external">External Issue</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    ISO Standard
                  </label>
                  <select
                    value={newIssue.standard}
                    onChange={(e) =>
                      setNewIssue({ ...newIssue, standard: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  >
                    {STANDARD_OPTIONS.filter((s) => s !== "All").map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Issue Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={newIssue.text}
                  onChange={(e) =>
                    setNewIssue({ ...newIssue, text: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddIssueModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createIssueMutation.isPending}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold"
                >
                  Save Issue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {reviewingIssue && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          onClick={() => setReviewingIssue(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                Review Context Issue
              </h3>
              <button
                type="button"
                onClick={() => setReviewingIssue(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateIssueMutation.mutate({
                  id: reviewingIssue._id,
                  payload: {
                    status: reviewingIssue.status,
                    standard: reviewingIssue.standard,
                    reviewNote: reviewingIssue.reviewNote,
                  },
                });
              }}
              className="space-y-3 mt-4 text-xs"
            >
              <p className="font-semibold text-slate-800 bg-slate-50 p-3 rounded-lg">
                {reviewingIssue.text}
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Status
                  </label>
                  <select
                    value={reviewingIssue.status}
                    onChange={(e) =>
                      setReviewingIssue({
                        ...reviewingIssue,
                        status: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  >
                    <option value="Active">Active</option>
                    <option value="Approved">Approved</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Standard
                  </label>
                  <select
                    value={reviewingIssue.standard}
                    onChange={(e) =>
                      setReviewingIssue({
                        ...reviewingIssue,
                        standard: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  >
                    {STANDARD_OPTIONS.filter((s) => s !== "All").map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Review Note
                </label>
                <textarea
                  rows={2}
                  value={reviewingIssue.reviewNote || ""}
                  onChange={(e) =>
                    setReviewingIssue({
                      ...reviewingIssue,
                      reviewNote: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => deleteIssueMutation.mutate(reviewingIssue._id)}
                  className="px-3 py-2 text-rose-600 hover:bg-rose-50 rounded-lg font-bold"
                >
                  Delete
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setReviewingIssue(null)}
                    className="px-4 py-2 border border-slate-200 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold"
                  >
                    Save Review
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {isSwotModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          onClick={() => setIsSwotModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                Edit SWOT Matrix (One item per line)
              </h3>
              <button
                type="button"
                onClick={() => setIsSwotModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveSwot} className="space-y-3 mt-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-emerald-700 mb-1">
                    Strengths
                  </label>
                  <textarea
                    rows={4}
                    value={swotDraft.strengths}
                    onChange={(e) =>
                      setSwotDraft({ ...swotDraft, strengths: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-rose-700 mb-1">
                    Weaknesses
                  </label>
                  <textarea
                    rows={4}
                    value={swotDraft.weaknesses}
                    onChange={(e) =>
                      setSwotDraft({ ...swotDraft, weaknesses: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-blue-700 mb-1">
                    Opportunities
                  </label>
                  <textarea
                    rows={4}
                    value={swotDraft.opportunities}
                    onChange={(e) =>
                      setSwotDraft({
                        ...swotDraft,
                        opportunities: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-amber-700 mb-1">
                    Threats
                  </label>
                  <textarea
                    rows={4}
                    value={swotDraft.threats}
                    onChange={(e) =>
                      setSwotDraft({ ...swotDraft, threats: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsSwotModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold"
                >
                  Save Matrix
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
          onClick={() => setIsAddModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                Add Interested Party (Clause 4.2)
              </h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                createPartyMutation.mutate(newParty);
              }}
              className="space-y-3 mt-4 text-xs"
            >
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Party Name *
                </label>
                <input
                  type="text"
                  required
                  value={newParty.party}
                  onChange={(e) =>
                    setNewParty({ ...newParty, party: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Category
                  </label>
                  <select
                    value={newParty.category}
                    onChange={(e) =>
                      setNewParty({ ...newParty, category: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  >
                    <option value="Customer">Customer</option>
                    <option value="Internal">Internal</option>
                    <option value="External">External</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    ISO Standard
                  </label>
                  <select
                    value={newParty.standard}
                    onChange={(e) =>
                      setNewParty({ ...newParty, standard: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  >
                    {STANDARD_OPTIONS.filter((s) => s !== "All").map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Requirements *
                </label>
                <textarea
                  rows={2}
                  required
                  value={newParty.requirements}
                  onChange={(e) =>
                    setNewParty({ ...newParty, requirements: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Monitoring Method
                  </label>
                  <input
                    type="text"
                    value={newParty.method}
                    onChange={(e) =>
                      setNewParty({ ...newParty, method: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Responsible Person
                  </label>
                  <input
                    type="text"
                    value={newParty.person}
                    onChange={(e) =>
                      setNewParty({ ...newParty, person: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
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
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold"
                >
                  Save Party
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
