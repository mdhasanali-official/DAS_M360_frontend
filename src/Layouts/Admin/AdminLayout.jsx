import { useState, useEffect, useRef } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import AdminSidebar from "./AdminSidebar";
import api from "../../utils/api";
import {
  getCachedOrgSettings,
  setCachedOrgSettings,
  clearCachedOrgSettings,
} from "../../utils/orgSettingsCache";
import {
  Bell,
  Menu,
  LogOut,
  ChevronDown,
  ChevronRight,
  Shield,
  HelpCircle,
  Check,
} from "lucide-react";
import { toast } from "react-hot-toast";

const ROUTE_BREADCRUMBS = {
  "/admin": "Dashboard",
  "/admin/dashboard": "Dashboard",
  "/admin/organization": "Organization & Process Management",
  "/admin/process": "Organization & Process Management",
  "/admin/context": "Context of the Organization",
  "/admin/leadership": "Leadership",
  "/admin/planning": "Planning",
  "/admin/risks": "Risk & Opportunity Management",
  "/admin/resources": "Resource & Competency",
  "/admin/documents": "Document Control",
  "/admin/support": "Document Control",
  "/admin/operations": "Operations",
  "/admin/performance": "Performance Evaluation",
  "/admin/audits": "Internal Audit",
  "/admin/management-review": "Management Review",
  "/admin/improvement": "Improvement & CAR (PDCA)",
  "/admin/reports": "Reports & Analysis",
  "/admin/master-data": "Master Data",
  "/admin/users": "User Management",
  "/admin/tasks": "Task Management",
  "/admin/settings": "Settings",
};

const ISO_STANDARDS = [
  "ISO 9001",
  "ISO 14001",
  "ISO 45001",
  "ISO 27001",
  "ISO 22000",
  "ISO 13485",
  "ISO 50001",
];

const DEFAULT_IMS_STANDARDS = ["ISO 9001", "ISO 14001", "ISO 45001"];

