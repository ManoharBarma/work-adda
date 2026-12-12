export default function CategoryLoading() {
  return (
    <main className="min-h-screen bg-[#FBF9F5] pb-28">
      <div className="bg-[#FBF9F5] border-b border-[#E8E3DA] px-4 sm:px-6 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="skeleton w-10 h-10 rounded-xl" />
            <div className="space-y-1.5">
              <div className="skeleton h-4 w-32 rounded-lg" />
              <div className="skeleton h-3 w-20 rounded-lg" />
            </div>
          </div>
          <div className="skeleton h-7 w-24 rounded-full" />
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex gap-2 overflow-hidden">
        {[88, 72, 104, 80, 96].map((w, i) => (
          <div key={i} className="skeleton h-8 rounded-xl shrink-0" style={{ width: w }} />
        ))}
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 gap-3.5 mt-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl border border-[#E8E3DA] p-4 space-y-3"
          >
            <div className="flex items-start gap-3">
              <div className="skeleton w-14 h-14 rounded-2xl shrink-0" />
              <div className="flex-1 space-y-2 pt-1">
                <div className="skeleton h-4 w-3/4 rounded-lg" />
                <div className="skeleton h-3 w-1/2 rounded-lg" />
                <div className="flex gap-2 mt-2">
                  <div className="skeleton h-6 w-20 rounded-lg" />
                  <div className="skeleton h-6 w-16 rounded-lg" />
                </div>
              </div>
              <div className="skeleton w-9 h-9 rounded-full shrink-0" />
            </div>
            <div className="pt-2 border-t border-[#F3EFE8] flex gap-2">
              <div className="skeleton flex-1 h-10 rounded-xl" />
              <div className="skeleton flex-1 h-10 rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
