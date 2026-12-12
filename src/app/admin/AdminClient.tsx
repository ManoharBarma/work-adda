"use client";

import { useTransition, useState, useMemo, useEffect, useCallback } from "react";
import {
  approveWorker,
  rejectWorker,
  deleteWorker,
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
import Link from "next/link";

type AdminTab = "workers" | AdminModuleTab;

interface EditLinkRequestItem {
  requestId: string;
  phone: string;
  createdAt: string;
  workerId: string;
  workerName: string;
  whatsappPhone: string;
  status: string;
}

export default function AdminClient({
  initialWorkers,
  metrics,
  initialEditRequests = [],
  moduleCounts = { categoriesCount: 0, localitiesCount: 0, openReportsCount: 0 },
}: {
  initialWorkers: any[];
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
    categories?: any[];
    localities?: any[];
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

  const closeEditLinkModal = () => {
    setEditLinkClosing(true);
    setTimeout(() => {
      setEditLinkModal(null);
      setEditLinkClosing(false);
    }, 180);
  };

  const showMessage = (msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(null), 3000);
  };

  const loadModule = useCallback(
    async (tab: AdminModuleTab, force = false) => {
      if (!force && loadedModules[tab]) return;
      setLoadingModule(tab);
      try {
        const data = await fetchAdminModuleTab(tab);
        setLoadedModules((prev) => ({ ...prev, [tab]: data }));
      } catch {
        showMessage(`⚠️ Could not load ${tab}.`);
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
      await toggleCommunityVerified(id, !current);
      setWorkers((prev: any[]) =>
        prev.map((w) => (w.id === id ? { ...w, communityVerified: !current } : w))
      );
      showMessage(
        !current ? `★ ${name} marked Community Trusted!` : `Removed Trusted badge from ${name}.`
      );
    });
  };

  const handleApprove = (id: string, name: string) => {
    startTransition(async () => {
      await approveWorker(id);
      setWorkers((prev: any[]) => prev.map(w => w.id === id ? { ...w, status: "APPROVED", mobileVerified: true } : w));
      setActiveCount((prev: number) => prev + 1);
      showMessage(`✅ Approved ${name}!`);
    });
  };

  const handleReject = (id: string, name: string) => {
    const wasApproved = workers.find(w => w.id === id)?.status === "APPROVED";
    startTransition(async () => {
      await rejectWorker(id);
      setWorkers((prev: any[]) => prev.map(w => w.id === id ? { ...w, status: "REJECTED" } : w));
      if (wasApproved) {
        setActiveCount((prev: number) => Math.max(0, prev - 1));
      }
      showMessage(`❌ Rejected ${name}.`);
    });
  };

  const handleDelete = (id: string, name: string) => {
    if (!confirm(`Are you sure you want to permanently delete ${name}?`)) return;
    const wasApproved = workers.find(w => w.id === id)?.status === "APPROVED";
    startTransition(async () => {
      await deleteWorker(id);
      setWorkers((prev: any[]) => prev.filter(w => w.id !== id));
      if (wasApproved) {
        setActiveCount((prev: number) => Math.max(0, prev - 1));
      }
      showMessage(`🗑️ Deleted ${name}.`);
    });
  };

  const handleGenerateEditLink = (id: string) => {
    startTransition(async () => {
      const res = await generateWorkerEditLink(id);
      if (res.success && res.path) {
        const fullUrl = `${window.location.origin}${res.path}`;
        setEditLinkClosing(false);
        setEditLinkModal({
          workerName: res.workerName || "Worker",
          phone: res.phone || "",
          url: fullUrl,
        });
      } else {
        showMessage(`⚠️ ${res.error || "Could not generate edit link."}`);
      }
    });
  };

  const handleFulfillEditRequest = (req: EditLinkRequestItem) => {
    startTransition(async () => {
      const res = await generateWorkerEditLink(req.workerId);
      if (res.success && res.path) {
        const fullUrl = `${window.location.origin}${res.path}`;
        const waPhone = (res.phone || req.whatsappPhone).replace(/\D/g, "").slice(-10);
        const msg = `Hi ${req.workerName}, tap this link to update your Work Adda Sircilla profile, photos, or availability (valid 30 days): ${fullUrl}`;
        window.open(
          `https://wa.me/91${waPhone}?text=${encodeURIComponent(msg)}`,
          "_blank",
          "noopener,noreferrer"
        );
        await dismissEditLinkRequest(req.phone);
        setEditRequests((prev) => prev.filter((r) => r.phone !== req.phone));
        showMessage(`✅ Sent edit link to ${req.workerName}!`);
      } else {
        showMessage(`⚠️ ${res.error || "Could not generate edit link."}`);
      }
    });
  };

  const handleDismissEditRequest = (phone: string) => {
    startTransition(async () => {
      await dismissEditLinkRequest(phone);
      setEditRequests((prev) => prev.filter((r) => r.phone !== phone));
    });
  };

  // Derived State
  const filteredWorkers = useMemo(() => {
    return workers.filter(w => {
      const matchesSearch = w.fullName.toLowerCase().includes(searchQuery.toLowerCase()) || 
        w.phone.includes(searchQuery) ||
        (w.fullNameTelugu && w.fullNameTelugu.includes(searchQuery));
      const matchesStatus = statusFilter === "ALL" || w.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [workers, searchQuery, statusFilter]);

  const pendingCount = workers.filter(w => w.status === "PENDING").length;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {message && (
        <div className="fixed top-20 right-6 bg-[#0F172A] text-white text-sm px-5 py-3 rounded-full shadow-[0_8px_24px_rgba(0,0,0,0.18)] z-50 animate-fade-in flex items-center gap-2 border border-white/10">
          {message}
        </div>
      )}

      {/* Top Banner & Single-Page Module Switcher */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E8E3DA] shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">Platform Analytics & Directory</h2>
            <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">Instant 0ms switching across workers, trades, areas & reports</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {activeTab !== "workers" && (
              <button
                type="button"
                onClick={() => void loadModule(activeTab, true)}
                className="bg-[#FBF9F5] hover:bg-[#E8E3DA] text-[#0F172A] border border-[#E8E3DA] px-3.5 py-2.5 rounded-full text-xs font-bold transition"
              >
                ↻ Sync Live
              </button>
            )}
            <Link
              href="/admin/worker/new"
              className="inline-flex items-center gap-2 bg-[#EA580C] hover:bg-[#C2410C] active:bg-[#9A3412] text-white px-5 py-2.5 rounded-full font-semibold text-sm shadow-[0_2px_8px_rgba(255,56,92,0.25)] transition active:scale-95"
            >
              <span>➕</span> Add New Worker
            </Link>
          </div>
        </div>

        {/* 0ms Tab Switcher Strip */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-[#F0F0F0]">
          {[
            { id: "workers" as const, label: `👥 Workers (${workers.length})` },
            { id: "categories" as const, label: `📁 Categories (${moduleCounts.categoriesCount})` },
            { id: "localities" as const, label: `📍 Localities (${moduleCounts.localitiesCount})` },
            { id: "reports" as const, label: `🚩 Reports (${moduleCounts.openReportsCount} open)` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => switchTab(t.id)}
              className={`px-4 py-2 rounded-full text-xs font-bold border transition-all active:scale-95 ${
                activeTab === t.id
                  ? "bg-[#0F172A] text-white border-[#0F172A] shadow-xs"
                  : "bg-[#FBF9F5] text-[#334155] border-[#E8E3DA] hover:border-[#0F172A]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* JIT Sub-Modules */}
      {activeTab === "categories" && (
        loadingModule === "categories" && !loadedModules.categories ? (
          <div className="bg-white rounded-2xl border border-[#E8E3DA] p-8 space-y-3">
            <div className="skeleton h-6 w-48 rounded" />
            <div className="skeleton h-32 w-full rounded-xl" />
          </div>
        ) : (
          <CategoryClient initialCategories={loadedModules.categories || []} />
        )
      )}

      {activeTab === "localities" && (
        loadingModule === "localities" && !loadedModules.localities ? (
          <div className="bg-white rounded-2xl border border-[#E8E3DA] p-8 space-y-3">
            <div className="skeleton h-6 w-48 rounded" />
            <div className="skeleton h-32 w-full rounded-xl" />
          </div>
        ) : (
          <LocalityClient initialLocalities={loadedModules.localities || []} />
        )
      )}

      {activeTab === "reports" && (
        loadingModule === "reports" && !loadedModules.reports ? (
          <div className="bg-white rounded-2xl border border-[#E8E3DA] p-8 space-y-3">
            <div className="skeleton h-6 w-48 rounded" />
            <div className="skeleton h-32 w-full rounded-xl" />
          </div>
        ) : (
          <ReportsClient initialReports={loadedModules.reports || []} />
        )
      )}

      {activeTab === "workers" && (
        <>

      {/* Pending Worker Edit Link Requests */}
      {editRequests.length > 0 && (
        <div className="bg-white border border-[#FED7AA] rounded-2xl p-5 shadow-[0_2px_10px_rgba(255,56,92,0.08)] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
                <span>📩</span>
                <span>Worker Edit Link Requests ({editRequests.length})</span>
              </h3>
              <p className="text-xs text-[#64748B]">
                Workers waiting for their 1-tap WhatsApp self-edit link
              </p>
            </div>
          </div>
          <div className="divide-y divide-[#F0F0F0]">
            {editRequests.map((req) => (
              <div
                key={req.requestId}
                className="py-3 first:pt-1 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
              >
                <div>
                  <span className="text-sm font-bold text-[#0F172A]">{req.workerName}</span>
                  <span className="text-xs text-[#64748B] ml-2 font-mono">+91 {req.phone}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleFulfillEditRequest(req)}
                    className="bg-[#25D366] hover:bg-[#20BA5A] text-white px-3.5 py-1.5 rounded-full text-xs font-bold transition disabled:opacity-50"
                  >
                    Send on WhatsApp
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleGenerateEditLink(req.workerId)}
                    className="bg-[#FBF9F5] hover:bg-[#E8E3DA] text-[#0F172A] border border-[#E8E3DA] px-3 py-1.5 rounded-full text-xs font-semibold transition disabled:opacity-50"
                  >
                    Copy / Open
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleDismissEditRequest(req.phone)}
                    className="text-xs font-semibold text-[#64748B] hover:text-[#0F172A] px-2 py-1"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Active Workers */}
        <div className="bg-white p-5 rounded-2xl border border-[#E8E3DA] shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_6px_18px_rgba(0,0,0,0.08)] transition group">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">Active Workers</span>
            <div className="w-8 h-8 rounded-full bg-[#FFF7ED] text-[#EA580C] flex items-center justify-center text-sm font-bold">
              👥
            </div>
          </div>
          <p className="text-3xl font-extrabold text-[#0F172A] mt-3 tracking-tight">{activeCount}</p>
          <p className="text-xs text-[#059669] font-medium mt-1">Live in search results</p>
        </div>

        {/* Pending Approvals */}
        <div className="bg-white p-5 rounded-2xl border border-[#E8E3DA] shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_6px_18px_rgba(0,0,0,0.08)] transition group">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">Pending Review</span>
            <div className="w-8 h-8 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center text-sm font-bold">
              ⏳
            </div>
          </div>
          <p className="text-3xl font-extrabold text-amber-600 mt-3 tracking-tight">{pendingCount}</p>
          <p className="text-xs text-[#64748B] font-medium mt-1">Awaiting verification</p>
        </div>

        {/* Profile Views */}
        <div className="bg-white p-5 rounded-2xl border border-[#E8E3DA] shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_6px_18px_rgba(0,0,0,0.08)] transition group">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">Profile Views</span>
            <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-sm font-bold">
              👀
            </div>
          </div>
          <p className="text-3xl font-extrabold text-[#0F172A] mt-3 tracking-tight">{metrics.views || 0}</p>
          <div className="flex items-center gap-2 text-xs text-[#64748B] mt-1">
            <span>24h: <strong>{metrics.timeStats?.views?.d1 || 0}</strong></span>
            <span>•</span>
            <span>7d: <strong>{metrics.timeStats?.views?.d7 || 0}</strong></span>
          </div>
        </div>

        {/* Direct Inquiries */}
        <div className="bg-white p-5 rounded-2xl border border-[#E8E3DA] shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_6px_18px_rgba(0,0,0,0.08)] transition group">
          <div className="flex justify-between items-start">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">Direct Calls & WA</span>
            <div className="w-8 h-8 rounded-full bg-[#E8FBF0] text-[#25D366] flex items-center justify-center text-sm font-bold">
              💬
            </div>
          </div>
          <p className="text-3xl font-extrabold text-[#25D366] mt-3 tracking-tight">
            {(metrics.calls || 0) + (metrics.clicks || 0)}
          </p>
          <div className="flex items-center gap-2 text-xs text-[#64748B] mt-1">
            <span>Calls: <strong>{metrics.calls || 0}</strong></span>
            <span>•</span>
            <span>WA: <strong>{metrics.clicks || 0}</strong></span>
          </div>
        </div>
      </div>

      {/* Directory Management Table */}
      <div className="space-y-4">
        {/* Filters Header Pill */}
        <div className="bg-white p-4 rounded-2xl border border-[#E8E3DA] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex flex-col md:flex-row gap-3 justify-between items-center">
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Pill Search */}
            <div className="relative flex-1 md:w-72">
              <span className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none text-[#64748B]">
                🔍
              </span>
              <input
                type="text"
                placeholder="Search name, Telugu, or phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#FBF9F5] border border-[#E8E3DA] rounded-full pl-9 pr-4 py-2 text-sm text-[#0F172A] placeholder:text-[#B0B0B0] focus:outline-none focus:bg-white focus:border-[#0F172A] transition"
              />
            </div>

            {/* Status Dropdown Pill */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-[#FBF9F5] border border-[#E8E3DA] rounded-full px-4 py-2 text-sm font-medium text-[#334155] focus:outline-none focus:bg-white focus:border-[#0F172A] transition cursor-pointer"
            >
              <option value="ALL">All Statuses</option>
              <option value="APPROVED">Approved Only</option>
              <option value="PENDING">Pending Only</option>
              <option value="INACTIVE">Paused (Inactive)</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>

          <div className="text-xs text-[#64748B] font-medium self-end md:self-center">
            Showing <strong className="text-[#0F172A]">{filteredWorkers.length}</strong> of {workers.length} workers
          </div>
        </div>

        {/* Master Table Container */}
        <div className="bg-white rounded-2xl border border-[#E8E3DA] shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse whitespace-nowrap">
              <thead>
                <tr className="border-b border-[#E8E3DA] bg-[#FAFAFA] text-xs font-semibold text-[#64748B] uppercase tracking-wider">
                  <th className="px-5 py-3.5">Worker Profile</th>
                  <th className="px-5 py-3.5">Contact</th>
                  <th className="px-5 py-3.5">Trade & Location</th>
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
                      <div className="text-2xl mb-2">🔍</div>
                      <p className="font-medium text-sm">No workers found matching your query.</p>
                      <button
                        onClick={() => { setSearchQuery(""); setStatusFilter("ALL"); }}
                        className="mt-3 text-xs text-[#EA580C] font-semibold hover:underline"
                      >
                        Clear filters
                      </button>
                    </td>
                  </tr>
                ) : (
                  filteredWorkers.map((worker) => (
                    <tr key={worker.id} className="hover:bg-[#FAFAFA] transition">
                      {/* Name & Photo */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#FBF9F5] border border-[#E8E3DA] flex items-center justify-center font-bold text-[#EA580C] text-sm shrink-0 overflow-hidden shadow-inner">
                            {worker.profilePhotoUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={worker.profilePhotoUrl} alt={worker.fullName} className="w-full h-full object-cover" />
                            ) : (
                              worker.fullName?.charAt(0) || "W"
                            )}
                          </div>
                          <div>
                            <Link href={`/worker/${worker.slug}`} target="_blank" className="font-bold text-[#0F172A] hover:text-[#EA580C] transition flex items-center gap-1.5">
                              <span>{worker.fullName}</span>
                              <span className="text-[10px] text-[#B0B0B0]">↗</span>
                            </Link>
                            {worker.fullNameTelugu && (
                              <p className="text-xs text-[#64748B]">{worker.fullNameTelugu}</p>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Phone */}
                      <td className="px-5 py-4">
                        <span className="font-mono text-xs text-[#334155] bg-[#FBF9F5] px-2.5 py-1 rounded-full border border-[#E8E3DA]">
                          {worker.phone}
                        </span>
                      </td>

                      {/* Trade & Locality */}
                      <td className="px-5 py-4">
                        <div className="flex flex-col">
                          <span className="font-medium text-[#0F172A] text-xs">
                            {worker.categories?.map((c: any) => c.nameEnglish).join(", ") || "General"}
                          </span>
                          <span className="text-[11px] text-[#64748B]">
                            📍 {worker.locality?.nameEnglish || "Sircilla"}
                          </span>
                        </div>
                      </td>

                      {/* Status Badge */}
                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                          worker.status === 'APPROVED' ? 'bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]' :
                          worker.status === 'PENDING' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                          worker.status === 'INACTIVE' ? 'bg-slate-100 text-slate-700 border border-slate-200' :
                          'bg-red-50 text-red-700 border border-red-200'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            worker.status === 'APPROVED' ? 'bg-[#059669]' :
                            worker.status === 'PENDING' ? 'bg-amber-500' :
                            worker.status === 'INACTIVE' ? 'bg-slate-500' : 'bg-red-500'
                          }`} />
                          {worker.status}
                        </span>
                      </td>

                      {/* Views */}
                      <td className="px-5 py-4 text-center font-semibold text-[#334155] text-xs">
                        {worker.profileViews || 0}
                      </td>

                      {/* Interactions */}
                      <td className="px-5 py-4 text-center text-xs">
                        <div className="inline-flex items-center gap-2 bg-[#FBF9F5] px-2.5 py-1 rounded-full border border-[#E8E3DA]">
                          <span className="text-blue-600 font-semibold" title="Phone Calls">📞 {worker.callClicks || 0}</span>
                          <span className="text-[#B0B0B0]">|</span>
                          <span className="text-[#25D366] font-semibold" title="WhatsApp Clicks">💬 {worker.whatsappClicks || 0}</span>
                        </div>
                      </td>

                      {/* Action Buttons */}
                      <td className="px-5 py-4 text-right space-x-1.5">
                        {worker.status === 'PENDING' && (
                          <>
                            <button
                              onClick={() => handleApprove(worker.id, worker.fullName)}
                              disabled={isPending}
                              className="bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#059669] px-3 py-1.5 rounded-full text-xs font-bold transition disabled:opacity-50"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleReject(worker.id, worker.fullName)}
                              disabled={isPending}
                              className="bg-red-50 hover:bg-red-100 text-red-600 px-3 py-1.5 rounded-full text-xs font-bold transition disabled:opacity-50"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {worker.status === 'APPROVED' && (
                          <button
                            onClick={() => handleReject(worker.id, worker.fullName)}
                            disabled={isPending}
                            className="bg-[#FBF9F5] hover:bg-[#E8E3DA] text-[#64748B] px-3 py-1.5 rounded-full text-xs font-semibold transition disabled:opacity-50"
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
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition disabled:opacity-50 ${
                            worker.communityVerified
                              ? "bg-[#FFF7ED] text-[#EA580C] border-[#FED7AA]"
                              : "bg-[#FBF9F5] hover:bg-[#E8E3DA] text-[#64748B] border-[#E8E3DA]"
                          }`}
                          title="Toggle Local Vouch / Community Trusted badge"
                        >
                          {worker.communityVerified ? "★ Trusted" : "☆ Trust"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleGenerateEditLink(worker.id)}
                          disabled={isPending}
                          className="bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 px-3 py-1.5 rounded-full text-xs font-semibold transition disabled:opacity-50"
                          title="Generate 30-day self-edit link"
                        >
                          Edit Link
                        </button>
                        <Link
                          href={`/admin/worker/${worker.id}/edit`}
                          className="inline-block bg-[#FBF9F5] hover:bg-[#E8E3DA] text-[#0F172A] border border-[#E8E3DA] px-3 py-1.5 rounded-full text-xs font-semibold transition"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDelete(worker.id, worker.fullName)}
                          disabled={isPending}
                          className="bg-red-50 hover:bg-red-600 hover:text-white text-red-600 border border-red-100 px-3 py-1.5 rounded-full text-xs font-semibold transition disabled:opacity-50"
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
          className={`fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 ${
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
                <h3 className="text-base font-bold text-[#0F172A]">
                  1-Tap Worker Edit Link
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  For <span className="font-semibold text-[#0F172A]">{editLinkModal.workerName}</span> • Valid for 30 days
                </p>
              </div>
              <button
                type="button"
                onClick={closeEditLinkModal}
                className="w-8 h-8 rounded-full border border-[#E8E3DA] flex items-center justify-center text-[#64748B] hover:text-[#0F172A] transition-colors"
                aria-label="Close"
              >
                ✕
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
                    showMessage("✅ Edit link copied to clipboard!");
                  } catch {
                    showMessage("⚠️ Select and copy the link manually.");
                  }
                }}
                className="flex-1 bg-[#0F172A] hover:bg-black text-white py-2.5 px-3 rounded-full text-xs font-semibold transition"
              >
                Copy Link
              </button>
              <a
                href={`https://wa.me/91${editLinkModal.phone.replace(/\D/g, "").slice(-10)}?text=${encodeURIComponent(
                  `Hi ${editLinkModal.workerName}, tap this link to update your Work Adda Sircilla profile, photos, or availability (valid 30 days): ${editLinkModal.url}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 bg-[#25D366] hover:bg-[#20BA5A] text-white py-2.5 px-3 rounded-full text-xs font-semibold text-center transition"
              >
                Send WhatsApp
              </a>
              <a
                href={editLinkModal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-[#FFF7ED] hover:bg-[#FFEDD5] text-[#EA580C] border border-[#FED7AA] py-2.5 rounded-full text-xs font-bold text-center transition"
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
