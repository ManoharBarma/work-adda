import Link from "next/link";
import BrandLogo from "@/components/BrandLogo";
import {
  IconBriefcase,
  IconFlag,
  IconFolder,
  IconHome,
  IconPin,
  IconPlus,
} from "@/components/Icons";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#FBF9F5] flex flex-col md:flex-row font-sans text-[#0F172A]">
      {/* Sidebar for Desktop */}
      <aside className="w-64 bg-white border-r border-[#E8E3DA] hidden md:flex flex-col shrink-0 shadow-[0_1px_4px_rgba(15,23,42,0.03)]">
        {/* Brand Header */}
        <div className="p-5 border-b border-[#E8E3DA] flex items-center gap-3">
          <BrandLogo className="w-10 h-10 shrink-0 shadow-xs" />
          <div>
            <h2 className="text-base font-extrabold text-[#0F172A] tracking-tight">
              Work Adda
            </h2>
            <p className="text-[11px] font-semibold text-[#64748B]">
              Admin Command Console
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
            Directory Control
          </div>

          <Link
            href="/admin#workers"
            className="flex items-center gap-3 px-3.5 py-2.5 text-sm font-bold rounded-xl text-[#0F172A] hover:bg-[#FBF9F5] transition tap-spring"
          >
            <span className="w-8 h-8 rounded-lg bg-[#FFF7ED] text-[#EA580C] flex items-center justify-center border border-[#FED7AA]">
              <IconBriefcase className="w-4 h-4" />
            </span>
            <span>Dashboard</span>
          </Link>

          <Link
            href="/admin/worker/new"
            className="flex items-center gap-3 px-3.5 py-2.5 text-sm font-semibold rounded-xl text-[#0F172A] hover:bg-[#FBF9F5] transition tap-spring"
          >
            <span className="w-8 h-8 rounded-lg bg-[#FBF9F5] text-[#0F172A] flex items-center justify-center border border-[#E8E3DA]">
              <IconPlus className="w-4 h-4" />
            </span>
            <span>Add Worker</span>
          </Link>

          <Link
            href="/admin#categories"
            className="flex items-center gap-3 px-3.5 py-2.5 text-sm font-semibold rounded-xl text-[#0F172A] hover:bg-[#FBF9F5] transition tap-spring"
          >
            <span className="w-8 h-8 rounded-lg bg-[#FBF9F5] text-[#0F172A] flex items-center justify-center border border-[#E8E3DA]">
              <IconFolder className="w-4 h-4" />
            </span>
            <span>Categories</span>
          </Link>

          <Link
            href="/admin#localities"
            className="flex items-center gap-3 px-3.5 py-2.5 text-sm font-semibold rounded-xl text-[#0F172A] hover:bg-[#FBF9F5] transition tap-spring"
          >
            <span className="w-8 h-8 rounded-lg bg-[#FBF9F5] text-[#0F172A] flex items-center justify-center border border-[#E8E3DA]">
              <IconPin className="w-4 h-4" />
            </span>
            <span>Localities</span>
          </Link>

          <Link
            href="/admin#reports"
            className="flex items-center gap-3 px-3.5 py-2.5 text-sm font-semibold rounded-xl text-[#0F172A] hover:bg-[#FBF9F5] transition tap-spring"
          >
            <span className="w-8 h-8 rounded-lg bg-[#FBF9F5] text-[#0F172A] flex items-center justify-center border border-[#E8E3DA]">
              <IconFlag className="w-4 h-4" />
            </span>
            <span>Reports</span>
          </Link>

          <div className="pt-4 border-t border-[#E8E3DA] my-2" />

          <Link
            href="/"
            className="flex items-center gap-3 px-3.5 py-2.5 text-sm font-semibold rounded-xl text-[#64748B] hover:text-[#0F172A] hover:bg-[#FBF9F5] transition"
            target="_blank"
          >
            <span className="w-8 h-8 rounded-lg bg-[#FBF9F5] flex items-center justify-center border border-[#E8E3DA] text-[#0F172A]">
              <IconHome className="w-4 h-4" />
            </span>
            <span>View Public Site</span>
            <span className="ml-auto text-xs text-[#64748B]">↗</span>
          </Link>
        </nav>

        {/* User Footer Profile */}
        <div className="p-4 border-t border-[#E8E3DA] bg-[#FBF9F5]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#0F172A] text-white flex items-center justify-center font-extrabold text-xs shadow-xs">
              WA
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-[#0F172A] truncate">Sircilla Ops</p>
              <p className="text-[11px] text-[#64748B] truncate">Zero-Fee Console</p>
            </div>
            <span className="w-2 h-2 rounded-full bg-[#059669] shrink-0" />
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden bg-[#0F172A] text-white border-b border-white/10 px-4 py-3 sticky top-0 z-20 flex justify-between items-center shadow-sm">
        <Link href="/admin" className="flex items-center gap-2.5">
          <BrandLogo className="w-8 h-8 shrink-0" />
          <div>
            <span className="font-extrabold text-sm text-white block leading-tight">
              Work Adda Admin
            </span>
            <span className="text-[10px] text-slate-300 block leading-tight">
              Sircilla Console
            </span>
          </div>
        </Link>
        <Link
          href="/"
          target="_blank"
          className="text-xs bg-white/10 hover:bg-white/20 border border-white/15 text-white px-3 py-1.5 rounded-xl font-bold"
        >
          Live Site ↗
        </Link>
      </header>

      {/* Mobile Horizontal Navigation Tabs */}
      <div className="md:hidden bg-[#FBF9F5]/95 backdrop-blur-md border-b border-[#E8E3DA] px-3 py-2 flex items-center gap-2 overflow-x-auto hide-scrollbar sticky top-[58px] z-10 text-xs">
        <Link
          href="/admin#workers"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF7ED] text-[#EA580C] border border-[#FED7AA] font-bold shrink-0"
        >
          <IconBriefcase className="w-3.5 h-3.5" />
          <span>Dashboard</span>
        </Link>
        <Link
          href="/admin/worker/new"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E8E3DA] text-[#334155] font-semibold shrink-0"
        >
          <IconPlus className="w-3.5 h-3.5" />
          <span>Add Worker</span>
        </Link>
        <Link
          href="/admin#categories"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E8E3DA] text-[#334155] font-semibold shrink-0"
        >
          <IconFolder className="w-3.5 h-3.5" />
          <span>Categories</span>
        </Link>
        <Link
          href="/admin#localities"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E8E3DA] text-[#334155] font-semibold shrink-0"
        >
          <IconPin className="w-3.5 h-3.5" />
          <span>Localities</span>
        </Link>
        <Link
          href="/admin#reports"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E8E3DA] text-[#334155] font-semibold shrink-0"
        >
          <IconFlag className="w-3.5 h-3.5" />
          <span>Reports</span>
        </Link>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-auto md:h-screen overflow-y-auto">
        {/* Desktop Top Bar */}
        <header className="hidden md:flex bg-[#FBF9F5]/90 backdrop-blur-md border-b border-[#E8E3DA] px-8 py-4 justify-between items-center sticky top-0 z-10">
          <div>
            <h1 className="text-xl font-extrabold text-[#0F172A] tracking-tight">
              Management Console
            </h1>
            <p className="text-xs text-[#64748B]">
              Overview of workers, edit requests, and live directory traction
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 bg-[#ECFDF5] text-[#059669] px-3 py-1 rounded-full text-xs font-bold border border-[#A7F3D0]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#059669] animate-pulse" />
            Live Sync
          </span>
        </header>

        {/* Content Body */}
        <div className="flex-1 pb-16">{children}</div>
      </main>
    </div>
  );
}
