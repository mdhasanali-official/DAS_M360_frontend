import { useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  LayoutGrid,
  Building2,
  Network,
  ShieldCheck,
  Target,
  AlertTriangle,
  Users,
  FileText,
  Factory,
  TrendingUp,
  ClipboardCheck,
  Presentation,
  RefreshCw,
  FileBarChart2,
  Database,
  UserCog,
  MoreHorizontal,
  Check,
  X,
} from "lucide-react";

import appLogo from "../../assets/logo.jpeg";

const CLIENT_WORKSPACES = [
  {
    id: "site-01",
    name: "Northstar Services Ltd.",
    short: "N",
    siteNo: "Site No: 01",
    sitesSummary: "3 sites",
    standards: ["ISO 9001", "ISO 14001", "ISO 45001"],
  },
  {
    id: "site-02",
    name: "Apex Tech Solutions",
    short: "A",
    siteNo: "Site No: 02",
    sitesSummary: "2 sites",
    standards: ["ISO 9001", "ISO 27001"],
  },
  {
    id: "site-03",
    name: "FreshFood Agro Ltd.",
    short: "F",
    siteNo: "Site No: 03",
    sitesSummary: "Plant A",
    standards: ["ISO 9001", "ISO 22000", "ISO 14001"],
  },
];

const NAV_SECTIONS = [
  {
    title: "Foundation",
    isTitleCase: true,
    items: [
      { num: "01", to: "/admin/dashboard", label: "Dashboard", icon: LayoutGrid },
      {
        num: "02",
        to: "/admin/process",
        label: "Organization & Process Management",
        icon: Building2,
      },
    ],
  },
  {
    title: "PLAN · CLAUSES 4–6",
    items: [
      {
        num: "03",
        to: "/admin/context",
        label: "Context of the Organization",
        icon: Network,
      },
      { num: "04", to: "/admin/leadership", label: "Leadership", icon: ShieldCheck },
      { num: "05", to: "/admin/planning", label: "Planning", icon: Target },
      {
        num: "06",
        to: "/admin/risks",
        label: "Risk & Opportunity Management",
        icon: AlertTriangle,
      },
    ],
  },
  {
    title: "DO · CLAUSES 7–8",
    items: [
      {
        num: "07",
        to: "/admin/resources",
        label: "Resource & Competency",
        icon: Users,
      },
      { num: "08", to: "/admin/documents", label: "Document Control", icon: FileText },
      { num: "09", to: "/admin/operations", label: "Operations", icon: Factory },
    ],
  },
  {
    title: "CHECK · CLAUSE 9",
    items: [
      {
        num: "10",
        to: "/admin/performance",
        label: "Performance Evaluation",
        icon: TrendingUp,
      },
      { num: "11", to: "/admin/audits", label: "Internal Audit", icon: ClipboardCheck },
      {
        num: "12",
        to: "/admin/management-review",
        label: "Management Review",
        icon: Presentation,
      },
    ],
  },
  {
    title: "ACT · CLAUSE 10",
    items: [
      {
        num: "13",
        to: "/admin/improvement",
        label: "Improvement & CAR (PDCA)",
        icon: RefreshCw,
      },
    ],
  },
];

const SHADED_ADMIN_ITEMS = [
  { num: "14", to: "/admin/reports", label: "Reports & Analysis", icon: FileBarChart2 },
  { num: "15", to: "/admin/master-data", label: "Master Data", icon: Database },
  { num: "16", to: "/admin/users", label: "User Management", icon: UserCog },
];

