"use client";

import { useMemo, useState } from "react";
import { Edit2, Plus, Search, Trash2, X } from "lucide-react";
import { FOOD_CATEGORIES } from "@/lib/nutrition";
import { FoodCategory, FoodItem } from "@/lib/types";

interface FoodDbTabProps {
  foods: FoodItem[];
  onSaveFood: (item: Omit<FoodItem, "id"> & { id?: string }) => Promise<void>;
  onDeleteFood: (id: string) => Promise<void>;
}

const EMPTY_FORM = {
  id: undefined as string | undefined,
  name: "",
  category: "1. Thịt & Tinh bột" as FoodCategory,
  calories_per_100g: "",
  protein_per_100g: "",
  fat_per_100g: "",
  carb_per_100g: "",
  notes: "",
};

export function FoodDbTab({ foods, onSaveFood, onDeleteFood }: FoodDbTabProps) {
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState<string>("ALL");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return foods.filter((f) => {
      const matchCat = filterCat === "ALL" || f.category === filterCat;
      const matchQ = !q || f.name.toLowerCase().includes(q) || f.notes.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [foods, search, filterCat]);

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setErr("");
    setShowForm(true);
  };

  const openEdit = (item: FoodItem) => {
    setForm({
      id: item.id,
      name: item.name,
      category: item.category,
      calories_per_100g: String(item.calories_per_100g),
      protein_per_100g: String(item.protein_per_100g),
      fat_per_100g: String(item.fat_per_100g),
      carb_per_100g: String(item.carb_per_100g),
      notes: item.notes,
    });
    setErr("");
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setErr("Vui lòng nhập tên nguyên liệu.");
      return;
    }
    setSaving(true);
    setErr("");
    try {
      await onSaveFood({
        id: form.id,
        name: form.name.trim(),
        category: form.category,
        calories_per_100g: Number(form.calories_per_100g) || 0,
        protein_per_100g: Number(form.protein_per_100g) || 0,
        fat_per_100g: Number(form.fat_per_100g) || 0,
        carb_per_100g: Number(form.carb_per_100g) || 0,
        notes: form.notes.trim(),
      });
      setShowForm(false);
      setForm(EMPTY_FORM);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : "Không thể lưu nguyên liệu.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header & Search */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#2C3E50]">Kho nguyên liệu (DB)</h2>
            <p className="text-xs text-slate-500">
              Tính trên <strong>100g</strong> • {foods.length} nguyên liệu • Tự động đồng bộ sang Nhật ký
            </p>
          </div>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2C3E50] text-white text-xs sm:text-sm font-semibold hover:bg-[#34495E] transition shrink-0"
          >
            <Plus className="w-4 h-4" />
            Thêm món
          </button>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm nguyên liệu..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F7F9FB] border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2C3E50]"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setFilterCat("ALL")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
              filterCat === "ALL"
                ? "bg-[#2C3E50] text-white"
                : "bg-[#EBF0F5] text-[#2C3E50]"
            }`}
          >
            Tất cả ({foods.length})
          </button>
          {FOOD_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCat(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                filterCat === cat
                  ? "bg-[#2C3E50] text-white"
                  : "bg-[#EBF0F5] text-[#2C3E50]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Add / Edit Modal Card */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border-2 border-[#2C3E50] p-4 shadow-md space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#2C3E50]">
              {form.id ? "Sửa nguyên liệu (trên 100g)" : "Thêm nguyên liệu mới (trên 100g)"}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="p-1 text-slate-400 hover:text-slate-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Tên nguyên liệu *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="VD: Trứng gà nguyên quả"
                className="w-full px-3 py-2 rounded-xl bg-[#FEF9E7] border border-amber-200 text-sm text-[#0B5345] font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Nhóm</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as FoodCategory })}
                className="w-full px-3 py-2 rounded-xl bg-[#FEF9E7] border border-amber-200 text-sm text-[#0B5345] font-medium"
              >
                {FOOD_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Calo (kcal)</label>
              <input
                type="number"
                step="0.1"
                value={form.calories_per_100g}
                onChange={(e) => setForm({ ...form, calories_per_100g: e.target.value })}
                placeholder="0"
                className="w-full px-3 py-2 rounded-xl bg-[#FEF9E7] border border-amber-200 text-sm font-bold text-[#0B5345]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Đạm (g)</label>
              <input
                type="number"
                step="0.1"
                value={form.protein_per_100g}
                onChange={(e) => setForm({ ...form, protein_per_100g: e.target.value })}
                placeholder="0"
                className="w-full px-3 py-2 rounded-xl bg-[#FEF9E7] border border-amber-200 text-sm font-bold text-[#0B5345]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Béo (g)</label>
              <input
                type="number"
                step="0.1"
                value={form.fat_per_100g}
                onChange={(e) => setForm({ ...form, fat_per_100g: e.target.value })}
                placeholder="0"
                className="w-full px-3 py-2 rounded-xl bg-[#FEF9E7] border border-amber-200 text-sm font-bold text-[#0B5345]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Tinh bột (g)</label>
              <input
                type="number"
                step="0.1"
                value={form.carb_per_100g}
                onChange={(e) => setForm({ ...form, carb_per_100g: e.target.value })}
                placeholder="0"
                className="w-full px-3 py-2 rounded-xl bg-[#FEF9E7] border border-amber-200 text-sm font-bold text-[#0B5345]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Ghi chú khi cân</label>
            <input
              type="text"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="VD: Cân lúc còn sống trước khi chế biến"
              className="w-full px-3 py-2 rounded-xl bg-[#FEF9E7] border border-amber-200 text-sm text-[#0B5345]"
            />
          </div>

          {err && <p className="text-xs text-red-600">{err}</p>}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-xl bg-slate-100 text-slate-600 text-sm font-semibold"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-[#2C3E50] text-white text-sm font-semibold hover:bg-[#34495E] transition disabled:opacity-50"
            >
              {saving ? "Đang lưu..." : "Lưu nguyên liệu"}
            </button>
          </div>
        </form>
      )}

      {/* Food List */}
      <div className="space-y-2">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-xs flex items-start justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-bold text-[#2C3E50]">{item.name}</span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#EBF0F5] text-[#4A607A]">
                  {item.category}
                </span>
              </div>
              <div className="mt-1.5 flex items-center gap-3 text-xs flex-wrap">
                <span className="font-bold text-[#1B4F72]">{item.calories_per_100g} kcal</span>
                <span className="text-slate-600">Đạm: <strong>{item.protein_per_100g}g</strong></span>
                <span className="text-slate-600">Béo: <strong>{item.fat_per_100g}g</strong></span>
                <span className="text-slate-600">Tinh bột: <strong>{item.carb_per_100g}g</strong></span>
              </div>
              {item.notes && (
                <p className="text-[11px] text-slate-500 mt-1">{item.notes}</p>
              )}
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => openEdit(item)}
                className="p-1.5 text-slate-400 hover:text-[#2C3E50] rounded-lg transition"
                title="Sửa"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Xóa "${item.name}" khỏi kho nguyên liệu?`)) {
                    onDeleteFood(item.id);
                  }
                }}
                className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg transition"
                title="Xóa"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
