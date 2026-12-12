export default function WorkerLoading() {
  return (
    <main className="min-h-screen bg-[#FBF9F5] pb-32">
      <div className="bg-[#FBF9F5] border-b border-[#E8E3DA] px-4 sm:px-6 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="skeleton w-10 h-10 rounded-xl" />
          <div className="text-center space-y-1.5">
            <div className="skeleton h-4 w-28 mx-auto rounded-lg" />
            <div className="skeleton h-3 w-20 mx-auto rounded-lg" />
          </div>
          <div className="flex gap-2">
            <div className="skeleton w-10 h-10 rounded-xl" />
            <div className="skeleton w-10 h-10 rounded-xl" />
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 mt-5 space-y-4">
        <div className="bg-white rounded-3xl border border-[#E8E3DA] p-6 space-y-4">
          <div className="flex items-center gap-4">
            <div className="skeleton w-20 h-20 rounded-2xl shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-5 w-44 rounded-lg" />
              <div className="skeleton h-4 w-32 rounded-lg" />
              <div className="skeleton h-6 w-28 rounded-full" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#F3EFE8]">
            <div className="skeleton h-16 rounded-2xl" />
            <div className="skeleton h-16 rounded-2xl" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8E3DA] p-5 space-y-2">
          <div className="skeleton h-4 w-24 rounded-lg" />
          <div className="skeleton h-3 w-full rounded-lg" />
          <div className="skeleton h-3 w-5/6 rounded-lg" />
        </div>
      </div>
    </main>
  );
}
