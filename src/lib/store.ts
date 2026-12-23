import { isSupabaseConfigured, supabase } from "./supabase";
import {
  calculateTargets,
  DEFAULT_FOOD_ITEMS,
  DEFAULT_MONTHLY_WEIGHTS,
  DEFAULT_PROFILE,
} from "./nutrition";
import {
  DailyBlock,
  DailyLogEntry,
  FoodItem,
  MealType,
  MonthlyWeight,
  UserProfile,
} from "./types";

const LS_KEYS = {
  profile: "ft2027_profile",
  weights: "ft2027_weights",
  foods: "ft2027_foods",
  blocks: "ft2027_blocks",
};

function readLS<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLS<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

function genId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// ============================================================================
// LOAD ALL DATA
// ============================================================================
export interface AppData {
  profile: UserProfile;
  monthlyWeights: MonthlyWeight[];
  foods: FoodItem[];
  blocks: DailyBlock[];
}

export async function loadAllData(): Promise<AppData> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      profile: readLS(LS_KEYS.profile, DEFAULT_PROFILE),
      monthlyWeights: readLS(LS_KEYS.weights, DEFAULT_MONTHLY_WEIGHTS),
      foods: readLS(LS_KEYS.foods, DEFAULT_FOOD_ITEMS),
      blocks: readLS(LS_KEYS.blocks, []),
    };
  }

  const [profRes, weightsRes, foodsRes, blocksRes, entriesRes] = await Promise.all([
    supabase.from("user_profile").select("*").eq("id", "default").maybeSingle(),
    supabase.from("monthly_weights").select("*").eq("year", 2027).order("month", { ascending: true }),
    supabase.from("food_items").select("*").order("category", { ascending: true }).order("name", { ascending: true }),
    supabase.from("daily_blocks").select("*").order("log_date", { ascending: false }),
    supabase.from("daily_log_entries").select("*").order("created_at", { ascending: true }),
  ]);

  const profile: UserProfile = profRes.data
    ? {
        id: profRes.data.id,
        sex: profRes.data.sex,
        age: Number(profRes.data.age),
        height_cm: Number(profRes.data.height_cm),
        start_weight_kg: Number(profRes.data.start_weight_kg),
        target_weight_kg: Number(profRes.data.target_weight_kg),
        activity_level: profRes.data.activity_level,
        primary_goal: profRes.data.primary_goal,
        protein_pct: Number(profRes.data.protein_pct),
        carb_pct: Number(profRes.data.carb_pct),
        fat_pct: Number(profRes.data.fat_pct),
      }
    : DEFAULT_PROFILE;

  const monthlyWeights: MonthlyWeight[] =
    weightsRes.data && weightsRes.data.length > 0
      ? weightsRes.data.map((w) => ({
          id: w.id,
          year: Number(w.year),
          month: Number(w.month),
          actual_weight_kg: w.actual_weight_kg !== null ? Number(w.actual_weight_kg) : null,
          notes: w.notes || "",
        }))
      : DEFAULT_MONTHLY_WEIGHTS;

  const foods: FoodItem[] =
    foodsRes.data && foodsRes.data.length > 0
      ? foodsRes.data.map((f) => ({
          id: f.id,
          name: f.name,
          category: f.category,
          calories_per_100g: Number(f.calories_per_100g),
          protein_per_100g: Number(f.protein_per_100g),
          fat_per_100g: Number(f.fat_per_100g),
          carb_per_100g: Number(f.carb_per_100g),
          notes: f.notes || "",
        }))
      : DEFAULT_FOOD_ITEMS;

  const entriesByBlock = new Map<string, DailyLogEntry[]>();
  for (const e of entriesRes.data || []) {
    const entry: DailyLogEntry = {
      id: e.id,
      block_id: e.block_id,
      food_item_id: e.food_item_id,
      food_name_snapshot: e.food_name_snapshot,
      meal: e.meal,
      grams: Number(e.grams),
      calories: Number(e.calories),
      protein_g: Number(e.protein_g),
      fat_g: Number(e.fat_g),
      carb_g: Number(e.carb_g),
      created_at: e.created_at,
    };
    const arr = entriesByBlock.get(entry.block_id) || [];
    arr.push(entry);
    entriesByBlock.set(entry.block_id, arr);
  }

  const blocks: DailyBlock[] = (blocksRes.data || []).map((b) => ({
    id: b.id,
    log_date: b.log_date,
    target_calories_snapshot: Number(b.target_calories_snapshot),
    target_protein_g: Number(b.target_protein_g),
    target_fat_g: Number(b.target_fat_g),
    target_carb_g: Number(b.target_carb_g),
    status: b.status,
    closed_at: b.closed_at,
    created_at: b.created_at,
    entries: entriesByBlock.get(b.id) || [],
  }));

  return { profile, monthlyWeights, foods, blocks };
}

