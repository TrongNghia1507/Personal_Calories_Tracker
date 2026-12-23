"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CalendarDays,
  Cloud,
  CloudOff,
  LineChart,
  RefreshCw,
  User,
} from "lucide-react";
import { DailyLogTab } from "@/components/DailyLogTab";
import { FoodDbTab } from "@/components/FoodDbTab";
import { PinGate } from "@/components/PinGate";
import { ProfileTab } from "@/components/ProfileTab";
import { WeightTrackerTab } from "@/components/WeightTrackerTab";
import {
  calculateTargets,
  DEFAULT_FOOD_ITEMS,
  DEFAULT_MONTHLY_WEIGHTS,
  DEFAULT_PROFILE,
} from "@/lib/nutrition";
import {
  addLogEntry,
  createDailyBlock,
  deleteDailyBlock,
  deleteFoodItem,
  deleteLogEntry,
  loadAllData,
  saveMonthlyWeight,
  saveProfile,
  setBlockStatus,
  upsertFoodItem,
} from "@/lib/store";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { DailyBlock, FoodItem, MealType, MonthlyWeight, UserProfile } from "@/lib/types";

type TabId = "log" | "db" | "profile" | "weight";

export default function HomePage() {
  const [tab, setTab] = useState<TabId>("log");
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [monthlyWeights, setMonthlyWeights] = useState<MonthlyWeight[]>(DEFAULT_MONTHLY_WEIGHTS);
  const [foods, setFoods] = useState<FoodItem[]>(DEFAULT_FOOD_ITEMS);
  const [blocks, setBlocks] = useState<DailyBlock[]>([]);

  const refresh = useCallback(async (silent = false) => {
    if (!silent) setSyncing(true);
    try {
      const data = await loadAllData();
      setProfile(data.profile);
      setMonthlyWeights(data.monthlyWeights);
      setFoods(data.foods);
      setBlocks(data.blocks);
    } catch (err) {
      console.error("Failed to load data:", err);
    } finally {
      setLoading(false);
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    refresh(true);
  }, [refresh]);

  // Realtime 2-way sync across phone & web PC when Supabase is connected
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    const channel = supabase
      .channel("fitness-2027-sync")
      .on("postgres_changes", { event: "*", schema: "public", table: "food_items" }, () => refresh(true))
      .on("postgres_changes", { event: "*", schema: "public", table: "daily_blocks" }, () => refresh(true))
      .on("postgres_changes", { event: "*", schema: "public", table: "daily_log_entries" }, () => refresh(true))
      .on("postgres_changes", { event: "*", schema: "public", table: "user_profile" }, () => refresh(true))
      .on("postgres_changes", { event: "*", schema: "public", table: "monthly_weights" }, () => refresh(true))
      .subscribe();

    return () => {
      supabase?.removeChannel(channel);
    };
  }, [refresh]);

  const targets = useMemo(() => calculateTargets(profile), [profile]);

  const handleCreateBlock = async (dateISO: string): Promise<string | void> => {
    try {
      setErrorMsg(null);
      const created = await createDailyBlock(dateISO, profile);
      await refresh(true);
      return created.id;
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : "Không thể tạo ngày mới.");
    }
  };

  const handleAddEntry = async (blockId: string, food: FoodItem, meal: MealType, grams: number) => {
    try {
      setErrorMsg(null);
      await addLogEntry(blockId, food, meal, grams);
      await refresh(true);
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : "Không thể thêm món.");
    }
  };

  const handleDeleteEntry = async (blockId: string, entryId: string) => {
    await deleteLogEntry(blockId, entryId);
    await refresh(true);
  };

  const handleToggleBlockStatus = async (blockId: string, nextStatus: "open" | "closed") => {
    await setBlockStatus(blockId, nextStatus);
    await refresh(true);
  };

  const handleDeleteBlock = async (blockId: string) => {
    await deleteDailyBlock(blockId);
    await refresh(true);
  };

  const handleSaveFood = async (item: Omit<FoodItem, "id"> & { id?: string }) => {
    await upsertFoodItem(item);
    await refresh(true);
  };

  const handleDeleteFood = async (id: string) => {
    await deleteFoodItem(id);
    await refresh(true);
  };

  const handleSaveProfile = async (next: UserProfile) => {
    await saveProfile(next);
    await refresh(true);
  };

  const handleSaveMonth = async (month: number, actual: number | null, notes: string) => {
    await saveMonthlyWeight(month, actual, notes);
    await refresh(true);
  };

  const navItems: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "log", label: "Nhật ký", icon: CalendarDays },
    { id: "db", label: "Kho DB", icon: BookOpen },
    { id: "profile", label: "Hồ sơ", icon: User },
    { id: "weight", label: "Cân nặng", icon: LineChart },
  ];

  return (
    <PinGate>
      <div className="min-h-screen flex flex-col bg-[#F7F9FB]">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-30 bg-[#2C3E50] text-white shadow-sm">
          <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
            <div>
              <h1 className="text-base font-extrabold tracking-tight">Theo Dõi Calo 2027</h1>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-300 mt-0.5">
                {isSupabaseConfigured ? (
                  <>
                    <Cloud className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Đồng bộ Cloud 2 chiều</span>
                  </>
                ) : (
                  <>
                    <CloudOff className="w-3.5 h-3.5 text-amber-300" />
                    <span>Chế độ Local (chưa nối Supabase)</span>
                  </>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => refresh(false)}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition"
              title="Đồng bộ lại"
            >
              <RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 max-w-2xl w-full mx-auto px-4 pt-4 pb-24">
          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center justify-between gap-2">
              <span><strong>Lỗi đồng bộ:</strong> {errorMsg}</span>
              <button
                type="button"
                onClick={() => setErrorMsg(null)}
                className="font-bold px-2 py-0.5 rounded hover:bg-red-100"
              >
                ✕
              </button>
            </div>
          )}
          {loading ? (
            <div className="py-16 text-center text-sm text-slate-500">Đang tải dữ liệu...</div>
          ) : (
            <>
              {tab === "log" && (
                <DailyLogTab
                  blocks={blocks}
                  foods={foods}
                  dailyTargetCalories={targets.dailyCalories}
                  onCreateBlock={handleCreateBlock}
                  onAddEntry={handleAddEntry}
                  onDeleteEntry={handleDeleteEntry}
                  onToggleBlockStatus={handleToggleBlockStatus}
                  onDeleteBlock={handleDeleteBlock}
                />
              )}
              {tab === "db" && (
                <FoodDbTab
                  foods={foods}
                  onSaveFood={handleSaveFood}
                  onDeleteFood={handleDeleteFood}
                />
              )}
              {tab === "profile" && (
                <ProfileTab profile={profile} onSaveProfile={handleSaveProfile} />
              )}
              {tab === "weight" && (
                <WeightTrackerTab
                  profile={profile}
                  monthlyWeights={monthlyWeights}
                  onSaveMonth={handleSaveMonth}
                />
              )}
            </>
          )}
        </main>

        {/* Fixed Bottom Navigation (PWA Mobile-first) */}
        <nav className="fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 pb-safe shadow-lg">
          <div className="max-w-2xl mx-auto grid grid-cols-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`py-2.5 flex flex-col items-center gap-1 text-[11px] font-semibold transition ${
                    active ? "text-[#2C3E50]" : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  <Icon className={`w-5 h-5 ${active ? "stroke-[2.5]" : ""}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </PinGate>
  );
}