const IMS_CLIENT_PRESETS = [
  { label: "Standard Manufacturing / Services", standards: ["ISO 9001", "ISO 14001", "ISO 45001"] },
  { label: "IT & Information Security", standards: ["ISO 9001", "ISO 27001"] },
  { label: "Food Safety & Environment", standards: ["ISO 9001", "ISO 22000", "ISO 14001"] },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const mainRef = useRef(null);

  const { data: settingsData } = useQuery({
    queryKey: ["organizationSettings"],
    queryFn: async () => {
      const res = await api.get("/api/admin/settings");
      setCachedOrgSettings(res.data.settings);
      return res.data.settings;
    },
    initialData: () => getCachedOrgSettings() || undefined,
    staleTime: 60 * 1000,
  });

  const standardsMutation = useMutation({
    mutationFn: async (activeStandards) => {
      const res = await api.put("/api/admin/settings", { activeStandards });
      return res.data;
    },
    onSuccess: (data) => {
      if (data?.settings) {
        setCachedOrgSettings(data.settings);
        queryClient.setQueryData(["organizationSettings"], data.settings);
      } else {
        queryClient.invalidateQueries({ queryKey: ["organizationSettings"] });
      }
    },
  });

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [isoMenuOpen, setIsoMenuOpen] = useState(false);
  const [selectedStandards, setSelectedStandards] = useState(() => {
    try {
      const saved = localStorage.getItem("activeImsStandards");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return DEFAULT_IMS_STANDARDS;
  });

  useEffect(() => {
    if (
      settingsData?.activeStandards &&
      Array.isArray(settingsData.activeStandards) &&
      settingsData.activeStandards.length > 0
    ) {
      setSelectedStandards(settingsData.activeStandards);
      localStorage.setItem(
        "activeImsStandards",
        JSON.stringify(settingsData.activeStandards)
      );
    }
  }, [settingsData]);

  useEffect(() => {
    const handleImsSync = (e) => {
      if (Array.isArray(e.detail) && e.detail.length > 0) {
        setSelectedStandards(e.detail);
      }
    };
    window.addEventListener("imsStandardsUpdated", handleImsSync);
    return () => window.removeEventListener("imsStandardsUpdated", handleImsSync);
  }, []);

  // পেজ পরিবর্তনের সাথে সাথে স্ক্রল সর্বদা একদম শুরুতে (Top) নিয়ে যাওয়ার ব্যবস্থা
  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    if (mainRef.current) {
      mainRef.current.scrollTop = 0;
    }

    // Dynamic Browser Tab Title
    const routeTitles = {
      "/admin/dashboard": "Dashboard | DAS M360 ERP",
      "/admin/organization": "Organization (Clause 4) | DAS M360 ERP",
      "/admin/context": "Context & Interested Parties | DAS M360 ERP",
      "/admin/leadership": "Leadership (Clause 5) | DAS M360 ERP",
      "/admin/planning": "Planning (Clause 6) | DAS M360 ERP",
      "/admin/process": "Organization & Process Management | DAS M360 ERP",
      "/admin/risks": "Risk Management | DAS M360 ERP",
      "/admin/support": "Support & Document Control | DAS M360 ERP",
      "/admin/resources": "Resource & Competency (Clause 7) | DAS M360 ERP",
      "/admin/documents": "Document Control (Clause 7.5) | DAS M360 ERP",
      "/admin/operations": "Operations (Clause 8) | DAS M360 ERP",
      "/admin/performance": "Performance Evaluation | DAS M360 ERP",
      "/admin/improvement": "Improvement (PDCA) | DAS M360 ERP",
      "/admin/audits": "Audit Management | DAS M360 ERP",
      "/admin/management-review": "Management Review (MRM) | DAS M360 ERP",
      "/admin/reports": "Reports & Analytics | DAS M360 ERP",
      "/admin/master-data": "Master Data | DAS M360 ERP",
      "/admin/users": "User Management | DAS M360 ERP",
      "/admin/tasks": "Task Management | DAS M360 ERP",
      "/admin/settings": "Settings | DAS M360 ERP",
    };
    document.title = routeTitles[location.pathname] || "DAS M360 ERP | Management System";
  }, [location.pathname]);

  const storedUser = localStorage.getItem("userInfo");
  let currentUser = {
    name: "Demo Administrator",
    role: "Organization Admin",
    email: "admin@dasm360.com",
  };
  if (storedUser) {
    try {
      const parsed = JSON.parse(storedUser);
      currentUser = {
        name: parsed.name || "Demo Administrator",
        role: parsed.role || "Organization Admin",
        email: parsed.email || "admin@dasm360.com",
      };
    } catch {
      // ignore
    }
  }

  const userInitials =
    currentUser.name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "DA";

  const currentPageLabel = ROUTE_BREADCRUMBS[location.pathname] || "Dashboard";

  const imsHeaderText = `IMS (${selectedStandards.join(", ")})`;

  const toggleStandard = (std) => {
    setSelectedStandards((prev) => {
      const exists = prev.includes(std);
      if (exists && prev.length === 1) return prev;
      const next = exists ? prev.filter((item) => item !== std) : [...prev, std];
      localStorage.setItem("activeImsStandards", JSON.stringify(next));
      standardsMutation.mutate(next);
      return next;
    });
  };

  const applyStandardsPreset = (standards) => {
    setSelectedStandards(standards);
    localStorage.setItem("activeImsStandards", JSON.stringify(standards));
    standardsMutation.mutate(standards);
    setIsoMenuOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("userToken");
    localStorage.removeItem("adminToken");
    localStorage.removeItem("userInfo");
    clearCachedOrgSettings();
    toast.success("Logged out");
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex text-slate-800 font-sans">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-slate-950/70 z-40 lg:hidden backdrop-blur-sm transition-opacity"
        />
      )}

      <div
        className={`fixed top-0 bottom-0 left-0 z-50 transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <AdminSidebar closeSidebar={() => setSidebarOpen(false)} />
      </div>

      <div className="flex-1 lg:pl-[248px] xl:pl-[264px] flex flex-col min-w-0 min-h-screen">
        <header className="sticky top-0 z-30 h-14 sm:h-16 bg-white border-b border-slate-200/80 px-3 sm:px-6 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <button
              type="button"
              aria-label="Open Navigation Menu"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-700 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200/80 rounded-lg transition shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <span className="sm:hidden text-xs font-bold text-slate-800 truncate">
              {currentPageLabel}
            </span>

            <nav className="hidden sm:flex items-center gap-2 text-[13px] min-w-0">
              <button
                type="button"
                onClick={() => navigate("/admin/dashboard")}
                className="text-slate-400 hover:text-slate-600 font-medium transition shrink-0"
              >
                Workspace
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
              <span className="text-slate-800 font-semibold truncate">
                {currentPageLabel}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsoMenuOpen((prev) => !prev);
                  setProfileDropdownOpen(false);
                }}
                className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-[11px] sm:text-xs font-semibold text-slate-700 transition shadow-2xs"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                <span className="sm:hidden whitespace-nowrap">
                  IMS ({selectedStandards.length})
                </span>
                <span className="hidden sm:inline truncate">{imsHeaderText}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              </button>

              {isoMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 sm:w-72 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 text-xs">
                  <div className="px-3 pb-1.5 mb-1 border-b border-slate-100">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Client Active Standards
                    </p>
                  </div>
                  <div className="px-1.5 space-y-0.5">
                    {ISO_STANDARDS.map((std) => {
                      const active = selectedStandards.includes(std);
                      return (
                        <button
                          key={std}
                          type="button"
                          onClick={() => toggleStandard(std)}
                          className={`w-full px-2.5 py-1.5 rounded-lg text-left flex items-center justify-between hover:bg-slate-50 transition ${
                            active ? "font-semibold text-slate-900" : "text-slate-600"
                          }`}
                        >
                          <span>{std}</span>
                          {active && (
                            <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="px-3 pt-2 mt-1.5 border-t border-slate-100">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Client Presets
                    </p>
                    <div className="space-y-1">
                      {IMS_CLIENT_PRESETS.map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => applyStandardsPreset(preset.standards)}
                          className="w-full px-2 py-1.5 rounded-lg text-left text-[11px] text-slate-700 hover:bg-slate-100 transition truncate"
                        >
                          IMS ({preset.standards.join(", ")})
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                toast("You have 5 unread audit & task alerts", { icon: "🔔" })
              }
              className="relative w-9 h-9 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 flex items-center justify-center text-slate-600 hover:text-slate-900 transition shadow-2xs"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-red-500" />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileDropdownOpen((prev) => !prev);
                  setIsoMenuOpen(false);
                }}
                className="flex items-center gap-1.5 p-1 rounded-lg hover:bg-slate-50 transition"
              >
                <div className="w-8 h-8 rounded-full bg-[#1e3a5f] text-white flex items-center justify-center font-bold text-xs shadow-2xs">
                  {userInitials}
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {profileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 text-xs text-slate-800">
                  <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50/50">
                    <p className="font-bold text-slate-900">{currentUser.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {currentUser.email}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setProfileDropdownOpen(false);
                      navigate("/admin/settings");
                    }}
                    className="w-full px-4 py-2 text-left text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                  >
                    <Shield className="w-4 h-4 text-blue-600" />
                    <span>Settings & Permissions</span>
                  </button>
                  <button
                    onClick={() => {
                      setProfileDropdownOpen(false);
                      toast("ISO Surveillance Hotline: +880 1700-000000", {
                        icon: "📞",
                      });
                    }}
                    className="w-full px-4 py-2 text-left text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                  >
                    <HelpCircle className="w-4 h-4 text-sky-500" />
                    <span>Audit Support</span>
                  </button>
                  <div className="border-t border-slate-100 my-1" />
                  <button
                    onClick={handleLogout}
                    className="w-full px-4 py-2 text-left text-red-600 hover:bg-red-50 flex items-center gap-2 font-medium"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Log Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main ref={mainRef} className="flex-1 p-3 sm:p-5 lg:p-6 overflow-x-hidden overflow-y-auto">
          <div className="max-w-[1680px] mx-auto w-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
