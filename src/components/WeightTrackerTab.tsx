"use client";

import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { MonthlyWeight, UserProfile } from "@/lib/types";

interface WeightTrackerTabProps {
  profile: UserProfile;
  monthlyWeights: MonthlyWeight[];
  onSaveMonth: (month: number, actual_weight_kg: number | null, notes: string) => Promise<void>;
}

export function WeightTrackerTab({
  profile,
  monthlyWeights,
  onSaveMonth,
}: WeightTrackerTabProps) {
  const [editingMonth, setEditingMonth] = useState<number | null>(null);
  const [valWeight, setValWeight] = useState("");
  const [valNotes, setValNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const rows = useMemo(() => {
    const heightM = profile.height_cm / 100;
    return Array.from({ length: 12 }, (_, idx) => {
      const m = idx + 1;
      const found = monthlyWeights.find((w) => w.month === m);
      const target = +(
        profile.start_weight_kg +
        ((profile.target_weight_kg - profile.start_weight_kg) * idx) / 11
      ).toFixed(1);
      const actual = found?.actual_weight_kg ?? null;
      const bmi = actual && heightM > 0 ? +(actual / (heightM * heightM)).toFixed(1) : null;
      const toGoal = actual !== null ? +(actual - profile.target_weight_kg).toFixed(1) : null;

      return {
        month: m,
        label: `T${m}`,
        fullLabel: `Tháng ${m}/2027`,
        target,
        actual,
        bmi,
        toGoal,
        notes: found?.notes || "",
      };
    });
  }, [profile, monthlyWeights]);

  const startEdit = (r: (typeof rows)[number]) => {
    setEditingMonth(r.month);
    setValWeight(r.actual !== null ? String(r.actual) : "");
    setValNotes(r.notes);
  };

  const handleSave = async (month: number) => {
    setSaving(true);
    try {
      const parsed = valWeight.trim() === "" ? null : Number(valWeight);
      await onSaveMonth(month, parsed, valNotes.trim());
      setEditingMonth(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Chart Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
        <h2 className="text-base font-bold text-[#2C3E50]">Biểu đồ Cân nặng 2027</h2>
        <p className="text-xs text-slate-500 mb-3">
          Mục tiêu: {profile.start_weight_kg} kg → {profile.target_weight_kg} kg
        </p>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={rows} margin={{ top: 5, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#4A607A" }} />
              <YAxis domain={["dataMin - 2", "dataMax + 2"]} tick={{ fontSize: 11, fill: "#4A607A" }} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Line
                type="monotone"
                dataKey="target"
                name="Mục tiêu (kg)"
                stroke="#94A3B8"
                strokeDasharray="5 5"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="actual"
                name="Thực tế (kg)"
                stroke="#2C3E50"
                strokeWidth={3}
                connectNulls
                dot={{ r: 4, fill: "#2C3E50" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 12-Month Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-4 py-3 bg-[#2C3E50] text-white text-sm font-bold">
          Cập nhật cân nặng từng tháng (Bấm vào tháng để nhập)
        </div>
        <div className="divide-y divide-slate-100">
          {rows.map((r) => {
            const isEditing = editingMonth === r.month;
            return (
              <div key={r.month} className="p-3.5">
                {isEditing ? (
                  <div className="space-y-2.5 bg-[#FEF9E7] p-3 rounded-xl border border-amber-200">
                    <div className="text-xs font-bold text-[#2C3E50]">{r.fullLabel}</div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        step="0.1"
                        value={valWeight}
                        onChange={(e) => setValWeight(e.target.value)}
                        placeholder="Cân thực tế (kg)"
                        className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-sm font-bold text-[#0B5345]"
                      />
                      <input
                        type="text"
                        value={valNotes}
                        onChange={(e) => setValNotes(e.target.value)}
                        placeholder="Ghi chú..."
                        className="px-3 py-2 rounded-lg bg-white border border-slate-200 text-sm text-[#0B5345]"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingMonth(null)}
                        className="px-3 py-1.5 rounded-lg bg-white text-xs font-semibold text-slate-600"
                      >
                        Hủy
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleSave(r.month)}
                        className="px-3.5 py-1.5 rounded-lg bg-[#2C3E50] text-white text-xs font-semibold"
                      >
                        Lưu
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => startEdit(r)}
                    className="w-full flex items-center justify-between gap-2 text-left hover:opacity-80 transition"
                  >
                    <div>
                      <div className="text-sm font-bold text-[#2C3E50]">{r.fullLabel}</div>
                      <div className="text-[11px] text-slate-500">
                        Mục tiêu: {r.target} kg {r.notes ? `• ${r.notes}` : ""}
                      </div>
                    </div>
                    <div className="text-right">
                      {r.actual !== null ? (
                        <>
                          <div className="text-sm font-bold text-[#1B4F72]">{r.actual} kg</div>
                          <div className="text-[11px] text-slate-500">
                            BMI {r.bmi} • Còn {r.toGoal && r.toGoal > 0 ? `+${r.toGoal}` : r.toGoal} kg
                          </div>
                        </>
                      ) : (
                        <span className="text-xs px-2.5 py-1 rounded-lg bg-[#FEF9E7] text-[#0B5345] font-semibold border border-amber-200">
                          + Nhập
                        </span>
                      )}
                    </div>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
