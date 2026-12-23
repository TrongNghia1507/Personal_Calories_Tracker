"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import { ACTIVITY_MULTIPLIERS, calculateTargets, GOAL_OFFSETS } from "@/lib/nutrition";
import { ActivityLevel, PrimaryGoal, Sex, UserProfile } from "@/lib/types";

interface ProfileTabProps {
  profile: UserProfile;
  onSaveProfile: (profile: UserProfile) => Promise<void>;
}

export function ProfileTab({ profile, onSaveProfile }: ProfileTabProps) {
  const [draft, setDraft] = useState<UserProfile>(profile);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  const targets = calculateTargets(draft);
  const totalPct = draft.protein_pct + draft.carb_pct + draft.fat_pct;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(false);
    try {
      await onSaveProfile(draft);
      setSavedMsg(true);
      setTimeout(() => setSavedMsg(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-4">
      {/* Auto-calculated Targets Summary */}
      <div className="bg-[#2C3E50] text-white rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-300">Mục tiêu Calo mỗi ngày</div>
            <div className="text-3xl font-extrabold mt-0.5">
              {targets.dailyCalories.toLocaleString("vi-VN")}{" "}
              <span className="text-sm font-normal text-amber-200">kcal</span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-300">BMI hiện tại</div>
            <div className="text-xl font-bold">{targets.bmi}</div>
            <div className="text-[11px] text-amber-200">{targets.bmiCategory}</div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/15 text-center">
          <div className="bg-white/10 rounded-xl p-2">
            <div className="text-[11px] text-slate-200">BMR</div>
            <div className="text-sm font-bold">{targets.bmr.toLocaleString("vi-VN")}</div>
          </div>
          <div className="bg-white/10 rounded-xl p-2">
            <div className="text-[11px] text-slate-200">TDEE</div>
            <div className="text-sm font-bold">{targets.tdee.toLocaleString("vi-VN")}</div>
          </div>
          <div className="bg-white/10 rounded-xl p-2">
            <div className="text-[11px] text-slate-200">Mục tiêu cân</div>
            <div className="text-sm font-bold">
              {targets.weightChange > 0 ? `+${targets.weightChange}` : targets.weightChange} kg
            </div>
          </div>
        </div>
      </div>

      {/* Editable Profile Inputs */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <h2 className="text-sm font-bold text-[#2C3E50]">1. Thông số cá nhân</h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Giới tính</label>
            <select
              value={draft.sex}
              onChange={(e) => setDraft({ ...draft, sex: e.target.value as Sex })}
              className="w-full px-3 py-2 rounded-xl bg-[#FEF9E7] border border-amber-200 text-sm font-semibold text-[#0B5345]"
            >
              <option value="Nam">Nam</option>
              <option value="Nữ">Nữ</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Tuổi</label>
            <input
              type="number"
              value={draft.age}
              onChange={(e) => setDraft({ ...draft, age: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl bg-[#FEF9E7] border border-amber-200 text-sm font-semibold text-[#0B5345]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Chiều cao (cm)</label>
            <input
              type="number"
              value={draft.height_cm}
              onChange={(e) => setDraft({ ...draft, height_cm: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl bg-[#FEF9E7] border border-amber-200 text-sm font-semibold text-[#0B5345]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Cân nặng đầu năm (kg)</label>
            <input
              type="number"
              step="0.1"
              value={draft.start_weight_kg}
              onChange={(e) => setDraft({ ...draft, start_weight_kg: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl bg-[#FEF9E7] border border-amber-200 text-sm font-semibold text-[#0B5345]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Cân nặng mục tiêu (kg)</label>
            <input
              type="number"
              step="0.1"
              value={draft.target_weight_kg}
              onChange={(e) => setDraft({ ...draft, target_weight_kg: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl bg-[#FEF9E7] border border-amber-200 text-sm font-semibold text-[#0B5345]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Mức độ vận động</label>
            <select
              value={draft.activity_level}
              onChange={(e) => setDraft({ ...draft, activity_level: e.target.value as ActivityLevel })}
              className="w-full px-3 py-2 rounded-xl bg-[#FEF9E7] border border-amber-200 text-sm font-semibold text-[#0B5345]"
            >
              {Object.keys(ACTIVITY_MULTIPLIERS).map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Mục tiêu chính</label>
            <select
              value={draft.primary_goal}
              onChange={(e) => setDraft({ ...draft, primary_goal: e.target.value as PrimaryGoal })}
              className="w-full px-3 py-2 rounded-xl bg-[#FEF9E7] border border-amber-200 text-sm font-semibold text-[#0B5345]"
            >
              {Object.keys(GOAL_OFFSETS).map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Macro Split */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#2C3E50]">2. Tỷ lệ Macro mục tiêu (%)</h2>
          <span
            className={`text-xs font-bold ${
              totalPct === 100 ? "text-emerald-700" : "text-red-600"
            }`}
          >
            Tổng: {totalPct}%
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="p-2.5 rounded-xl bg-[#F7F9FB] border border-slate-200 text-center">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Đạm (%)</label>
            <input
              type="number"
              value={draft.protein_pct}
              onChange={(e) => setDraft({ ...draft, protein_pct: Number(e.target.value) })}
              className="w-full text-center py-1.5 rounded-lg bg-[#FEF9E7] border border-amber-200 text-sm font-bold text-[#0B5345]"
            />
            <div className="text-xs font-bold text-[#1B4F72] mt-1.5">{targets.proteinGrams}g / ngày</div>
          </div>

          <div className="p-2.5 rounded-xl bg-[#F7F9FB] border border-slate-200 text-center">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Tinh bột (%)</label>
            <input
              type="number"
              value={draft.carb_pct}
              onChange={(e) => setDraft({ ...draft, carb_pct: Number(e.target.value) })}
              className="w-full text-center py-1.5 rounded-lg bg-[#FEF9E7] border border-amber-200 text-sm font-bold text-[#0B5345]"
            />
            <div className="text-xs font-bold text-[#1B4F72] mt-1.5">{targets.carbGrams}g / ngày</div>
          </div>

          <div className="p-2.5 rounded-xl bg-[#F7F9FB] border border-slate-200 text-center">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Béo (%)</label>
            <input
              type="number"
              value={draft.fat_pct}
              onChange={(e) => setDraft({ ...draft, fat_pct: Number(e.target.value) })}
              className="w-full text-center py-1.5 rounded-lg bg-[#FEF9E7] border border-amber-200 text-sm font-bold text-[#0B5345]"
            />
            <div className="text-xs font-bold text-[#1B4F72] mt-1.5">{targets.fatGrams}g / ngày</div>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving || totalPct !== 100}
          className="w-full py-3 rounded-xl bg-[#2C3E50] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#34495E] transition disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? "Đang lưu..." : savedMsg ? "Đã lưu & đồng bộ!" : "Lưu hồ sơ cá nhân"}
        </button>
      </div>
    </form>
  );
}
