"use client";

import { useMemo, useState } from "react";
import {
  CalendarPlus,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  LockOpen,
  Plus,
  Search,
  Trash2,
  Utensils,
} from "lucide-react";
import { formatDateVN, getTodayISO, MEAL_TYPES } from "@/lib/nutrition";
import { DailyBlock, FoodItem, MealType } from "@/lib/types";

interface DailyLogTabProps {
  blocks: DailyBlock[];
  foods: FoodItem[];
  dailyTargetCalories: number;
  onCreateBlock: (dateISO: string) => Promise<string | void>;
  onAddEntry: (blockId: string, food: FoodItem, meal: MealType, grams: number) => Promise<void>;
  onDeleteEntry: (blockId: string, entryId: string) => Promise<void>;
  onToggleBlockStatus: (blockId: string, nextStatus: "open" | "closed") => Promise<void>;
  onDeleteBlock: (blockId: string) => Promise<void>;
}

export function DailyLogTab({
  blocks,
  foods,
  dailyTargetCalories,
  onCreateBlock,
  onAddEntry,
  onDeleteEntry,
  onToggleBlockStatus,
  onDeleteBlock,
}: DailyLogTabProps) {
  const today = getTodayISO();
  const [customDate, setCustomDate] = useState(today);
  const [showCustomDate, setShowCustomDate] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(blocks[0]?.id ?? null);
  const [busy, setBusy] = useState(false);

  // Per-block entry form state
  const [meal, setMeal] = useState<MealType>("Trưa");
  const [searchFood, setSearchFood] = useState("");
  const [selectedFoodId, setSelectedFoodId] = useState<string>(foods[0]?.id ?? "");
  const [grams, setGrams] = useState<string>("200");

  const hasTodayBlock = blocks.some((b) => b.log_date === today);

  const filteredFoods = useMemo(() => {
    const q = searchFood.trim().toLowerCase();
    if (!q) return foods;
    return foods.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
    );
  }, [foods, searchFood]);

  const activeFood = useMemo(() => {
    return (
      filteredFoods.find((f) => f.id === selectedFoodId) ||
      filteredFoods[0] ||
      foods[0] ||
      null
    );
  }, [filteredFoods, selectedFoodId, foods]);

  const previewGrams = Number(grams) > 0 ? Number(grams) : 0;
  const previewKcal = activeFood ? Math.round((activeFood.calories_per_100g * previewGrams) / 100) : 0;
  const previewProt = activeFood ? +((activeFood.protein_per_100g * previewGrams) / 100).toFixed(1) : 0;

  const handleCreate = async (dateStr: string) => {
    if (!dateStr) return;
    setBusy(true);
    try {
      const createdId = await onCreateBlock(dateStr);
      if (createdId) setExpandedId(createdId);
      setShowCustomDate(false);
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitEntry = async (e: React.FormEvent, blockId: string) => {
    e.preventDefault();
    const g = Number(grams);
    if (!activeFood || !(g > 0)) return;
    setBusy(true);
    try {
      await onAddEntry(blockId, activeFood, meal, g);
      setGrams("100");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Action Card: Tạo ngày mới */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#2C3E50]">Nhật ký theo ngày (Block)</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Mục tiêu hiện tại: <strong className="text-[#1B4F72]">{dailyTargetCalories.toLocaleString("vi-VN")} kcal/ngày</strong>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => handleCreate(today)}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2C3E50] text-white text-sm font-semibold hover:bg-[#34495E] transition disabled:opacity-50"
            >
              <CalendarPlus className="w-4 h-4" />
              {hasTodayBlock ? "Mở ngày hôm nay" : "Tạo ngày hôm nay"}
            </button>
            <button
              type="button"
              onClick={() => setShowCustomDate((v) => !v)}
              className="px-3 py-2.5 rounded-xl bg-[#EBF0F5] text-[#2C3E50] text-xs font-semibold hover:bg-slate-200 transition"
            >
              Ngày khác
            </button>
          </div>
        </div>

        {showCustomDate && (
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2">
            <input
              type="date"
              value={customDate}
              onChange={(e) => setCustomDate(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl bg-[#FEF9E7] border border-amber-200 text-sm text-[#0B5345] font-medium"
            />
            <button
              type="button"
              disabled={busy}
              onClick={() => handleCreate(customDate)}
              className="px-4 py-2 rounded-xl bg-[#4A607A] text-white text-sm font-semibold hover:bg-[#2C3E50] transition"
            >
              Tạo block
            </button>
          </div>
        )}
      </div>

      {/* Empty State */}
      {blocks.length === 0 && (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center">
          <Utensils className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-semibold text-[#2C3E50]">Chưa có ngày nào được tạo</p>
          <p className="text-xs text-slate-500 mt-1">
            Bấm <strong>Tạo ngày hôm nay</strong> ở trên để mở block và bắt đầu ghi món ăn.
          </p>
        </div>
      )}

      {/* List of Daily Blocks */}
      <div className="space-y-3">
        {blocks.map((block) => {
          const isOpen = block.status === "open";
          const isExpanded = expandedId === block.id || (expandedId === null && block.log_date === today);

          const totalKcal = block.entries.reduce((s, e) => s + e.calories, 0);
          const totalProt = block.entries.reduce((s, e) => s + e.protein_g, 0);
          const totalFat = block.entries.reduce((s, e) => s + e.fat_g, 0);
          const totalCarb = block.entries.reduce((s, e) => s + e.carb_g, 0);
          const totalGrams = block.entries.reduce((s, e) => s + e.grams, 0);

          const diff = Math.round(totalKcal - block.target_calories_snapshot); // > 0 là DƯ, < 0 là THIẾU
          const isOver = diff > 0;
          const pct = block.target_calories_snapshot > 0
            ? Math.min(100, Math.round((totalKcal / block.target_calories_snapshot) * 100))
            : 0;

          return (
            <div
              key={block.id}
              className={`bg-white rounded-2xl border shadow-sm overflow-hidden transition ${
                isOpen ? "border-[#2C3E50]/30" : "border-slate-200"
              }`}
            >
              {/* Block Header */}
              <button
                type="button"
                onClick={() => setExpandedId(isExpanded ? "" : block.id)}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-2 text-left hover:bg-slate-50/70 transition"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-[#2C3E50]">
                      {formatDateVN(block.log_date)}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        isOpen
                          ? "bg-amber-100 text-amber-800"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {isOpen ? "Đang ghi" : "Đã chốt"}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-1 flex items-center gap-2 flex-wrap">
                    <span>
                      Đã ăn: <strong className="text-[#1B4F72]">{Math.round(totalKcal).toLocaleString("vi-VN")}</strong> /{" "}
                      {Math.round(block.target_calories_snapshot).toLocaleString("vi-VN")} kcal
                    </span>
                    <span>•</span>
                    <span className={isOver ? "text-red-600 font-semibold" : "text-emerald-700 font-semibold"}>
                      {diff === 0
                        ? "Đạt đúng mục tiêu"
                        : isOver
                        ? `Dư +${Math.abs(diff).toLocaleString("vi-VN")} kcal`
                        : `Thiếu ${Math.abs(diff).toLocaleString("vi-VN")} kcal`}
                    </span>
                  </div>
                </div>
                <div className="text-slate-400 shrink-0">
                  {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </div>
              </button>

              {/* Progress bar */}
              <div className="h-1.5 bg-slate-100 w-full">
                <div
                  className={`h-full transition-all duration-300 ${
                    isOver ? "bg-red-500" : "bg-[#2C3E50]"
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>

              {/* Expanded Content */}
              {isExpanded && (
                <div className="p-4 space-y-4 border-t border-slate-100">
                  {/* Summary Banner (especially prominent when closed) */}
                  <div
                    className={`rounded-xl p-3.5 border ${
                      !isOpen
                        ? isOver
                          ? "bg-red-50/70 border-red-200"
                          : "bg-emerald-50/70 border-emerald-200"
                        : "bg-[#F7F9FB] border-slate-200"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-bold uppercase tracking-wide text-[#2C3E50]">
                        {isOpen ? "Tạm tính trong ngày" : "Tổng kết cuối ngày (Đã chốt)"}
                      </span>
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                          diff === 0
                            ? "bg-emerald-600 text-white"
                            : isOver
                            ? "bg-red-600 text-white"
                            : "bg-emerald-600 text-white"
                        }`}
                      >
                        {diff === 0
                          ? "Chuẩn mục tiêu"
                          : isOver
                          ? `Dư +${Math.abs(diff).toLocaleString("vi-VN")} kcal`
                          : `Thiếu -${Math.abs(diff).toLocaleString("vi-VN")} kcal`}
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-2 text-center">
                      <div className="bg-white rounded-lg p-2 border border-slate-100">
                        <div className="text-[11px] text-slate-500">Tổng Calo</div>
                        <div className="text-sm font-bold text-[#1B4F72]">
                          {Math.round(totalKcal).toLocaleString("vi-VN")}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          / {Math.round(block.target_calories_snapshot)}
                        </div>
                      </div>
                      <div className="bg-white rounded-lg p-2 border border-slate-100">
                        <div className="text-[11px] text-slate-500">Đạm</div>
                        <div className="text-sm font-bold text-[#2C3E50]">{totalProt.toFixed(1)}g</div>
                        <div className="text-[10px] text-slate-400">/ {block.target_protein_g}g</div>
                      </div>
                      <div className="bg-white rounded-lg p-2 border border-slate-100">
                        <div className="text-[11px] text-slate-500">Béo</div>
                        <div className="text-sm font-bold text-[#2C3E50]">{totalFat.toFixed(1)}g</div>
                        <div className="text-[10px] text-slate-400">/ {block.target_fat_g}g</div>
                      </div>
                      <div className="bg-white rounded-lg p-2 border border-slate-100">
                        <div className="text-[11px] text-slate-500">Tinh bột</div>
                        <div className="text-sm font-bold text-[#2C3E50]">{totalCarb.toFixed(1)}g</div>
                        <div className="text-[10px] text-slate-400">/ {block.target_carb_g}g</div>
                      </div>
                    </div>
                  </div>

                  {/* Quick Add Form (only when block is open) */}
                  {isOpen && (
                    <form
                      onSubmit={(e) => handleSubmitEntry(e, block.id)}
                      className="rounded-xl bg-[#FEF9E7]/70 border border-amber-200/80 p-3.5 space-y-3"
                    >
                      <div className="text-xs font-bold text-[#2C3E50]">Thêm món vào ngày này</div>

                      {/* Meal Pills */}
                      <div className="grid grid-cols-4 gap-1.5">
                        {MEAL_TYPES.map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setMeal(m)}
                            className={`py-1.5 rounded-lg text-xs font-semibold transition ${
                              meal === m
                                ? "bg-[#2C3E50] text-white"
                                : "bg-white text-slate-600 border border-slate-200"
                            }`}
                          >
                            {m}
                          </button>
                        ))}
                      </div>

                      {/* Search & Select Food from DB */}
                      <div className="space-y-2">
                        <div className="relative">
                          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={searchFood}
                            onChange={(e) => setSearchFood(e.target.value)}
                            placeholder="Tìm nhanh nguyên liệu trong DB..."
                            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2C3E50]"
                          />
                        </div>
                        <select
                          value={activeFood?.id ?? ""}
                          onChange={(e) => setSelectedFoodId(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-medium text-[#0B5345] focus:outline-none focus:ring-2 focus:ring-[#2C3E50]"
                        >
                          {filteredFoods.map((f) => (
                            <option key={f.id} value={f.id}>
                              {f.name} ({f.calories_per_100g} kcal/100g)
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Grams + Live preview + Submit */}
                      <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                          <input
                            type="number"
                            min="1"
                            step="1"
                            value={grams}
                            onChange={(e) => setGrams(e.target.value)}
                            placeholder="Khối lượng"
                            className="w-full pl-3 pr-10 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-bold text-[#0B5345] focus:outline-none focus:ring-2 focus:ring-[#2C3E50]"
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                            g
                          </span>
                        </div>
                        <button
                          type="submit"
                          disabled={busy || !activeFood || previewGrams <= 0}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2C3E50] text-white text-sm font-semibold hover:bg-[#34495E] transition disabled:opacity-50"
                        >
                          <Plus className="w-4 h-4" />
                          Thêm
                        </button>
                      </div>

                      {activeFood && previewGrams > 0 && (
                        <div className="text-[11px] text-[#0B5345] flex items-center justify-between">
                          <span>
                            Dự kiến: <strong>+{previewKcal} kcal</strong> • Đạm{" "}
                            <strong>{previewProt}g</strong>
                          </span>
                          <span className="text-slate-500">({activeFood.category})</span>
                        </div>
                      )}
                    </form>
                  )}

                  {/* Entries List */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-slate-500 px-1">
                      <span>Danh sách đã ăn ({block.entries.length} món)</span>
                      <span>Tổng: {Math.round(totalGrams).toLocaleString("vi-VN")} g</span>
                    </div>

                    {block.entries.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-4 bg-slate-50 rounded-xl">
                        Chưa có món nào trong ngày này.
                      </p>
                    ) : (
                      <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden">
                        {block.entries.map((entry) => (
                          <div
                            key={entry.id}
                            className="px-3 py-2.5 bg-white flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#EBF0F5] text-[#2C3E50]">
                                  {entry.meal}
                                </span>
                                <span className="text-sm font-semibold text-[#2C3E50] truncate">
                                  {entry.food_name_snapshot}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-500 mt-0.5">
                                <strong className="text-[#0B5345]">{entry.grams}g</strong> •{" "}
                                <strong className="text-[#1B4F72]">{Math.round(entry.calories)} kcal</strong> • Đạm{" "}
                                {entry.protein_g}g • Béo {entry.fat_g}g • Tinh bột {entry.carb_g}g
                              </div>
                            </div>
                            {isOpen && (
                              <button
                                type="button"
                                onClick={() => onDeleteEntry(block.id, entry.id)}
                                className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg transition shrink-0"
                                title="Xóa món"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Block Footer Actions: Chốt ngày / Mở lại / Xóa */}
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Xóa toàn bộ nhật ký ngày ${formatDateVN(block.log_date)}?`)) {
                          onDeleteBlock(block.id);
                        }
                      }}
                      className="text-xs text-slate-400 hover:text-red-600 px-2 py-1.5 rounded-lg transition"
                    >
                      Xóa ngày
                    </button>

                    {isOpen ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => onToggleBlockStatus(block.id, "closed")}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Chốt ngày
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => onToggleBlockStatus(block.id, "open")}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EBF0F5] text-[#2C3E50] text-xs font-semibold hover:bg-slate-200 transition"
                      >
                        <LockOpen className="w-3.5 h-3.5" />
                        Mở lại để sửa
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
