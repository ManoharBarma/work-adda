"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getApprovedWorkersByIds } from "@/app/actions/worker";
import { getSavedWorkerIds, subscribeSavedWorkers } from "@/lib/savedWorkers";
import WorkerCard, { WorkerCardData } from "@/components/WorkerCard";
import WorkerPreviewSheet from "@/components/WorkerPreviewSheet";
import { IconHeart } from "@/components/Icons";

export default function SavedWorkersClient() {
  const [workers, setWorkers] = useState<WorkerCardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [previewWorker, setPreviewWorker] = useState<WorkerCardData | null>(null);

  useEffect(() => {
    let active = true;

    const loadSaved = async () => {
      const ids = getSavedWorkerIds();
      if (ids.length === 0) {
        if (active) {
          setWorkers([]);
          setLoading(false);
        }
        return;
      }

      try {
        const data = await getApprovedWorkersByIds(ids);
        if (active) {
          const byId = new Map(data.map((w) => [w.id, w]));
          const ordered = ids
            .map((id) => byId.get(id))
            .filter((w): w is NonNullable<typeof w> => Boolean(w));
          setWorkers(ordered);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadSaved();
    const unsub = subscribeSavedWorkers(loadSaved);
    return () => {
      active = false;
      unsub();
    };
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white border border-[#E8E3DA] rounded-2xl p-4 space-y-3">
            <div className="flex gap-3">
              <div className="skeleton w-14 h-14 rounded-2xl shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-4 w-2/3 rounded" />
                <div className="skeleton h-3 w-1/2 rounded" />
              </div>
            </div>
            <div className="skeleton h-10 w-full rounded-xl" />
          </div>
        ))}
      </div>
    );
  }

  if (workers.length === 0) {
    return (
      <div className="bg-white border border-[#E8E3DA] rounded-3xl p-8 text-center shadow-xs mt-4 max-w-md mx-auto">
        <div className="w-14 h-14 bg-[#FFF7ED] text-[#EA580C] rounded-2xl flex items-center justify-center mx-auto mb-3 border border-[#FED7AA]">
          <IconHeart className="w-6 h-6" filled />
        </div>
        <h2 className="font-extrabold text-[#0F172A] text-base mb-1">
          No saved workers yet
        </h2>
        <p className="text-xs text-[#64748B] mb-1 leading-relaxed">
          మీరు ఇంకా ఏ కార్మికుడినీ సేవ్ చేయలేదు
        </p>
        <p className="text-xs text-[#334155] mb-5 max-w-xs mx-auto leading-relaxed">
          Tap the heart icon on any worker card to keep your trusted electricians, plumbers, and drivers handy.
        </p>
        <Link
          href="/"
          className="inline-block bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold px-6 py-3 rounded-xl tap-spring"
        >
          Browse Services
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {workers.map((worker) => (
          <WorkerCard
            key={worker.id}
            worker={worker}
            showCategories
            onQuickPreview={setPreviewWorker}
          />
        ))}
      </div>

      <WorkerPreviewSheet worker={previewWorker} onClose={() => setPreviewWorker(null)} />
    </>
  );
}