// ============================================================================
// PROFILE
// ============================================================================
export async function saveProfile(profile: UserProfile): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    writeLS(LS_KEYS.profile, profile);
    return;
  }
  const { error } = await supabase.from("user_profile").upsert({
    ...profile,
    id: "default",
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(error.message);
}

// ============================================================================
// MONTHLY WEIGHTS
// ============================================================================
export async function saveMonthlyWeight(
  month: number,
  actual_weight_kg: number | null,
  notes: string
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    const list = readLS<MonthlyWeight[]>(LS_KEYS.weights, DEFAULT_MONTHLY_WEIGHTS);
    const updated = list.map((m) =>
      m.month === month ? { ...m, actual_weight_kg, notes } : m
    );
    writeLS(LS_KEYS.weights, updated);
    return;
  }
  const { error } = await supabase.from("monthly_weights").upsert(
    {
      year: 2027,
      month,
      actual_weight_kg,
      notes,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "year,month" }
  );
  if (error) throw new Error(error.message);
}

// ============================================================================
// FOOD ITEMS (DB)
// ============================================================================
export async function upsertFoodItem(
  item: Omit<FoodItem, "id"> & { id?: string }
): Promise<FoodItem> {
  if (!isSupabaseConfigured || !supabase) {
    const list = readLS<FoodItem[]>(LS_KEYS.foods, DEFAULT_FOOD_ITEMS);
    if (item.id) {
      const updated = list.map((f) => (f.id === item.id ? ({ ...item, id: item.id } as FoodItem) : f));
      writeLS(LS_KEYS.foods, updated);
      return { ...item, id: item.id } as FoodItem;
    }
    const created: FoodItem = { ...item, id: genId() };
    writeLS(LS_KEYS.foods, [...list, created]);
    return created;
  }

  if (item.id) {
    const { data, error } = await supabase
      .from("food_items")
      .update({
        name: item.name,
        category: item.category,
        calories_per_100g: item.calories_per_100g,
        protein_per_100g: item.protein_per_100g,
        fat_per_100g: item.fat_per_100g,
        carb_per_100g: item.carb_per_100g,
        notes: item.notes,
      })
      .eq("id", item.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return {
      id: data.id,
      name: data.name,
      category: data.category,
      calories_per_100g: Number(data.calories_per_100g),
      protein_per_100g: Number(data.protein_per_100g),
      fat_per_100g: Number(data.fat_per_100g),
      carb_per_100g: Number(data.carb_per_100g),
      notes: data.notes || "",
    };
  }

  const { data, error } = await supabase
    .from("food_items")
    .insert({
      name: item.name,
      category: item.category,
      calories_per_100g: item.calories_per_100g,
      protein_per_100g: item.protein_per_100g,
      fat_per_100g: item.fat_per_100g,
      carb_per_100g: item.carb_per_100g,
      notes: item.notes,
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return {
    id: data.id,
    name: data.name,
    category: data.category,
    calories_per_100g: Number(data.calories_per_100g),
    protein_per_100g: Number(data.protein_per_100g),
    fat_per_100g: Number(data.fat_per_100g),
    carb_per_100g: Number(data.carb_per_100g),
    notes: data.notes || "",
  };
}

export async function deleteFoodItem(id: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    const list = readLS<FoodItem[]>(LS_KEYS.foods, DEFAULT_FOOD_ITEMS);
    writeLS(LS_KEYS.foods, list.filter((f) => f.id !== id));
    return;
  }
  const { error } = await supabase.from("food_items").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// ============================================================================
// DAILY BLOCKS & ENTRIES
// ============================================================================
export async function createDailyBlock(
  log_date: string,
  profile: UserProfile
): Promise<DailyBlock> {
  const targets = calculateTargets(profile);

  if (!isSupabaseConfigured || !supabase) {
    const blocks = readLS<DailyBlock[]>(LS_KEYS.blocks, []);
    const existing = blocks.find((b) => b.log_date === log_date);
    if (existing) return existing;
    const created: DailyBlock = {
      id: genId(),
      log_date,
      target_calories_snapshot: targets.dailyCalories,
      target_protein_g: targets.proteinGrams,
      target_fat_g: targets.fatGrams,
      target_carb_g: targets.carbGrams,
      status: "open",
      closed_at: null,
      created_at: new Date().toISOString(),
      entries: [],
    };
    const next = [created, ...blocks].sort((a, b) => b.log_date.localeCompare(a.log_date));
    writeLS(LS_KEYS.blocks, next);
    return created;
  }

  const { data, error } = await supabase
    .from("daily_blocks")
    .insert({
      log_date,
      target_calories_snapshot: targets.dailyCalories,
      target_protein_g: targets.proteinGrams,
      target_fat_g: targets.fatGrams,
      target_carb_g: targets.carbGrams,
      status: "open",
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return {
    id: data.id,
    log_date: data.log_date,
    target_calories_snapshot: Number(data.target_calories_snapshot),
    target_protein_g: Number(data.target_protein_g),
    target_fat_g: Number(data.target_fat_g),
    target_carb_g: Number(data.target_carb_g),
    status: data.status,
    closed_at: data.closed_at,
    created_at: data.created_at,
    entries: [],
  };
}

export async function setBlockStatus(
  blockId: string,
  status: "open" | "closed"
): Promise<void> {
  const closed_at = status === "closed" ? new Date().toISOString() : null;
  if (!isSupabaseConfigured || !supabase) {
    const blocks = readLS<DailyBlock[]>(LS_KEYS.blocks, []);
    writeLS(
      LS_KEYS.blocks,
      blocks.map((b) => (b.id === blockId ? { ...b, status, closed_at } : b))
    );
    return;
  }
  const { error } = await supabase
    .from("daily_blocks")
    .update({ status, closed_at })
    .eq("id", blockId);
  if (error) throw new Error(error.message);
}

export async function deleteDailyBlock(blockId: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    const blocks = readLS<DailyBlock[]>(LS_KEYS.blocks, []);
    writeLS(LS_KEYS.blocks, blocks.filter((b) => b.id !== blockId));
    return;
  }
  const { error } = await supabase.from("daily_blocks").delete().eq("id", blockId);
  if (error) throw new Error(error.message);
}

export async function addLogEntry(
  blockId: string,
  food: FoodItem,
  meal: MealType,
  grams: number
): Promise<DailyLogEntry> {
  const factor = grams / 100;
  const payload = {
    block_id: blockId,
    food_item_id: food.id,
    food_name_snapshot: food.name,
    meal,
    grams,
    calories: +(food.calories_per_100g * factor).toFixed(1),
    protein_g: +(food.protein_per_100g * factor).toFixed(1),
    fat_g: +(food.fat_per_100g * factor).toFixed(1),
    carb_g: +(food.carb_per_100g * factor).toFixed(1),
  };

  if (!isSupabaseConfigured || !supabase) {
    const created: DailyLogEntry = {
      ...payload,
      id: genId(),
      created_at: new Date().toISOString(),
    };
    const blocks = readLS<DailyBlock[]>(LS_KEYS.blocks, []);
    writeLS(
      LS_KEYS.blocks,
      blocks.map((b) =>
        b.id === blockId ? { ...b, entries: [...b.entries, created] } : b
      )
    );
    return created;
  }

  const { data, error } = await supabase
    .from("daily_log_entries")
    .insert(payload)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return {
    id: data.id,
    block_id: data.block_id,
    food_item_id: data.food_item_id,
    food_name_snapshot: data.food_name_snapshot,
    meal: data.meal,
    grams: Number(data.grams),
    calories: Number(data.calories),
    protein_g: Number(data.protein_g),
    fat_g: Number(data.fat_g),
    carb_g: Number(data.carb_g),
    created_at: data.created_at,
  };
}

export async function deleteLogEntry(blockId: string, entryId: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    const blocks = readLS<DailyBlock[]>(LS_KEYS.blocks, []);
    writeLS(
      LS_KEYS.blocks,
      blocks.map((b) =>
        b.id === blockId
          ? { ...b, entries: b.entries.filter((e) => e.id !== entryId) }
          : b
      )
    );
    return;
  }
  const { error } = await supabase.from("daily_log_entries").delete().eq("id", entryId);
  if (error) throw new Error(error.message);
}
