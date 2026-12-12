"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import {
  approveWorker,
  bulkApproveWorkers,
  deleteWorker,
  rejectWorker,
  toggleCommunityVerified,
} from "@/app/actions/worker";
import {
  dismissEditLinkRequest,
  generateWorkerEditLink,
} from "@/app/actions/workerPortal";
import { AdminModuleTab, fetchAdminModuleTab } from "@/app/actions/adminModules";
import CategoryClient from "@/app/admin/categories/CategoryClient";
import LocalityClient from "@/app/admin/localities/LocalityClient";
import ReportsClient from "@/app/admin/reports/ReportsClient";
import StatusLegendTrigger from "@/components/StatusLegendTrigger";
import {
  IconCheck,
  IconClock,
  IconClose,
  IconCopy,
  IconDownload,
  IconEye,
  IconFlag,
  IconFolder,
  IconMail,
  IconPhone,
  IconPin,
  IconPlus,
  IconSearch,
  IconShieldCheck,
  IconUsers,
  IconWhatsApp,
} from "@/components/Icons";

type AdminTab = "workers" | AdminModuleTab;

interface EditLinkRequestItem {
  requestId: string;
  phone: string;
  createdAt: string;
  workerId: string;
  workerName: string;
  whatsappPhone: string;
  status: string;
  magicPath?: string;
}