export default function AdminSidebar({ closeSidebar }) {
  const location = useLocation();
  const navigate = useNavigate();

  const [siteMenuOpen, setSiteMenuOpen] = useState(false);
  const [selectedSite, setSelectedSite] = useState(() => {
    const saved = localStorage.getItem("activeWorkspaceSite");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return CLIENT_WORKSPACES[0];
      }
    }
    return CLIENT_WORKSPACES[0];
  });

  const storedUser = localStorage.getItem("userInfo");
  let currentUser = {
    name: "Demo Administrator",
    role: "Organization Admin",
  };
  if (storedUser) {
    try {
      const parsed = JSON.parse(storedUser);
      currentUser = {
        name: parsed.name || "Demo Administrator",
        role: parsed.role || "Organization Admin",
      };
    } catch {
      // ignore invalid localStorage json
    }
  }

  const initials = currentUser.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("") || "DA";

  const handleSelectSite = (site) => {
    setSelectedSite(site);
    localStorage.setItem("activeWorkspaceSite", JSON.stringify(site));
    const standards = site.standards || ["ISO 9001", "ISO 14001", "ISO 45001"];
    localStorage.setItem("activeImsStandards", JSON.stringify(standards));
    window.dispatchEvent(
      new CustomEvent("imsStandardsUpdated", { detail: standards })
    );
    setSiteMenuOpen(false);
  };

  const renderNavItem = (item) => {
    const Icon = item.icon;
    const isActive =
      location.pathname === item.to ||
      (item.to === "/admin/dashboard" && location.pathname === "/admin") ||
      (item.to === "/admin/process" && location.pathname === "/admin/organization") ||
      (item.to === "/admin/documents" && location.pathname === "/admin/support");

    return (
      <NavLink
        key={item.to}
        to={item.to}
        onClick={closeSidebar}
        className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-all duration-150 ${
          isActive
            ? "bg-[#253b61] text-white font-semibold shadow-sm border border-[#345182]/60"
            : "text-slate-300/90 hover:bg-slate-800/50 hover:text-white border border-transparent"
        }`}
      >
        <span
          className={`text-[11px] font-medium tabular-nums w-5 shrink-0 ${
            isActive ? "text-sky-200/80" : "text-slate-500"
          }`}
        >
          {item.num}
        </span>
        <Icon
          className={`w-[17px] h-[17px] shrink-0 ${
            isActive ? "text-white" : "text-slate-400"
          }`}
          strokeWidth={1.75}
        />
        <span className="text-[12.5px] leading-tight">{item.label}</span>
      </NavLink>
    );
  };

  return (
    <aside className="w-[272px] h-screen bg-[#0d1526] text-slate-300 flex flex-col border-r border-slate-800/90 select-none">
      {/* Top Brand Header (AS Prime / DAS M360 style) */}
      <div className="px-3.5 py-4 border-b border-slate-800/80 flex items-center justify-between gap-2">
        <div
          onClick={() => {
            navigate("/admin/dashboard");
            if (closeSidebar) closeSidebar();
          }}
          className="flex items-center gap-3 cursor-pointer group min-w-0"
        >
          <div className="w-[84px] h-11 rounded-xl bg-white px-2 py-1.5 shadow-md ring-1 ring-white/20 flex items-center justify-center shrink-0 overflow-hidden group-hover:ring-sky-400/70 transition">
            <img
              src={appLogo}
              alt="DAS M360"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="leading-none min-w-0">
            <div className="text-[17px] font-bold tracking-tight text-white truncate">
              DAS M360
            </div>
            <div className="text-[8.5px] font-semibold tracking-[0.12em] text-slate-400 uppercase mt-1 truncate">
              INTEGRATED MANAGEMENT
            </div>
          </div>
        </div>

        {closeSidebar && (
          <button
            onClick={closeSidebar}
            className="lg:hidden p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Company & Site No. Selector Card */}
      <div className="px-3 pt-3 pb-1 relative">
        <button
          type="button"
          onClick={() => setSiteMenuOpen((prev) => !prev)}
          className="w-full p-2.5 rounded-xl bg-[#131e33] hover:bg-[#18253e] border border-slate-700/60 flex items-center justify-between gap-2.5 text-left transition"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#22324d] border border-slate-600/50 flex items-center justify-center text-white font-bold text-sm shrink-0">
              {selectedSite.short}
            </div>
            <div className="min-w-0">
              <div className="text-[12.5px] font-semibold text-white truncate">
                {selectedSite.name}
              </div>
              <div className="text-[11px] text-slate-400 truncate mt-0.5">
                {selectedSite.siteNo} · {selectedSite.sitesSummary}
              </div>
            </div>
          </div>
          <ChevronDown
            className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
              siteMenuOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {siteMenuOpen && (
          <div className="absolute left-3 right-3 mt-1.5 bg-[#152238] border border-slate-700 rounded-xl shadow-2xl py-1 z-30">
            {CLIENT_WORKSPACES.map((site) => {
              const selected = site.id === selectedSite.id;
              return (
                <button
                  key={site.id}
                  type="button"
                  onClick={() => handleSelectSite(site)}
                  className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 text-xs hover:bg-slate-800/70 transition ${
                    selected ? "text-white font-semibold" : "text-slate-300"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate">{site.name}</div>
                    <div className="text-[10px] text-slate-400">
                      {site.siteNo} · {site.sitesSummary}
                    </div>
                  </div>
                  {selected && <Check className="w-3.5 h-3.5 text-sky-400 shrink-0" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Scrollable Navigation Sections */}
      <div className="flex-1 overflow-y-auto px-2.5 py-2 space-y-0.5 sidebar-scroll">
        {NAV_SECTIONS.map((section, idx) => (
          <div key={section.title} className={idx === 0 ? "pt-1" : "pt-3.5"}>
            <div
              className={
                section.isTitleCase
                  ? "px-3 pb-1.5 text-[11.5px] font-medium text-slate-400"
                  : "px-3 pb-1.5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400/90"
              }
            >
              {section.title}
            </div>
            <div className="space-y-0.5">{section.items.map(renderNavItem)}</div>
          </div>
        ))}
      </div>

      {/* Bottom Different Shade Section: 14. Reports & Analysis, 15. Master Data, 16. User Management */}
      <div className="bg-[#09101d] border-t border-slate-800/90 px-2.5 py-2 space-y-0.5">
        {SHADED_ADMIN_ITEMS.map(renderNavItem)}
      </div>

      {/* Bottom Environment Status & Admin Profile Footer */}
      <div className="bg-[#080d18] border-t border-slate-800/80 px-3.5 py-3">
        <div className="flex items-center gap-2 pb-2.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
          <span className="text-[10px] font-semibold tracking-[0.08em] text-slate-400 uppercase truncate">
            INTEGRATED MANAGEMENT SYSTEM
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#243b61] border border-slate-600/50 flex items-center justify-center text-white font-bold text-xs shrink-0">
              {initials}
            </div>
            <div className="min-w-0 leading-tight">
              <div className="text-[12.5px] font-semibold text-white truncate">
                {currentUser.name}
              </div>
              <div className="text-[11px] text-slate-400 truncate mt-0.5">
                {currentUser.role}
              </div>
            </div>
          </div>

          <button
            type="button"
            title="System Settings"
            onClick={() => {
              navigate("/admin/settings");
              if (closeSidebar) closeSidebar();
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/80 transition shrink-0"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
