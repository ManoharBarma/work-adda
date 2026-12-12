"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createCategory } from "@/app/actions/worker";

export default function CategoryClient({ initialCategories }: { initialCategories: any[] }) {
  const router = useRouter();
  const [categories, setCategories] = useState(initialCategories);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ text: string, type: "success" | "error" } | null>(null);

  useEffect(() => {
    setCategories(initialCategories);
  }, [initialCategories]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    const form = e.currentTarget;
    const formData = new FormData(form);
    try {
      const res = await createCategory(formData);
      if (res?.success === false) {
        setMessage({ text: res.error || "Failed to create category", type: "error" });
      } else {
        if (res?.category) {
          setCategories((prev) => [...prev, res.category]);
        }
        setMessage({ text: "Category added successfully!", type: "success" });
        form.reset();
        router.refresh();
      }
    } catch (err: any) {
      setMessage({ text: err.message || "Failed to create category", type: "error" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Create Category Form Card */}
      <div className="bg-white p-6 rounded-2xl border border-[#E8E3DA] shadow-[0_2px_8px_rgba(0,0,0,0.04)] h-fit">
        <div className="flex items-center gap-2 mb-4">
          <span className="w-8 h-8 rounded-full bg-[#FFF7ED] text-[#EA580C] flex items-center justify-center text-sm font-bold">
            ➕
          </span>
          <div>
            <h3 className="font-bold text-base text-[#0F172A]">Add New Category</h3>
            <p className="text-xs text-[#64748B]">Create a new trade or skill bucket</p>
          </div>
        </div>
        
        {message && (
          <div className={`p-3.5 rounded-xl mb-4 text-xs font-semibold border ${
            message.type === 'success' 
              ? 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]' 
              : 'bg-red-50 text-red-700 border-red-200'
          }`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#334155] mb-1">
              Category Name (English) <span className="text-[#EA580C]">*</span>
            </label>
            <input 
              name="nameEnglish" 
              type="text" 
              required 
              placeholder="e.g. Electrician, Carpenter" 
              className="w-full bg-[#FBF9F5] border border-[#E8E3DA] px-3.5 py-2.5 rounded-xl text-sm text-[#0F172A] placeholder:text-[#B0B0B0] focus:outline-none focus:bg-white focus:border-[#0F172A] transition" 
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#334155] mb-1">
              Category Name (Telugu) <span className="text-[#EA580C]">*</span>
            </label>
            <input 
              name="nameTelugu" 
              type="text" 
              required 
              placeholder="e.g. ఎలక్ట్రీషియన్, కార్పెంటర్" 
              className="w-full bg-[#FBF9F5] border border-[#E8E3DA] px-3.5 py-2.5 rounded-xl text-sm text-[#0F172A] placeholder:text-[#B0B0B0] focus:outline-none focus:bg-white focus:border-[#0F172A] transition" 
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#334155] mb-1">
              Icon (Emoji or Identifier) <span className="text-[#EA580C]">*</span>
            </label>
            <input 
              name="icon" 
              type="text" 
              required 
              placeholder="e.g. ⚡, 🪚, 🚰" 
              className="w-full bg-[#FBF9F5] border border-[#E8E3DA] px-3.5 py-2.5 rounded-xl text-sm text-[#0F172A] placeholder:text-[#B0B0B0] focus:outline-none focus:bg-white focus:border-[#0F172A] transition" 
            />
          </div>
          
          <button 
            type="submit" 
            disabled={isSubmitting}
            className="w-full mt-2 bg-[#EA580C] hover:bg-[#C2410C] active:bg-[#9A3412] text-white font-semibold py-2.5 rounded-full text-sm shadow-[0_2px_8px_rgba(255,56,92,0.25)] transition active:scale-[0.98] disabled:opacity-50"
          >
            {isSubmitting ? "Adding Category..." : "Add Category"}
          </button>
        </form>
      </div>

      {/* Categories Table Card */}
      <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E8E3DA] shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
        <div className="p-5 border-b border-[#E8E3DA] flex justify-between items-center bg-[#FAFAFA]">
          <div>
            <h3 className="font-bold text-sm text-[#0F172A]">Active Categories</h3>
            <p className="text-xs text-[#64748B]">Current categories visible on home & search</p>
          </div>
          <span className="text-xs bg-white border border-[#E8E3DA] px-3 py-1 rounded-full font-semibold text-[#334155]">
            {categories.length} Total
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E8E3DA] bg-[#FAFAFA] text-xs font-semibold text-[#64748B] uppercase tracking-wider">
                <th className="p-4 w-16 text-center">Icon</th>
                <th className="p-4">English Name</th>
                <th className="p-4">Telugu Name</th>
                <th className="p-4">Slug Identifier</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E3DA] text-sm">
              {categories.map(c => (
                <tr key={c.id} className="hover:bg-[#FAFAFA] transition">
                  <td className="p-4 text-center text-2xl">{c.icon}</td>
                  <td className="p-4 font-bold text-[#0F172A]">{c.nameEnglish}</td>
                  <td className="p-4 text-[#334155] leading-relaxed">{c.nameTelugu}</td>
                  <td className="p-4">
                    <span className="text-xs font-mono bg-[#FBF9F5] text-[#64748B] px-2.5 py-1 rounded-full border border-[#E8E3DA]">
                      {c.slug}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
