import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  ChevronDown,
  ChevronUp,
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
import api from "../../utils/api";
import {
  getCachedOrgSettings,
  setCachedOrgSettings,
} from "../../utils/orgSettingsCache";
import {
  SidebarBrandSkeleton,
  SidebarSiteSkeleton,
} from "../../components/Shared/Skeleton";

const CLIENT_WORKSPACES = [
  {
    id: "site-01",
    name: "Heidelberg Materials",
    short: "H",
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

  const { data: settingsData, isLoading: settingsLoading } = useQuery({
    queryKey: ["organizationSettings"],
    queryFn: async () => {
      const res = await api.get("/api/admin/settings");
      setCachedOrgSettings(res.data.settings);
      return res.data.settings;
    },
    initialData: () => getCachedOrgSettings() || undefined,
    staleTime: 60 * 1000,
  });

  const workspaceSites = settingsData
    ? settingsData.sites && settingsData.sites.length > 0
      ? settingsData.sites.map((s) => ({
          id: s.siteId || s.id,
          name: s.name,
          short: s.short || s.name?.charAt(0)?.toUpperCase() || "H",
          siteNo: s.siteNo || "Site No: 01",
          sitesSummary: s.sitesSummary || "1 site",
          standards: s.standards || settingsData.activeStandards || ["ISO 9001"],
        }))
      : [
          {
            id: "site-01",
            name: settingsData.companyName || "Organization",
            short:
              (settingsData.companyName || "O").trim().charAt(0).toUpperCase(),
            siteNo: "Site No: 01",
            sitesSummary: "1 site",
            standards: settingsData.activeStandards || ["ISO 9001"],
          },
        ]
    : [];

  const [siteMenuOpen, setSiteMenuOpen] = useState(false);
  const navScrollRef = useRef(null);
  const trackRef = useRef(null);
  const [isDraggingThumb, setIsDraggingThumb] = useState(false);
  const [scrollState, setScrollState] = useState({
    hasOverflow: false,
    thumbHeightPct: 45,
    thumbTopPct: 0,
    isAtTop: true,
    isAtBottom: false,
  });

  const updateScrollState = () => {
    const el = navScrollRef.current;
    if (!el) return;
    const { scrollTop, scrollHeight, clientHeight } = el;
    const maxScroll = Math.max(0, scrollHeight - clientHeight);
    const hasOverflow = maxScroll > 4;
    if (!hasOverflow) {
      setScrollState((prev) =>
        prev.hasOverflow
          ? {
              hasOverflow: false,
              thumbHeightPct: 100,
              thumbTopPct: 0,
              isAtTop: true,
              isAtBottom: true,
            }
          : prev
      );
      return;
    }

    const rawHeightPct = (clientHeight / scrollHeight) * 100;
    const thumbHeightPct = Math.min(82, Math.max(24, rawHeightPct));
    const availablePct = 100 - thumbHeightPct;
    const thumbTopPct = (scrollTop / maxScroll) * availablePct;

    setScrollState({
      hasOverflow: true,
      thumbHeightPct,
      thumbTopPct,
      isAtTop: scrollTop <= 2,
      isAtBottom: scrollTop >= maxScroll - 2,
    });
  };

  useEffect(() => {
    updateScrollState();
    const el = navScrollRef.current;
    if (!el) return;

    const resizeObserver = new ResizeObserver(() => {
      updateScrollState();
    });
    resizeObserver.observe(el);
    window.addEventListener("resize", updateScrollState);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateScrollState);
    };
  }, [location.pathname]);

  const handleThumbPointerDown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const el = navScrollRef.current;
    const track = trackRef.current;
    if (!el || !track) return;

    const startY = e.clientY;
    const startScrollTop = el.scrollTop;
    const maxScroll = el.scrollHeight - el.clientHeight;
    const usableTrackPx = track.clientHeight * (1 - scrollState.thumbHeightPct / 100);
    if (maxScroll <= 0 || usableTrackPx <= 0) return;

    setIsDraggingThumb(true);

    const onPointerMove = (moveEvent) => {
      const deltaY = moveEvent.clientY - startY;
      el.scrollTop = startScrollTop + (deltaY / usableTrackPx) * maxScroll;
    };

    const onPointerUp = () => {
      setIsDraggingThumb(false);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  };

  const handleTrackClick = (e) => {
    if (e.target !== trackRef.current) return;
    const el = navScrollRef.current;
    const track = trackRef.current;
    if (!el || !track) return;

    const rect = track.getBoundingClientRect();
    const clickRatio = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    const maxScroll = el.scrollHeight - el.clientHeight;
    el.scrollTo({ top: clickRatio * maxScroll, behavior: "smooth" });
  };

  const nudgeScroll = (delta) => {
    navScrollRef.current?.scrollBy({ top: delta, behavior: "smooth" });
  };
  const [selectedSite, setSelectedSite] = useState(() => {
    const cached = getCachedOrgSettings();
    if (cached?.sites?.length > 0) {
      const first = cached.sites[0];
      return {
        id: first.siteId || first.id || "site-01",
        name: first.name || cached.companyName,
        short: first.short || (cached.companyName || "O").charAt(0).toUpperCase(),
        siteNo: first.siteNo || "Site No: 01",
        sitesSummary: first.sitesSummary || "1 site",
        standards: first.standards || cached.activeStandards || ["ISO 9001"],
      };
    }
    return null;
  });

  useEffect(() => {
    if (workspaceSites.length > 0) {
      setSelectedSite((prev) => {
        const matched = prev
          ? workspaceSites.find((s) => s.id === prev.id)
          : null;
        const nextSite = matched || workspaceSites[0];
        localStorage.setItem("activeWorkspaceSite", JSON.stringify(nextSite));
        return nextSite;
      });
    }
  }, [settingsData]);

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
        className={`flex items-center gap-2.5 px-3 py-2 rounded-xl transition-all duration-150 ${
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
    <aside className="w-[272px] lg:w-[248px] xl:w-[264px] h-screen bg-[#0d1526] text-slate-300 flex flex-col border-r border-slate-800/90 select-none">
      {/* Top Brand Header (AS Prime / DAS M360 style) */}
      <div className="px-3.5 py-4 border-b border-slate-800/80 flex items-center justify-between gap-2">
        {settingsLoading || !settingsData ? (
          <SidebarBrandSkeleton />
        ) : (
          <div
            onClick={() => {
              navigate("/admin/dashboard");
              if (closeSidebar) closeSidebar();
            }}
            className="flex items-center gap-3 cursor-pointer group min-w-0"
          >
            <div className="w-[84px] h-11 rounded-xl bg-white px-2 py-1.5 shadow-md ring-1 ring-white/20 flex items-center justify-center shrink-0 overflow-hidden group-hover:ring-sky-400/70 transition">
              <img
                src={settingsData?.logoUrl || appLogo}
                alt={settingsData?.brandTitle || "DAS M360"}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="leading-none min-w-0">
              <div className="text-[17px] font-bold tracking-tight text-white truncate">
                {settingsData?.brandTitle || "DAS M360"}
              </div>
              <div className="text-[8px] font-semibold tracking-[0.09em] text-slate-400 uppercase mt-1 truncate">
                {settingsData?.brandSubtitle || "MANAGEMENT SYSTEM ERP"}
              </div>
            </div>
          </div>
        )}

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
        {!selectedSite ? (
          <SidebarSiteSkeleton />
        ) : (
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
        )}

        {siteMenuOpen && selectedSite && (
          <div className="absolute left-3 right-3 mt-1.5 bg-[#152238] border border-slate-700 rounded-xl shadow-2xl py-1 z-30">
            {workspaceSites.map((site) => {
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

      {/* Scrollable Navigation Sections + Always-Visible Custom Draggable Scrollbar */}
      <div className="flex-1 min-h-0 flex relative">
        <div
          ref={navScrollRef}
          onScroll={updateScrollState}
          className="flex-1 min-h-0 overflow-y-auto px-2.5 py-2 space-y-0.5 sidebar-scroll-hidden"
        >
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

        {scrollState.hasOverflow && (
          <div className="w-[20px] shrink-0 bg-[#09101f] border-l border-slate-700/80 flex flex-col items-center py-1.5 px-[2px] select-none">
            <button
              type="button"
              aria-label="Scroll menu up"
              onClick={() => nudgeScroll(-130)}
              disabled={scrollState.isAtTop}
              className={`w-4 h-4 rounded flex items-center justify-center transition ${
                scrollState.isAtTop
                  ? "text-slate-600 cursor-default"
                  : "text-sky-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <ChevronUp className="w-3.5 h-3.5" />
            </button>

            <div
              ref={trackRef}
              onClick={handleTrackClick}
              className="flex-1 w-full my-1.5 relative flex justify-center cursor-pointer"
            >
              <div className="w-[10px] h-full rounded-full bg-slate-800/90 border border-slate-700/70 pointer-events-none" />

              <div
                role="scrollbar"
                aria-label="Sidebar menu scroll handle"
                onClick={(e) => e.stopPropagation()}
                onPointerDown={handleThumbPointerDown}
                style={{
                  height: `${scrollState.thumbHeightPct}%`,
                  top: `${scrollState.thumbTopPct}%`,
                }}
                className={`absolute left-1/2 -translate-x-1/2 w-[12px] rounded-full border border-sky-200/50 flex flex-col items-center justify-center gap-[2.5px] touch-none transition-colors ${
                  isDraggingThumb
                    ? "bg-gradient-to-b from-sky-300 via-blue-400 to-blue-600 cursor-grabbing shadow-[0_0_12px_rgba(56,189,248,0.65)]"
                    : "bg-gradient-to-b from-sky-400 via-blue-500 to-blue-700 hover:from-sky-300 hover:to-blue-500 cursor-grab shadow-[0_0_8px_rgba(59,130,246,0.45)]"
                }`}
              >
                <span className="w-1.5 h-[1.5px] rounded-full bg-white/85 pointer-events-none" />
                <span className="w-1.5 h-[1.5px] rounded-full bg-white/85 pointer-events-none" />
                <span className="w-1.5 h-[1.5px] rounded-full bg-white/85 pointer-events-none" />
              </div>
            </div>

            <button
              type="button"
              aria-label="Scroll menu down"
              onClick={() => nudgeScroll(130)}
              disabled={scrollState.isAtBottom}
              className={`w-4 h-4 rounded flex items-center justify-center transition ${
                scrollState.isAtBottom
                  ? "text-slate-600 cursor-default"
                  : "text-sky-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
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
