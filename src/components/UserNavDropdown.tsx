"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  LogOut,
  Compass,
  Clock,
  ChevronDown,
  CheckCircle
} from "lucide-react";

export interface UserProfileData {
  nama: string;
  email: string;
  phone?: string;
  vehicle: "motor" | "mobil";
  default_origin?: string;
  avoid_heavy_rain?: boolean;
  raincoat_alert?: boolean;
  speed_caution?: boolean;
}

export const defaultProfile: UserProfileData = {
  nama: "Pengendara Komuter",
  email: "komuter@smartroute.id",
  phone: "0812-9876-5432",
  vehicle: "motor",
  default_origin: "Margonda, Depok",
  avoid_heavy_rain: true,
  raincoat_alert: true,
  speed_caution: true,
};

export default function UserNavDropdown() {
  const router = useRouter();
  const [user, setUser] = useState<{ id: number; nama: string; email: string } | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data?.authenticated && data?.user) {
          setUser(data.user);
        } else {
          const stored = localStorage.getItem("smartroute_user_profile");
          if (stored) {
            try {
              const parsed = JSON.parse(stored);
              if (parsed.email) setUser(parsed);
            } catch {}
          }
        }
      })
      .catch(() => {});

    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {}
    localStorage.removeItem("smartroute_user_profile");
    setUser(null);
    setIsOpen(false);
    router.replace("/");
  };

  if (!user) {
    return null;
  }

  const initials = user.nama
    ? user.nama
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "SR";

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label="Menu Profil Pengguna"
        className="flex items-center gap-2 py-1 pl-1.5 pr-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
      >
        <div className="w-7 h-7 rounded-md bg-sky-600 text-white font-bold text-xs flex items-center justify-center">
          {initials}
        </div>
        <div className="text-left hidden sm:block">
          <div className="text-xs font-semibold text-slate-900 leading-tight truncate max-w-[120px]">
            {user.nama}
          </div>
          <div className="text-[10px] text-slate-500 font-medium leading-none flex items-center gap-1 mt-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>Aktif</span>
          </div>
        </div>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
            isOpen ? "rotate-180 text-slate-700" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="menu"
          aria-orientation="vertical"
          className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-[9999] animate-fadeIn text-left"
        >
          {/* Header Info */}
          <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/70">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-sky-600 text-white font-bold text-xs flex items-center justify-center flex-shrink-0">
                {initials}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm text-slate-900 truncate">
                  {user.nama}
                </div>
                <div className="text-xs text-slate-500 truncate">{user.email}</div>
              </div>
            </div>
            <div className="mt-2.5 pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px]">
              <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 font-medium px-2 py-0.5 rounded-md border border-emerald-200">
                <CheckCircle className="w-3 h-3 text-emerald-600" /> Akun Terverifikasi
              </span>
            </div>
          </div>

          {/* Nav Items */}
          <div className="px-1.5 py-1.5 space-y-0.5 text-xs font-medium text-slate-700">
            <Link
              href="/home"
              role="menuitem"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-slate-100 hover:text-slate-900 transition"
            >
              <div className="w-7 h-7 rounded-md bg-slate-100 text-slate-700 flex items-center justify-center flex-shrink-0">
                <Compass className="w-4 h-4" />
              </div>
              <div>
                <div className="font-semibold text-slate-900">Perencana Rute</div>
                <div className="text-[11px] text-slate-500 font-normal">
                  Navigasi & cuaca 3 titik
                </div>
              </div>
            </Link>

            <Link
              href="/history"
              role="menuitem"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-slate-100 hover:text-slate-900 transition"
            >
              <div className="w-7 h-7 rounded-md bg-slate-100 text-slate-700 flex items-center justify-center flex-shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <div className="font-semibold text-slate-900">Riwayat Perjalanan</div>
                <div className="text-[11px] text-slate-500 font-normal">
                  Catatan rute tersimpan
                </div>
              </div>
            </Link>

            <Link
              href="/profile"
              role="menuitem"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-slate-100 hover:text-slate-900 transition"
            >
              <div className="w-7 h-7 rounded-md bg-slate-100 text-slate-700 flex items-center justify-center flex-shrink-0">
                <User className="w-4 h-4" />
              </div>
              <div>
                <div className="font-semibold text-slate-900">Profil & Preferensi</div>
                <div className="text-[11px] text-slate-500 font-normal">
                  Pengaturan kendaraan & akun
                </div>
              </div>
            </Link>
          </div>

          <div className="border-t border-slate-100 my-1" />

          {/* Logout */}
          <div className="px-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-rose-600 hover:bg-rose-50 text-xs font-semibold transition"
            >
              <div className="w-7 h-7 rounded-md bg-rose-50 text-rose-600 flex items-center justify-center flex-shrink-0">
                <LogOut className="w-4 h-4" />
              </div>
              <span>Keluar dari Akun</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
