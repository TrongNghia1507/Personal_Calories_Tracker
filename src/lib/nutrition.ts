import {
  ActivityLevel,
  CalculatedTargets,
  FoodCategory,
  FoodItem,
  MonthlyWeight,
  PrimaryGoal,
  UserProfile,
} from "./types";

export const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  "Ít vận động (ngồi nhiều)": 1.2,
  "Nhẹ (1-3 buổi/tuần)": 1.375,
  "Vừa phải (3-5 buổi/tuần)": 1.55,
  "Năng động (6-7 buổi/tuần)": 1.725,
  "Rất nặng (lao động/2 buổi/ngày)": 1.9,
};

export const GOAL_OFFSETS: Record<PrimaryGoal, number> = {
  "Giảm cân (-500 kcal)": -500,
  "Giảm nhẹ (-250 kcal)": -250,
  "Giữ cân (0 kcal)": 0,
  "Tăng cơ nạc (+250 kcal)": 250,
  "Tăng cân (+500 kcal)": 500,
};

export const FOOD_CATEGORIES: FoodCategory[] = [
  "1. Thịt & Tinh bột",
  "2. Rau ăn sống",
  "3. Sốt & Dầu ăn",
  "4. Khác",
];

export const MEAL_TYPES = ["Sáng", "Trưa", "Tối", "Phụ"] as const;

