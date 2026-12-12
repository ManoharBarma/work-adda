import Link from "next/link";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#FBF9F5] flex flex-col md:flex-row font-sans text-[#0F172A]">
      {/* Sidebar for Desktop */}
      <aside className="w-64 bg-white border-r border-[#E8E3DA] flex flex-col hidden md:flex shrink-0 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
        {/* Brand Header */}
        <div className="p-6 border-b border-[#E8E3DA] flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#FFF7ED] border border-[#FED7AA] flex items-center justify-center text-lg font-bold text-[#EA580C] shadow-sm">
            WA
          </div>
          <div>
            <h2 className="text-base font-bold text-[#0F172A] tracking-tight">Work Adda Admin</h2>
            <p className="text-xs text-[#64748B]">Sircilla Directory Control</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
            Overview & Management
          </div>

          <Link
            href="/admin#workers"
            className="flex items-center gap-3 px-3.5 py-2.5 text-sm font-semibold rounded-xl text-[#0F172A] hover:bg-[#FBF9F5] transition active:scale-[0.98]"
          >
            <span className="w-8 h-8 rounded-lg bg-[#FFF7ED] text-[#EA580C] flex items-center justify-center text-sm">
              📊
            </span>
            <span>Dashboard</span>
          </Link>

          <Link
            href="/admin/worker/new"
            className="flex items-center gap-3 px-3.5 py-2.5 text-sm font-semibold rounded-xl text-[#0F172A] hover:bg-[#FBF9F5] transition active:scale-[0.98]"
          >
            <span className="w-8 h-8 rounded-lg bg-[#FBF9F5] text-[#0F172A] flex items-center justify-center text-sm border border-[#E8E3DA]">
              ➕
            </span>
            <span>Add Worker</span>
          </Link>

          <Link
            href="/admin#categories"
            className="flex items-center gap-3 px-3.5 py-2.5 text-sm font-semibold rounded-xl text-[#0F172A] hover:bg-[#FBF9F5] transition active:scale-[0.98]"
          >
            <span className="w-8 h-8 rounded-lg bg-[#FBF9F5] text-[#0F172A] flex items-center justify-center text-sm border border-[#E8E3DA]">
              📁
            </span>
            <span>Categories</span>
          </Link>

          <Link
            href="/admin#localities"
            className="flex items-center gap-3 px-3.5 py-2.5 text-sm font-semibold rounded-xl text-[#0F172A] hover:bg-[#FBF9F5] transition active:scale-[0.98]"
          >
            <span className="w-8 h-8 rounded-lg bg-[#FBF9F5] text-[#0F172A] flex items-center justify-center text-sm border border-[#E8E3DA]">
              📍
            </span>
            <span>Localities</span>
          </Link>

          <Link
            href="/admin#reports"
            className="flex items-center gap-3 px-3.5 py-2.5 text-sm font-semibold rounded-xl text-[#0F172A] hover:bg-[#FBF9F5] transition active:scale-[0.98]"
          >
            <span className="w-8 h-8 rounded-lg bg-[#FBF9F5] text-[#0F172A] flex items-center justify-center text-sm border border-[#E8E3DA]">
              🚩
            </span>
            <span>Reports</span>
          </Link>

          <div className="pt-4 border-t border-[#E8E3DA] my-2"></div>

          <Link
            href="/"
            className="flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-xl text-[#64748B] hover:text-[#0F172A] hover:bg-[#FBF9F5] transition"
            target="_blank"
          >
            <span className="w-8 h-8 rounded-lg bg-[#FBF9F5] flex items-center justify-center text-sm border border-[#E8E3DA]">
              🏠
            </span>
            <span>View Public Site</span>
            <span className="ml-auto text-xs text-[#B0B0B0]">↗</span>
          </Link>
        </nav>

        {/* User Footer Profile */}
        <div className="p-4 border-t border-[#E8E3DA] bg-[#FAFAFA]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#EA580C] text-white flex items-center justify-center font-bold text-xs shadow-sm">
              AD
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-[#0F172A] truncate">Administrator</p>
              <p className="text-[11px] text-[#64748B] truncate">admin@workadda.local</p>
            </div>
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden bg-white border-b border-[#E8E3DA] px-4 py-3 sticky top-0 z-20 flex justify-between items-center shadow-sm">
        <Link href="/admin" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[#FFF7ED] border border-[#FED7AA] flex items-center justify-center text-xs font-bold text-[#EA580C]">
            WA
          </div>
          <span className="font-bold text-sm text-[#0F172A]">Admin Dashboard</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="text-xs bg-[#FBF9F5] border border-[#E8E3DA] text-[#334155] px-2.5 py-1.5 rounded-full font-medium"
          >
            Public Site ↗
          </Link>
        </div>
      </header>

      {/* Mobile Horizontal Navigation Tabs */}
      <div className="md:hidden bg-white border-b border-[#E8E3DA] px-3 py-2 flex items-center gap-2 overflow-x-auto hide-scrollbar sticky top-[53px] z-10 text-xs">
        <Link href="/admin#workers" className="px-3 py-1.5 rounded-full bg-[#FFF7ED] text-[#EA580C] font-semibold shrink-0">
          📊 Dashboard
        </Link>
        <Link href="/admin/worker/new" className="px-3 py-1.5 rounded-full bg-[#FBF9F5] text-[#334155] font-medium shrink-0">
          ➕ Add Worker
        </Link>
        <Link href="/admin#categories" className="px-3 py-1.5 rounded-full bg-[#FBF9F5] text-[#334155] font-medium shrink-0">
          📁 Categories
        </Link>
        <Link href="/admin#localities" className="px-3 py-1.5 rounded-full bg-[#FBF9F5] text-[#334155] font-medium shrink-0">
          📍 Localities
        </Link>
        <Link href="/admin#reports" className="px-3 py-1.5 rounded-full bg-[#FBF9F5] text-[#334155] font-medium shrink-0">
          🚩 Reports
        </Link>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-auto md:h-screen overflow-y-auto">
        {/* Desktop Top Bar */}
        <header className="hidden md:flex bg-white/80 backdrop-blur-md border-b border-[#E8E3DA] px-8 py-4 justify-between items-center sticky top-0 z-10">
          <div>
            <h1 className="text-xl font-bold text-[#0F172A]">Management Console</h1>
            <p className="text-xs text-[#64748B]">Overview of workers, activity, and platform metrics</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 bg-[#ECFDF5] text-[#059669] px-3 py-1 rounded-full text-xs font-semibold border border-[#A7F3D0]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#059669] animate-pulse"></span>
              Live Sync
            </span>
          </div>
        </header>

        {/* Content Body */}
        <div className="flex-1 pb-16">
          {children}
        </div>
      </main>
    </div>
  );
}
