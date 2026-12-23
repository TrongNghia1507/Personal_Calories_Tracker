export type Sex = "Nam" | "Nữ";

export type ActivityLevel =
  | "Ít vận động (ngồi nhiều)"
  | "Nhẹ (1-3 buổi/tuần)"
  | "Vừa phải (3-5 buổi/tuần)"
  | "Năng động (6-7 buổi/tuần)"
  | "Rất nặng (lao động/2 buổi/ngày)";

export type PrimaryGoal =
  | "Giảm cân (-500 kcal)"
  | "Giảm nhẹ (-250 kcal)"
  | "Giữ cân (0 kcal)"
  | "Tăng cơ nạc (+250 kcal)"
  | "Tăng cân (+500 kcal)";

export type FoodCategory =
  | "1. Thịt & Tinh bột"
  | "2. Rau ăn sống"
  | "3. Sốt & Dầu ăn"
  | "4. Khác";

export type MealType = "Sáng" | "Trưa" | "Tối" | "Phụ";

export interface UserProfile {
  id: string;
  sex: Sex;
  age: number;
  height_cm: number;
  start_weight_kg: number;
  target_weight_kg: number;
  activity_level: ActivityLevel;
  primary_goal: PrimaryGoal;
  protein_pct: number;
  carb_pct: number;
  fat_pct: number;
}

export interface MonthlyWeight {
  id: string;
  year: number;
  month: number; // 1..12
  actual_weight_kg: number | null;
  notes: string;
}

export interface FoodItem {
  id: string;
  name: string;
  category: FoodCategory;
  calories_per_100g: number;
  protein_per_100g: number;
  fat_per_100g: number;
  carb_per_100g: number;
  notes: string;
}

export interface DailyLogEntry {
  id: string;
  block_id: string;
  food_item_id: string | null;
  food_name_snapshot: string;
  meal: MealType;
  grams: number;
  calories: number;
  protein_g: number;
  fat_g: number;
  carb_g: number;
  created_at: string;
}

export interface DailyBlock {
  id: string;
  log_date: string; // YYYY-MM-DD
  target_calories_snapshot: number;
  target_protein_g: number;
  target_fat_g: number;
  target_carb_g: number;
  status: "open" | "closed";
  closed_at: string | null;
  created_at: string;
  entries: DailyLogEntry[];
}

export interface CalculatedTargets {
  bmi: number;
  bmiCategory: string;
  bmr: number;
  activityMultiplier: number;
  tdee: number;
  dailyCalories: number;
  weightChange: number;
  proteinGrams: number;
  carbGrams: number;
  fatGrams: number;
}