export function calculateTargets(profile: UserProfile): CalculatedTargets {
  const heightM = profile.height_cm / 100;
  const bmi = heightM > 0 ? +(profile.start_weight_kg / (heightM * heightM)).toFixed(1) : 0;

  let bmiCategory = "Bình thường";
  if (bmi < 18.5) bmiCategory = "Thiếu cân";
  else if (bmi < 25) bmiCategory = "Bình thường";
  else if (bmi < 30) bmiCategory = "Thừa cân";
  else bmiCategory = "Béo phì";

  const bmrRaw =
    profile.sex === "Nam"
      ? 10 * profile.start_weight_kg + 6.25 * profile.height_cm - 5 * profile.age + 5
      : 10 * profile.start_weight_kg + 6.25 * profile.height_cm - 5 * profile.age - 161;
  const bmr = Math.round(bmrRaw);

  const activityMultiplier = ACTIVITY_MULTIPLIERS[profile.activity_level] ?? 1.55;
  const tdee = Math.round(bmr * activityMultiplier);
  const offset = GOAL_OFFSETS[profile.primary_goal] ?? 0;
  const dailyCalories = Math.max(1200, tdee + offset);
  const weightChange = +(profile.target_weight_kg - profile.start_weight_kg).toFixed(1);

  const proteinGrams = Math.round((dailyCalories * (profile.protein_pct / 100)) / 4);
  const carbGrams = Math.round((dailyCalories * (profile.carb_pct / 100)) / 4);
  const fatGrams = Math.round((dailyCalories * (profile.fat_pct / 100)) / 9);

  return {
    bmi,
    bmiCategory,
    bmr,
    activityMultiplier,
    tdee,
    dailyCalories,
    weightChange,
    proteinGrams,
    carbGrams,
    fatGrams,
  };
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatDateVN(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const [y, m, d] = parts;
  const dt = new Date(Number(y), Number(m) - 1, Number(d));
  const weekdays = ["CN", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
  return `${weekdays[dt.getDay()]}, ${d}/${m}/${y}`;
}

export const DEFAULT_PROFILE: UserProfile = {
  id: "default",
  sex: "Nam",
  age: 19,
  height_cm: 175,
  start_weight_kg: 72,
  target_weight_kg: 68,
  activity_level: "Vừa phải (3-5 buổi/tuần)",
  primary_goal: "Giảm cân (-500 kcal)",
  protein_pct: 30,
  carb_pct: 45,
  fat_pct: 25,
};

export const DEFAULT_MONTHLY_WEIGHTS: MonthlyWeight[] = Array.from({ length: 12 }, (_, idx) => ({
  id: `m-2027-${idx + 1}`,
  year: 2027,
  month: idx + 1,
  actual_weight_kg: idx === 0 ? 72 : null,
  notes: idx === 0 ? "Mốc khởi đầu" : "",
}));

export const DEFAULT_FOOD_ITEMS: FoodItem[] = [
  {
    id: "f-1",
    name: "Ức gà có da (đã lọc bỏ xương)",
    category: "1. Thịt & Tinh bột",
    calories_per_100g: 172,
    protein_per_100g: 20.9,
    fat_per_100g: 9.3,
    carb_per_100g: 0,
    notes: "Cân phần thịt + da sống trước khi ướp",
  },
  {
    id: "f-2",
    name: "Ức gà nạc (bỏ da, bỏ xương)",
    category: "1. Thịt & Tinh bột",
    calories_per_100g: 120,
    protein_per_100g: 22.5,
    fat_per_100g: 2.6,
    carb_per_100g: 0,
    notes: "Dùng nếu lột bỏ lớp da sau/trước khi ăn",
  },
  {
    id: "f-3",
    name: "Đùi góc tư có da (đã lọc bỏ xương)",
    category: "1. Thịt & Tinh bột",
    calories_per_100g: 193,
    protein_per_100g: 18.3,
    fat_per_100g: 13.0,
    carb_per_100g: 0,
    notes: "Cân phần thịt + da sống (hoặc trừ cân nặng xương)",
  },
  {
    id: "f-4",
    name: "Đùi góc tư nạc (bỏ da, bỏ xương)",
    category: "1. Thịt & Tinh bột",
    calories_per_100g: 120,
    protein_per_100g: 19.7,
    fat_per_100g: 3.9,
    carb_per_100g: 0,
    notes: "Phần thịt đùi đỏ, mềm hơn ức gà",
  },
  {
    id: "f-5",
    name: "Thịt bò bít tết – Thăn nội",
    category: "1. Thịt & Tinh bột",
    calories_per_100g: 156,
    protein_per_100g: 21.6,
    fat_per_100g: 7.1,
    carb_per_100g: 0,
    notes: "Phần thịt bò nạc nhất, ít vân mỡ",
  },
  {
    id: "f-6",
    name: "Thịt bò bít tết – Thăn ngoại",
    category: "1. Thịt & Tinh bột",
    calories_per_100g: 195,
    protein_per_100g: 21.4,
    fat_per_100g: 11.6,
    carb_per_100g: 0,
    notes: "Có viền mỡ ở cạnh (tính cả viền mỡ)",
  },
  {
    id: "f-7",
    name: "Thịt bò bít tết – Đầu thăn ngoại",
    category: "1. Thịt & Tinh bột",
    calories_per_100g: 248,
    protein_per_100g: 19.3,
    fat_per_100g: 18.5,
    carb_per_100g: 0,
    notes: "Nhiều vân mỡ dắt, độ béo cao nhất",
  },
  {
    id: "f-8",
    name: "Khoai tây tươi (còn vỏ/gọt vỏ sống)",
    category: "1. Thịt & Tinh bột",
    calories_per_100g: 77,
    protein_per_100g: 2.0,
    fat_per_100g: 0.1,
    carb_per_100g: 17.5,
    notes: "Cân lúc còn sống trước khi luộc/nướng nồi chiên",
  },
  {
    id: "f-9",
    name: "Xà lách các loại",
    category: "2. Rau ăn sống",
    calories_per_100g: 16,
    protein_per_100g: 1.2,
    fat_per_100g: 0.2,
    carb_per_100g: 2.9,
    notes: "Calo cực thấp, ăn thoải mái (15–17 kcal/100g)",
  },
  {
    id: "f-10",
    name: "Dưa leo (Dưa chuột)",
    category: "2. Rau ăn sống",
    calories_per_100g: 15,
    protein_per_100g: 0.7,
    fat_per_100g: 0.1,
    carb_per_100g: 3.6,
    notes: "Tính cả vỏ",
  },
  {
    id: "f-11",
    name: "Cà chua bi / Cà chua thường",
    category: "2. Rau ăn sống",
    calories_per_100g: 18,
    protein_per_100g: 0.9,
    fat_per_100g: 0.2,
    carb_per_100g: 3.9,
    notes: "Tươi sống",
  },
  {
    id: "f-12",
    name: "Hành tây / Ớt chuông",
    category: "2. Rau ăn sống",
    calories_per_100g: 33,
    protein_per_100g: 1.0,
    fat_per_100g: 0.2,
    carb_per_100g: 7.7,
    notes: "Trộn rau sống hoặc áp chảo (26–40 kcal; 6,0–9,3g tinh bột)",
  },
  {
    id: "f-13",
    name: "Sốt Mayonnaise truyền thống (Kewpie nắp đỏ)",
    category: "3. Sốt & Dầu ăn",
    calories_per_100g: 700,
    protein_per_100g: 0,
    fat_per_100g: 75.0,
    carb_per_100g: 0,
    notes: "Nhiều dầu thực vật, cần cân kỹ (~680–720 kcal/100g; 15g ≈ 105 kcal)",
  },
  {
    id: "f-14",
    name: "Sốt Mayonnaise giảm béo (Kewpie nắp xanh)",
    category: "3. Sốt & Dầu ăn",
    calories_per_100g: 340,
    protein_per_100g: 0,
    fat_per_100g: 33.0,
    carb_per_100g: 0,
    notes: "Giảm một nửa calo so với loại thường (~320–360 kcal/100g; 15g ≈ 50 kcal)",
  },
  {
    id: "f-15",
    name: "Dầu ăn / Dầu Oliu (áp chảo)",
    category: "3. Sốt & Dầu ăn",
    calories_per_100g: 884,
    protein_per_100g: 0,
    fat_per_100g: 100.0,
    carb_per_100g: 0,
    notes: "Chỉ tính lượng dầu bám vào thịt/ăn hết (15g ≈ 130 kcal)",
  },
  {
    id: "f-16",
    name: "Bơ lạt (áp chảo)",
    category: "3. Sốt & Dầu ăn",
    calories_per_100g: 717,
    protein_per_100g: 0,
    fat_per_100g: 81.0,
    carb_per_100g: 0,
    notes: "Chỉ tính lượng bơ thực tế ăn hết (15g ≈ 108 kcal)",
  },
  {
    id: "f-17",
    name: "Tương ớt / Tương cà",
    category: "3. Sốt & Dầu ăn",
    calories_per_100g: 108,
    protein_per_100g: 0,
    fat_per_100g: 0.1,
    carb_per_100g: 25.0,
    notes: "Chủ yếu là đường và tinh bột (~100–115 kcal/100g; 15g ≈ 16 kcal)",
  },
  {
    id: "f-18",
    name: "Mù tạt vàng",
    category: "3. Sốt & Dầu ăn",
    calories_per_100g: 60,
    protein_per_100g: 0,
    fat_per_100g: 3.3,
    carb_per_100g: 0,
    notes: "Rất ít calo, hợp ướp thịt hoặc trộn rau (15g ≈ 9 kcal)",
  },
];