export default function AdminClient({
  initialWorkers,
  metrics,
  initialEditRequests = [],
  moduleCounts = { categoriesCount: 0, localitiesCount: 0, openReportsCount: 0 },
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  initialWorkers: any[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  metrics: any;
  initialEditRequests?: EditLinkRequestItem[];
  moduleCounts?: {
    categoriesCount: number;
    localitiesCount: number;
    openReportsCount: number;
  };
}) {
  const [workers, setWorkers] = useState(initialWorkers);
  const [editRequests, setEditRequests] = useState<EditLinkRequestItem[]>(initialEditRequests);
  const [activeCount, setActiveCount] = useState(metrics.active);
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  // Single-page shell tab & JIT cached modules
  const [activeTab, setActiveTab] = useState<AdminTab>("workers");
  const [loadedModules, setLoadedModules] = useState<{
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    categories?: any[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    localities?: any[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    reports?: any[];
  }>({});
  const [loadingModule, setLoadingModule] = useState<AdminModuleTab | null>(null);

  // Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Magic Edit Link Modal State
  const [editLinkModal, setEditLinkModal] = useState<{
    workerName: string;
    phone: string;
    url: string;
  } | null>(null);
  const [editLinkClosing, setEditLinkClosing] = useState(false);

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://work-adda-cfwl.vercel.app";

  const closeEditLinkModal = () => {
    setEditLinkClosing(true);
    setTimeout(() => {
      setEditLinkModal(null);
      setEditLinkClosing(false);
    }, 180);
  };

  const showMessage = (msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(null), 3200);
  };

  const loadModule = useCallback(
    async (tab: AdminModuleTab, force = false) => {
      if (!force && loadedModules[tab]) return;
      setLoadingModule(tab);
      try {
        const data = await fetchAdminModuleTab(tab);
        setLoadedModules((prev) => ({ ...prev, [tab]: data }));
      } catch {
        showMessage(`Could not load ${tab}.`);
      } finally {
        setLoadingModule(null);
      }
    },
    [loadedModules]
  );

  const switchTab = useCallback(
    (tab: AdminTab) => {
      setActiveTab(tab);
      if (typeof window !== "undefined") {
        window.history.replaceState(null, "", `#${tab}`);
      }
      if (tab !== "workers") {
        void loadModule(tab);
      }
    },
    [loadModule]
  );

  useEffect(() => {
    const syncFromHash = () => {
      const h = window.location.hash.replace(/^#/, "");
      if (h === "categories" || h === "localities" || h === "reports" || h === "workers") {
        setActiveTab(h);
        if (h !== "workers") void loadModule(h);
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [loadModule]);

  const handleToggleTrust = (id: string, name: string, current: boolean) => {
    startTransition(async () => {
      try {
        await toggleCommunityVerified(id, !current);
        setWorkers((prev) =>
          prev.map((w) => (w.id === id ? { ...w, communityVerified: !current } : w))
        );
        showMessage(
          !current ? `${name} marked Community Trusted.` : `Removed Trusted badge from ${name}.`
        );
      } catch (err) {
        showMessage((err as Error)?.message || "Could not update trust badge.");
      }
    });
  };

  const handleApprove = (id: string, name: string) => {
    startTransition(async () => {
      try {
        await approveWorker(id);
        setWorkers((prev) =>
          prev.map((w) => (w.id === id ? { ...w, status: "APPROVED", mobileVerified: true } : w))
        );
        setActiveCount((prev: number) => prev + 1);
        showMessage(`Approved ${name}.`);
      } catch (err) {
        showMessage((err as Error)?.message || "Could not approve worker.");
      }
    });
  };

  const handleBulkApprovePending = () => {
    const pendingIds = workers.filter((w) => w.status === "PENDING").map((w) => w.id);
    if (pendingIds.length === 0) return;
    if (!confirm(`Approve all ${pendingIds.length} pending worker profiles?`)) return;

    startTransition(async () => {
      try {
        const res = await bulkApproveWorkers(pendingIds);
        setWorkers((prev) =>
          prev.map((w) =>
            pendingIds.includes(w.id)
              ? { ...w, status: "APPROVED", mobileVerified: true }
              : w
          )
        );
        setActiveCount((prev: number) => prev + (res.count || pendingIds.length));
        showMessage(`Approved ${res.count || pendingIds.length} pending workers.`);
      } catch (err) {
        showMessage((err as Error)?.message || "Could not bulk approve workers.");
      }
    });
  };

  const handleReject = (id: string, name: string) => {
    const wasApproved = workers.find((w) => w.id === id)?.status === "APPROVED";
    startTransition(async () => {
      try {
        await rejectWorker(id);
        setWorkers((prev) => prev.map((w) => (w.id === id ? { ...w, status: "REJECTED" } : w)));
        if (wasApproved) {
          setActiveCount((prev: number) => Math.max(0, prev - 1));
        }
        showMessage(`Rejected ${name}.`);
      } catch (err) {
        showMessage((err as Error)?.message || "Could not update worker status.");
      }
    });
  };

  const handleDelete = (id: string, name: string) => {
    if (!confirm(`Are you sure you want to permanently delete ${name}?`)) return;
    const wasApproved = workers.find((w) => w.id === id)?.status === "APPROVED";
    startTransition(async () => {
      try {
        await deleteWorker(id);
        setWorkers((prev) => prev.filter((w) => w.id !== id));
        if (wasApproved) {
          setActiveCount((prev: number) => Math.max(0, prev - 1));
        }
        showMessage(`Deleted ${name}.`);
      } catch (err) {
        showMessage((err as Error)?.message || "Could not delete worker.");
      }
    });
  };

  const handleGenerateEditLink = (id: string) => {
    startTransition(async () => {
      try {
        const res = await generateWorkerEditLink(id);
        if (res.success && res.path) {
          const fullUrl = `${origin}${res.path}`;
          setEditLinkClosing(false);
          setEditLinkModal({
            workerName: res.workerName || "Worker",
            phone: res.phone || "",
            url: fullUrl,
          });
        } else {
          showMessage(res.error || "Could not generate edit link.");
        }
      } catch (err) {
        showMessage((err as Error)?.message || "Could not generate edit link.");
      }
    });
  };

  const handleOpenEditRequestModal = async (req: EditLinkRequestItem) => {
    if (req.magicPath) {
      const fullUrl = `${origin}${req.magicPath}`;
      setEditLinkClosing(false);
      setEditLinkModal({
        workerName: req.workerName,
        phone: req.whatsappPhone,
        url: fullUrl,
      });
      if (navigator.clipboard) {
        try {
          await navigator.clipboard.writeText(fullUrl);
          showMessage(`Edit link copied & opened for ${req.workerName}.`);
        } catch {
          // User can copy manually inside modal
        }
      }
      return;
    }

    handleGenerateEditLink(req.workerId);
  };

  const handleMarkEditRequestSent = (req: EditLinkRequestItem) => {
    setEditRequests((prev) => prev.filter((r) => r.phone !== req.phone));
    showMessage(`Opened WhatsApp for ${req.workerName}.`);
    void dismissEditLinkRequest(req.phone).catch(() => {
      // Request stays clean on UI; next page load will resync if network dropped
    });
  };

  const handleDismissEditRequest = (phone: string) => {
    startTransition(async () => {
      try {
        await dismissEditLinkRequest(phone);
        setEditRequests((prev) => prev.filter((r) => r.phone !== phone));
        showMessage("Edit link request dismissed.");
      } catch (err) {
        showMessage((err as Error)?.message || "Could not dismiss request.");
      }
    });
  };

  // Derived State
  const filteredWorkers = useMemo(() => {
    return workers.filter((w) => {
      const matchesSearch =
        w.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        w.phone.includes(searchQuery) ||
        (w.fullNameTelugu && w.fullNameTelugu.includes(searchQuery));
      const matchesStatus = statusFilter === "ALL" || w.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [workers, searchQuery, statusFilter]);

  const pendingCount = workers.filter((w) => w.status === "PENDING").length;

  const handleExportCsv = () => {
    const header = [
      "Name",
      "Telugu Name",
      "Phone",
      "Status",
      "Area",
      "Categories",
      "Experience Years",
      "Views",
      "Calls",
      "WhatsApp",
    ];
    const escapeCell = (val: unknown) => {
      const s = String(val ?? "").replace(/"/g, '""');
      return `"${s}"`;
    };
    const rows = filteredWorkers.map((w) =>
      [
        w.fullName,
        w.fullNameTelugu || "",
        w.phone,
        w.status,
        w.locality?.nameEnglish || "Sircilla",
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (w.categories || []).map((c: any) => c.nameEnglish).join(" | "),
        w.experienceYears || 0,
        w.profileViews || 0,
        w.callClicks || 0,
        w.whatsappClicks || 0,
      ]
        .map(escapeCell)
        .join(",")
    );
    const csv = [header.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `work-adda-workers-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showMessage(`Exported ${filteredWorkers.length} workers to CSV.`);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {message && (
        <div className="fixed top-20 right-6 bg-[#0F172A] text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-[0_8px_24px_rgba(15,23,42,0.2)] z-50 animate-fade-in flex items-center gap-2 border border-white/10">
          <IconCheck className="w-4 h-4 text-[#059669]" />
          <span>{message}</span>
        </div>
      )}

      {/* Top Banner & Single-Page Module Switcher */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E8E3DA] shadow-[0_2px_8px_rgba(15,23,42,0.04)] space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight">
              Directory Operations
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">
              Zero-reload management across workers, trades, areas &amp; reports
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {activeTab !== "workers" && (
              <button
                type="button"
                onClick={() => void loadModule(activeTab, true)}
                className="bg-[#FBF9F5] hover:bg-[#E8E3DA] text-[#0F172A] border border-[#E8E3DA] px-3.5 py-2 rounded-xl text-xs font-bold transition"
              >
                Refresh Tab
              </button>
            )}
            {activeTab === "workers" && pendingCount > 0 && (
              <button
                type="button"
                disabled={isPending}
                onClick={handleBulkApprovePending}
                className="inline-flex items-center gap-1.5 bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#059669] border border-[#A7F3D0] px-3.5 py-2 rounded-xl text-xs font-bold tap-spring disabled:opacity-50"
              >
                <IconCheck className="w-3.5 h-3.5" />
                <span>Approve All Pending ({pendingCount})</span>
              </button>
            )}
            <Link
              href="/admin/worker/new"
              className="inline-flex items-center gap-1.5 bg-[#EA580C] hover:bg-[#C2410C] text-white px-4 py-2 rounded-xl font-bold text-xs shadow-sm tap-spring"
            >
              <IconPlus className="w-3.5 h-3.5" />
              <span>Add Worker</span>
            </Link>
          </div>
        </div>

        {/* 0ms Tab Switcher Strip */}
        <div className="flex flex-wrap gap-2 pt-3 border-t border-[#F3EFE8]">
          {[
            {
              id: "workers" as const,
              label: `Workers (${workers.length})`,
              icon: <IconUsers className="w-3.5 h-3.5" />,
            },
            {
              id: "categories" as const,
              label: `Categories (${moduleCounts.categoriesCount})`,
              icon: <IconFolder className="w-3.5 h-3.5" />,
            },
            {
              id: "localities" as const,
              label: `Localities (${moduleCounts.localitiesCount})`,
              icon: <IconPin className="w-3.5 h-3.5" />,
            },
            {
              id: "reports" as const,
              label: `Reports (${moduleCounts.openReportsCount} open)`,
              icon: <IconFlag className="w-3.5 h-3.5" />,
            },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => switchTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border tap-spring ${
                activeTab === t.id
                  ? "bg-[#0F172A] text-white border-[#0F172A] shadow-xs"
                  : "bg-[#FBF9F5] text-[#334155] border-[#E8E3DA] hover:border-[#0F172A]"
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* JIT Sub-Modules */}
      {activeTab === "categories" &&
        (loadingModule === "categories" && !loadedModules.categories ? (
          <div className="bg-white rounded-2xl border border-[#E8E3DA] p-8 space-y-3">
            <div className="skeleton h-6 w-48 rounded" />
            <div className="skeleton h-32 w-full rounded-xl" />
          </div>
        ) : (
          <CategoryClient initialCategories={loadedModules.categories || []} />
        ))}

      {activeTab === "localities" &&
        (loadingModule === "localities" && !loadedModules.localities ? (
          <div className="bg-white rounded-2xl border border-[#E8E3DA] p-8 space-y-3">
            <div className="skeleton h-6 w-48 rounded" />
            <div className="skeleton h-32 w-full rounded-xl" />
          </div>
        ) : (
          <LocalityClient initialLocalities={loadedModules.localities || []} />
        ))}

      {activeTab === "reports" &&
        (loadingModule === "reports" && !loadedModules.reports ? (
          <div className="bg-white rounded-2xl border border-[#E8E3DA] p-8 space-y-3">
            <div className="skeleton h-6 w-48 rounded" />
            <div className="skeleton h-32 w-full rounded-xl" />
          </div>
        ) : (
          <ReportsClient initialReports={loadedModules.reports || []} />
        ))}

      {activeTab === "workers" && (
        <>
          {/* Pending Worker Edit Link Requests */}
          {editRequests.length > 0 && (
            <div className="bg-white border border-[#FED7AA] rounded-2xl p-5 shadow-[0_4px_16px_rgba(234,88,12,0.08)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#FFF7ED] text-[#EA580C] border border-[#FED7AA] flex items-center justify-center shrink-0">
                    <IconMail className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#0F172A]">
                      Worker Edit Link Requests ({editRequests.length})
                    </h3>
                    <p className="text-xs text-[#64748B]">
                      1-tap WhatsApp delivery — opens natively without popup blocks
                    </p>
                  </div>
                </div>
              </div>
              <div className="divide-y divide-[#F3EFE8]">
                {editRequests.map((req) => {
                  const fullUrl = req.magicPath ? `${origin}${req.magicPath}` : "";
                  const waPhone = req.whatsappPhone.replace(/\D/g, "").slice(-10);
                  const waMsg = `Hi ${req.workerName}, tap this link to update your Work Adda Sircilla profile, photos, or availability (valid 30 days): ${fullUrl}`;
                  const waHref = `https://wa.me/91${waPhone}?text=${encodeURIComponent(waMsg)}`;

                  return (
                    <div
                      key={req.requestId}
                      className="py-3 first:pt-1 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                    >
                      <div>
                        <span className="text-sm font-bold text-[#0F172A]">
                          {req.workerName}
                        </span>
                        <span className="text-xs text-[#64748B] ml-2 font-mono">
                          +91 {req.phone}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {fullUrl ? (
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => handleMarkEditRequestSent(req)}
                            className="inline-flex items-center gap-1.5 bg-[#25D366] hover:bg-[#16A34A] text-white px-3.5 py-2 rounded-xl text-xs font-bold tap-spring"
                          >
                            <IconWhatsApp className="w-3.5 h-3.5" />
                            <span>Send on WhatsApp</span>
                          </a>
                        ) : (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleGenerateEditLink(req.workerId)}
                            className="inline-flex items-center gap-1.5 bg-[#25D366] hover:bg-[#16A34A] text-white px-3.5 py-2 rounded-xl text-xs font-bold tap-spring disabled:opacity-50"
                          >
                            <IconWhatsApp className="w-3.5 h-3.5" />
                            <span>Generate Link</span>
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => void handleOpenEditRequestModal(req)}
                          className="inline-flex items-center gap-1.5 bg-[#FBF9F5] hover:bg-[#E8E3DA] text-[#0F172A] border border-[#E8E3DA] px-3 py-2 rounded-xl text-xs font-bold transition disabled:opacity-50"
                        >
                          <IconCopy className="w-3.5 h-3.5" />
                          <span>Copy / Open</span>
                        </button>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleDismissEditRequest(req.phone)}
                          className="text-xs font-semibold text-[#64748B] hover:text-[#0F172A] px-2.5 py-2 rounded-xl hover:bg-[#F3EFE8] transition"
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Primary KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-[#E8E3DA] shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  Active Workers
                </span>
                <div className="w-8 h-8 rounded-xl bg-[#FFF7ED] text-[#EA580C] border border-[#FED7AA] flex items-center justify-center">
                  <IconUsers className="w-4 h-4" />
                </div>
              </div>
              <p className="text-3xl font-extrabold text-[#0F172A] mt-3 tracking-tight">
                {activeCount}
              </p>
              <p className="text-xs text-[#059669] font-semibold mt-1">Live in search results</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#E8E3DA] shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  Pending Review
                </span>
                <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center">
                  <IconClock className="w-4 h-4" />
                </div>
              </div>
              <p className="text-3xl font-extrabold text-amber-600 mt-3 tracking-tight">
                {pendingCount}
              </p>
              <p className="text-xs text-[#64748B] font-medium mt-1">Awaiting verification</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#E8E3DA] shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  Profile Views
                </span>
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 border border-blue-200 flex items-center justify-center">
                  <IconEye className="w-4 h-4" />
                </div>
              </div>
              <p className="text-3xl font-extrabold text-[#0F172A] mt-3 tracking-tight">
                {metrics.views || 0}
              </p>
              <div className="flex items-center gap-2 text-xs text-[#64748B] mt-1">
                <span>
                  24h: <strong>{metrics.timeStats?.views?.d1 || 0}</strong>
                </span>
                <span>•</span>
                <span>
                  7d: <strong>{metrics.timeStats?.views?.d7 || 0}</strong>
                </span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#E8E3DA] shadow-[0_2px_8px_rgba(15,23,42,0.04)]">
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  Direct Calls &amp; WA
                </span>
                <div className="w-8 h-8 rounded-xl bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0] flex items-center justify-center">
                  <IconWhatsApp className="w-4 h-4" />
                </div>
              </div>
              <p className="text-3xl font-extrabold text-[#059669] mt-3 tracking-tight">
                {(metrics.calls || 0) + (metrics.clicks || 0)}
              </p>
              <div className="flex items-center gap-2 text-xs text-[#64748B] mt-1">
                <span>
                  Calls: <strong>{metrics.calls || 0}</strong>
                </span>
                <span>•</span>
                <span>
                  WA: <strong>{metrics.clicks || 0}</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Directory Management Table */}
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-2xl border border-[#E8E3DA] shadow-[0_2px_8px_rgba(15,23,42,0.04)] flex flex-col md:flex-row gap-3 justify-between items-center">
              <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                <div className="relative flex-1 md:w-72">
                  <span className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none text-[#64748B]">
                    <IconSearch className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    placeholder="Search name, Telugu, or phone..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-[#FBF9F5] border border-[#E8E3DA] rounded-xl pl-9 pr-4 py-2 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#0F172A] transition"
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="bg-[#FBF9F5] border border-[#E8E3DA] rounded-xl px-4 py-2 text-sm font-semibold text-[#334155] focus:outline-none focus:bg-white focus:border-[#0F172A] transition cursor-pointer"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="APPROVED">Approved Only</option>
                    <option value="PENDING">Pending Only</option>
                    <option value="INACTIVE">Paused (Inactive)</option>
                    <option value="REJECTED">Rejected</option>
                  </select>
                  <StatusLegendTrigger variant="admin" />
                </div>
              </div>

              <div className="flex items-center gap-3 self-end md:self-center">
                <span className="text-xs text-[#64748B] font-medium">
                  Showing <strong className="text-[#0F172A]">{filteredWorkers.length}</strong> of{" "}
                  {workers.length}
                </span>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 bg-[#FBF9F5] hover:bg-[#E8E3DA] text-[#0F172A] border border-[#E8E3DA] px-3 py-1.5 rounded-xl text-xs font-bold transition"
                >
                  <IconDownload className="w-3.5 h-3.5" />
                  <span>CSV</span>
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#E8E3DA] shadow-[0_2px_8px_rgba(15,23,42,0.04)] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse whitespace-nowrap">
                  <thead>
                    <tr className="border-b border-[#E8E3DA] bg-[#FBF9F5] text-xs font-bold text-[#64748B] uppercase tracking-wider">
                      <th className="px-5 py-3.5">Worker Profile</th>
                      <th className="px-5 py-3.5">Contact</th>
                      <th className="px-5 py-3.5">Trade &amp; Location</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-center">Views</th>
                      <th className="px-5 py-3.5 text-center">Interactions</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E3DA] text-sm">
                    {filteredWorkers.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="p-12 text-center text-[#64748B]">
                          <div className="w-10 h-10 rounded-xl bg-[#FBF9F5] border border-[#E8E3DA] flex items-center justify-center mx-auto mb-2">
                            <IconSearch className="w-5 h-5 text-[#64748B]" />
                          </div>
                          <p className="font-medium text-sm">
                            No workers found matching your query.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setSearchQuery("");
                              setStatusFilter("ALL");
                            }}
                            className="mt-3 text-xs text-[#EA580C] font-bold hover:underline"
                          >
                            Clear filters
                          </button>
                        </td>
                      </tr>
                    ) : (
                      filteredWorkers.map((worker) => (
                        <tr key={worker.id} className="hover:bg-[#FBF9F5]/60 transition">
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-[#0F172A] border border-[#E8E3DA] flex items-center justify-center font-bold text-white text-sm shrink-0 overflow-hidden">
                                {worker.profilePhotoUrl ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={worker.profilePhotoUrl}
                                    alt={worker.fullName}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  worker.fullName?.charAt(0) || "W"
                                )}
                              </div>
                              <div>
                                <Link
                                  href={`/worker/${worker.slug}`}
                                  target="_blank"
                                  className="font-bold text-[#0F172A] hover:text-[#EA580C] transition flex items-center gap-1.5"
                                >
                                  <span>{worker.fullName}</span>
                                  <span className="text-[10px] text-[#94A3B8]">↗</span>
                                </Link>
                                {worker.fullNameTelugu && (
                                  <p className="text-xs text-[#64748B]">{worker.fullNameTelugu}</p>
                                )}
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <span className="font-mono text-xs text-[#334155] bg-[#FBF9F5] px-2.5 py-1 rounded-lg border border-[#E8E3DA]">
                              {worker.phone}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex flex-col">
                              <span className="font-semibold text-[#0F172A] text-xs">
                                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                                {worker.categories?.map((c: any) => c.nameEnglish).join(", ") ||
                                  "General"}
                              </span>
                              <span className="text-[11px] text-[#64748B] flex items-center gap-1 mt-0.5">
                                <IconPin className="w-3 h-3 text-[#EA580C]" />
                                <span>{worker.locality?.nameEnglish || "Sircilla"}</span>
                              </span>
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold ${
                                worker.status === "APPROVED"
                                  ? "bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]"
                                  : worker.status === "PENDING"
                                  ? "bg-amber-50 text-amber-700 border border-amber-200"
                                  : worker.status === "INACTIVE"
                                  ? "bg-slate-100 text-slate-700 border border-slate-200"
                                  : "bg-red-50 text-red-700 border border-red-200"
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  worker.status === "APPROVED"
                                    ? "bg-[#059669]"
                                    : worker.status === "PENDING"
                                    ? "bg-amber-500"
                                    : worker.status === "INACTIVE"
                                    ? "bg-slate-500"
                                    : "bg-red-500"
                                }`}
                              />
                              {worker.status}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-center font-bold text-[#334155] text-xs">
                            {worker.profileViews || 0}
                          </td>

                          <td className="px-5 py-4 text-center text-xs">
                            <div className="inline-flex items-center gap-2 bg-[#FBF9F5] px-2.5 py-1 rounded-lg border border-[#E8E3DA]">
                              <span
                                className="inline-flex items-center gap-1 text-[#0F172A] font-bold"
                                title="Phone Calls"
                              >
                                <IconPhone className="w-3 h-3" />
                                <span>{worker.callClicks || 0}</span>
                              </span>
                              <span className="text-[#CBD5E1]">|</span>
                              <span
                                className="inline-flex items-center gap-1 text-[#059669] font-bold"
                                title="WhatsApp Clicks"
                              >
                                <IconWhatsApp className="w-3 h-3" />
                                <span>{worker.whatsappClicks || 0}</span>
                              </span>
                            </div>
                          </td>

                          <td className="px-5 py-4 text-right space-x-1.5">
                            {worker.status === "PENDING" && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleApprove(worker.id, worker.fullName)}
                                  disabled={isPending}
                                  className="bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#059669] px-3 py-1.5 rounded-lg text-xs font-bold transition disabled:opacity-50"
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleReject(worker.id, worker.fullName)}
                                  disabled={isPending}
                                  className="bg-red-50 hover:bg-red-100 text-red-600 px-3 py-1.5 rounded-lg text-xs font-bold transition disabled:opacity-50"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            {worker.status === "APPROVED" && (
                              <button
                                type="button"
                                onClick={() => handleReject(worker.id, worker.fullName)}
                                disabled={isPending}
                                className="bg-[#FBF9F5] hover:bg-[#E8E3DA] text-[#64748B] px-3 py-1.5 rounded-lg text-xs font-semibold transition disabled:opacity-50"
                              >
                                Revoke
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                handleToggleTrust(
                                  worker.id,
                                  worker.fullName,
                                  Boolean(worker.communityVerified)
                                )
                              }
                              disabled={isPending}
                              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold border transition disabled:opacity-50 ${
                                worker.communityVerified
                                  ? "bg-[#FFF7ED] text-[#EA580C] border-[#FED7AA]"
                                  : "bg-[#FBF9F5] hover:bg-[#E8E3DA] text-[#64748B] border-[#E8E3DA]"
                              }`}
                              title="Toggle Local Vouch / Community Trusted badge"
                            >
                              <IconShieldCheck className="w-3 h-3" />
                              <span>{worker.communityVerified ? "Trusted" : "Vouch"}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleGenerateEditLink(worker.id)}
                              disabled={isPending}
                              className="bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 px-3 py-1.5 rounded-lg text-xs font-bold transition disabled:opacity-50"
                              title="Generate 30-day self-edit link"
                            >
                              Edit Link
                            </button>
                            <Link
                              href={`/admin/worker/${worker.id}/edit`}
                              className="inline-block bg-[#FBF9F5] hover:bg-[#E8E3DA] text-[#0F172A] border border-[#E8E3DA] px-3 py-1.5 rounded-lg text-xs font-bold transition"
                            >
                              Edit
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleDelete(worker.id, worker.fullName)}
                              disabled={isPending}
                              className="bg-red-50 hover:bg-red-600 hover:text-white text-red-600 border border-red-100 px-3 py-1.5 rounded-lg text-xs font-bold transition disabled:opacity-50"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Magic Edit Link Modal */}
      {editLinkModal && (
        <div
          className={`fixed inset-0 z-50 bg-[#0F172A]/60 backdrop-blur-xs flex items-center justify-center p-4 ${
            editLinkClosing ? "animate-backdrop-out" : "animate-backdrop-in"
          }`}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeEditLinkModal();
          }}
        >
          <div
            className={`bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-[#E8E3DA] space-y-4 ${
              editLinkClosing ? "animate-modal-out" : "animate-modal-in"
            }`}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-[#0F172A]">
                  1-Tap Worker Edit Link
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  For <span className="font-bold text-[#0F172A]">{editLinkModal.workerName}</span>{" "}
                  • Valid for 30 days
                </p>
              </div>
              <button
                type="button"
                onClick={closeEditLinkModal}
                className="w-8 h-8 rounded-full border border-[#E8E3DA] flex items-center justify-center text-[#64748B] hover:text-[#0F172A] transition-colors"
                aria-label="Close"
              >
                <IconClose className="w-4 h-4" />
              </button>
            </div>

            <input
              type="text"
              readOnly
              value={editLinkModal.url}
              onClick={(e) => (e.target as HTMLInputElement).select()}
              className="w-full bg-[#FBF9F5] border border-[#E8E3DA] rounded-xl px-3.5 py-2.5 text-xs font-mono text-[#334155] focus:outline-none"
            />

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(editLinkModal.url);
                    showMessage("Edit link copied to clipboard.");
                  } catch {
                    showMessage("Select and copy the link manually.");
                  }
                }}
                className="flex-1 bg-[#0F172A] hover:bg-black text-white py-2.5 px-3 rounded-xl text-xs font-bold transition"
              >
                Copy Link
              </button>
              <a
                href={`https://wa.me/91${editLinkModal.phone.replace(/\D/g, "").slice(-10)}?text=${encodeURIComponent(
                  `Hi ${editLinkModal.workerName}, tap this link to update your Work Adda Sircilla profile, photos, or availability (valid 30 days): ${editLinkModal.url}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 bg-[#25D366] hover:bg-[#16A34A] text-white py-2.5 px-3 rounded-xl text-xs font-bold text-center transition"
              >
                Send WhatsApp
              </a>
              <a
                href={editLinkModal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-[#FFF7ED] hover:bg-[#FFEDD5] text-[#EA580C] border border-[#FED7AA] py-2.5 rounded-xl text-xs font-bold text-center transition"
              >
                Open Worker Portal ↗
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
