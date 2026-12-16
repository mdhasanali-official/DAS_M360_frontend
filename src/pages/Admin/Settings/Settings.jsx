import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Settings as SettingsIcon,
  Building,
  Lock,
  Save,
  CheckCircle2,
  Award,
  Upload,
} from "lucide-react";
import { toast } from "react-hot-toast";
import api from "../../../utils/api";
import { setCachedOrgSettings } from "../../../utils/orgSettingsCache";
import appLogo from "../../../assets/logo.jpeg";
import { SettingsSkeleton } from "../../../components/Shared/Skeleton";

const AVAILABLE_ISO_STANDARDS = [
  "ISO 9001",
  "ISO 14001",
  "ISO 45001",
  "ISO 22000",
  "ISO 27001",
  "ISO 13485",
  "ISO 50001",
];

export default function Settings() {
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const [companyProfile, setCompanyProfile] = useState(null);

  const { data: settingsData, isLoading } = useQuery({
    queryKey: ["settingsPage"],
    queryFn: async () => {
      const res = await api.get("/api/admin/settings");
      setCachedOrgSettings(res.data.settings);
      queryClient.setQueryData(["organizationSettings"], res.data.settings);
      return res.data.settings;
    },
    staleTime: 0,
    refetchOnMount: "always",
  });

  useEffect(() => {
    if (settingsData) {
      setCompanyProfile({
        companyName: settingsData.companyName || "Heidelberg Materials",
        brandTitle: settingsData.brandTitle || "DAS M360",
        brandSubtitle:
          settingsData.brandSubtitle || "MANAGEMENT SYSTEM ERP",
        logoUrl: settingsData.logoUrl || "",
        licenseNo: settingsData.licenseNo || "",
        scope: settingsData.scope || "",
        certificationBody:
          settingsData.certificationBody || "DAS Certification Group",
        standard: settingsData.standard || "ISO 9001:2015",
        initialDate: settingsData.initialDate || "2021-11-15",
        currentExpiry: settingsData.currentExpiry || "2027-11-14",
        nextAuditLabel:
          settingsData.nextAuditLabel || "November 2026 (Surveillance)",
        leadAuditorContact: settingsData.leadAuditorContact || "",
        address: settingsData.address || "",
        adminEmail: settingsData.adminEmail || "",
        activeStandards:
          settingsData.activeStandards && settingsData.activeStandards.length > 0
            ? settingsData.activeStandards
            : ["ISO 9001", "ISO 14001", "ISO 45001"],
      });
    }
  }, [settingsData]);

  const updateMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await api.put("/api/admin/settings", payload);
      return res.data;
    },
    onSuccess: (data) => {
      if (data?.settings) {
        setCachedOrgSettings(data.settings);
        queryClient.setQueryData(["organizationSettings"], data.settings);
        queryClient.setQueryData(["settingsPage"], data.settings);
      } else {
        queryClient.invalidateQueries({ queryKey: ["organizationSettings"] });
        queryClient.invalidateQueries({ queryKey: ["settingsPage"] });
      }
      setSavedSuccess(true);
      toast.success("Organization settings saved");
      setTimeout(() => setSavedSuccess(false), 3000);
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Failed to save settings");
    },
  });

  const logoMutation = useMutation({
    mutationFn: async (file) => {
      const formData = new FormData();
      formData.append("logo", file);
      const res = await api.post("/api/admin/settings/logo", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data;
    },
    onSuccess: (data) => {
      if (data?.settings) {
        setCachedOrgSettings(data.settings);
        queryClient.setQueryData(["organizationSettings"], data.settings);
        queryClient.setQueryData(["settingsPage"], data.settings);
      } else {
        queryClient.invalidateQueries({ queryKey: ["organizationSettings"] });
        queryClient.invalidateQueries({ queryKey: ["settingsPage"] });
      }
      setCompanyProfile((prev) => ({ ...prev, logoUrl: data.logoUrl }));
      toast.success("Company logo uploaded to Cloudinary");
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || "Logo upload failed");
    },
  });

  const handleSave = (e) => {
    e.preventDefault();
    updateMutation.mutate(companyProfile);
  };

  const handleLogoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    logoMutation.mutate(file);
    e.target.value = "";
  };

  const toggleIsoStandard = (std) => {
    setCompanyProfile((prev) => {
      const exists = prev.activeStandards.includes(std);
      if (exists && prev.activeStandards.length === 1) return prev;
      const next = exists
        ? prev.activeStandards.filter((s) => s !== std)
        : [...prev.activeStandards, std];
      return { ...prev, activeStandards: next };
    });
  };

  return (
    <div className="w-full space-y-5 pb-8 font-sans text-slate-800">
      <div className="w-full bg-gradient-to-r from-blue-700 via-blue-600 to-sky-500 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <span className="p-2 bg-white/20 backdrop-blur-md rounded-xl inline-flex text-white">
                <SettingsIcon className="w-6 h-6" />
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                System &amp; ISO Certificate Settings
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/20 text-white backdrop-blur-md border border-white/30 uppercase tracking-wider">
                Enterprise Setup
              </span>
            </div>
            <p className="text-blue-100 text-sm max-w-2xl leading-relaxed">
              Configure company certification credentials, logo branding, active ISO standards, surveillance audit schedule, and scope statement.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleSave}
              disabled={updateMutation.isPending || isLoading}
              className="flex items-center gap-2 px-4 py-2.5 bg-white text-blue-700 hover:bg-blue-50 rounded-xl text-xs font-bold transition shadow-sm active:scale-95 disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {updateMutation.isPending ? "Saving..." : "Save Configuration"}
            </button>
          </div>
        </div>
      </div>

      {savedSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          Settings successfully updated and saved in system registry!
        </div>
      )}

      {isLoading || !companyProfile ? (
        <SettingsSkeleton />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2 pb-3 border-b border-slate-100">
                <Building className="w-4 h-4 text-blue-600" />
                Certified Organization Profile (Clause 4.3 &amp; Certificate Scope)
              </h3>

              <form onSubmit={handleSave} className="space-y-4 text-xs">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-20 h-12 rounded-xl bg-white border border-slate-200 p-1.5 flex items-center justify-center shrink-0 overflow-hidden">
                      <img
                        src={companyProfile.logoUrl || appLogo}
                        alt="Company Logo"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div>
                      <p className="font-bold text-slate-800">
                        Organization Logo (Cloudinary)
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        PNG, JPG, WEBP or SVG up to 5MB. Appears in sidebar and login.
                      </p>
                    </div>
                  </div>
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/jpg,image/webp,image/svg+xml"
                      onChange={handleLogoChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={logoMutation.isPending}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition disabled:opacity-60"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      {logoMutation.isPending ? "Uploading..." : "Upload Logo"}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">
                      Certified Entity Name
                    </label>
                    <input
                      type="text"
                      value={companyProfile.companyName}
                      onChange={(e) =>
                        setCompanyProfile({
                          ...companyProfile,
                          companyName: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">
                      DAS Certificate Number
                    </label>
                    <input
                      type="text"
                      value={companyProfile.licenseNo}
                      onChange={(e) =>
                        setCompanyProfile({
                          ...companyProfile,
                          licenseNo: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-blue-700 font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">
                      System Brand Title
                    </label>
                    <input
                      type="text"
                      value={companyProfile.brandTitle}
                      onChange={(e) =>
                        setCompanyProfile({
                          ...companyProfile,
                          brandTitle: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">
                      System Subtitle
                    </label>
                    <input
                      type="text"
                      value={companyProfile.brandSubtitle}
                      onChange={(e) =>
                        setCompanyProfile({
                          ...companyProfile,
                          brandSubtitle: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1.5">
                    Active ISO Standards
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {AVAILABLE_ISO_STANDARDS.map((std) => {
                      const active =
                        companyProfile.activeStandards.includes(std);
                      return (
                        <button
                          key={std}
                          type="button"
                          onClick={() => toggleIsoStandard(std)}
                          className={`px-3 py-1.5 rounded-lg font-bold text-[11px] border transition ${
                            active
                              ? "bg-blue-600 text-white border-blue-600"
                              : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                          }`}
                        >
                          {std}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    Scope of Certification (As on Certificate)
                  </label>
                  <textarea
                    rows="3"
                    value={companyProfile.scope}
                    onChange={(e) =>
                      setCompanyProfile({
                        ...companyProfile,
                        scope: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 leading-relaxed"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">
                      Certification Body
                    </label>
                    <input
                      type="text"
                      value={companyProfile.certificationBody}
                      onChange={(e) =>
                        setCompanyProfile({
                          ...companyProfile,
                          certificationBody: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">
                      Primary Audited Standard
                    </label>
                    <input
                      type="text"
                      value={companyProfile.standard}
                      onChange={(e) =>
                        setCompanyProfile({
                          ...companyProfile,
                          standard: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 font-semibold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">
                      Initial Certification Date
                    </label>
                    <input
                      type="date"
                      value={companyProfile.initialDate}
                      onChange={(e) =>
                        setCompanyProfile({
                          ...companyProfile,
                          initialDate: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-semibold mb-1">
                      Current Expiry / Re-certification Date
                    </label>
                    <input
                      type="date"
                      value={companyProfile.currentExpiry}
                      onChange={(e) =>
                        setCompanyProfile({
                          ...companyProfile,
                          currentExpiry: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">
                    Factory / Office Physical Address
                  </label>
                  <input
                    type="text"
                    value={companyProfile.address}
                    onChange={(e) =>
                      setCompanyProfile({
                        ...companyProfile,
                        address: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
                  />
                </div>
              </form>
            </div>
          </div>

          <div className="space-y-5">
            <div className="bg-gradient-to-br from-slate-900 to-[#0b1329] p-5 rounded-xl text-white shadow-md border border-slate-800">
              <div className="flex items-center justify-between mb-3">
                <span className="p-2 bg-blue-500/20 text-sky-400 rounded-lg">
                  <Award className="w-5 h-5" />
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Active Certificate
                </span>
              </div>

              <h4 className="font-bold text-base text-white">
                {companyProfile.brandTitle} ERP
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                {companyProfile.standard} Management System
              </p>

              <div className="mt-4 pt-3 border-t border-slate-800 text-xs space-y-2">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">Next Audit:</span>
                  <span className="font-semibold text-white text-right">
                    {companyProfile.nextAuditLabel}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">Status:</span>
                  <span className="font-semibold text-emerald-400">
                    100% Audit Ready
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-400">Auditor Credentials:</span>
                  <span className="font-semibold text-sky-400">
                    Enabled (Inspection Mode)
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm text-xs space-y-3">
              <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-blue-600" />
                Auditor Access Controls
              </h4>
              <p className="text-slate-500 leading-relaxed">
                When external ISO auditors from{" "}
                {companyProfile.certificationBody} visit your premises, assign
                them an <code className="bg-slate-100 px-1 py-0.5 rounded text-blue-700 font-mono">ISO Auditor</code> account in User Management to inspect compliance records.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
