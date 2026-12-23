"use client";

import { useEffect, useState } from "react";
import { Lock } from "lucide-react";

const REQUIRED_PIN = process.env.NEXT_PUBLIC_APP_PIN?.trim() || "";
const SESSION_KEY = "ft2027_pin_unlocked";

export function PinGate({ children }: { children: React.ReactNode }) {
  const [unlocked, setUnlocked] = useState(!REQUIRED_PIN);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!REQUIRED_PIN) {
      setUnlocked(true);
      return;
    }
    if (typeof window !== "undefined" && localStorage.getItem(SESSION_KEY) === REQUIRED_PIN) {
      setUnlocked(true);
    }
  }, []);

  if (unlocked) return <>{children}</>;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === REQUIRED_PIN) {
      localStorage.setItem(SESSION_KEY, REQUIRED_PIN);
      setUnlocked(true);
      setError("");
    } else {
      setError("Mã PIN không đúng, vui lòng thử lại.");
      setPin("");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F9FB] px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-white rounded-2xl shadow-lg border border-slate-200 p-6 text-center"
      >
        <div className="w-12 h-12 rounded-xl bg-[#2C3E50] text-white flex items-center justify-center mx-auto mb-4">
          <Lock className="w-6 h-6" />
        </div>
        <h1 className="text-lg font-bold text-[#2C3E50]">Khóa Cá Nhân</h1>
        <p className="text-sm text-slate-500 mt-1 mb-5">
          Nhập mã PIN để mở ứng dụng Theo Dõi Calo 2027
        </p>
        <input
          type="password"
          inputMode="numeric"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          placeholder="Nhập mã PIN..."
          autoFocus
          className="w-full text-center tracking-[0.4em] text-xl font-bold py-3 px-4 rounded-xl bg-[#FEF9E7] border border-amber-200 text-[#0B5345] focus:outline-none focus:ring-2 focus:ring-[#2C3E50]"
        />
        {error && <p className="text-xs text-red-600 mt-2">{error}</p>}
        <button
          type="submit"
          className="w-full mt-4 py-3 rounded-xl bg-[#2C3E50] text-white font-semibold hover:bg-[#34495E] transition"
        >
          Mở khóa
        </button>
      </form>
    </div>
  );
}
