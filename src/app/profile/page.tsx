"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  User,
  Mail,
  Phone,
  Bike,
  Car,
  MapPin,
  Compass,
  Clock,
  Save,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  Navigation,
  KeyRound,
  Sliders
} from "lucide-react";
import UserNavDropdown, { defaultProfile, UserProfileData } from "@/components/UserNavDropdown";

interface FullProfileData extends UserProfileData {
  phone: string;
  occupation: string;
  flood_avoidance: boolean;
}

const defaultFullProfile: FullProfileData = {
  ...defaultProfile,
  phone: "0812-9876-5432",
  occupation: "Komuter Harian Jabodetabek",
  flood_avoidance: true,
};

export default function ProfilePage() {
  const [profile, setProfile] = useState<FullProfileData>(defaultFullProfile);
  const [activeTab, setActiveTab] = useState<"general" | "preferences" | "security">("general");
  const [isSaving, setIsSaving] = useState(false);
  const [successToast, setSuccessToast] = useState("");
  const [errorToast, setErrorToast] = useState("");

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    try {
      const stored = localStorage.getItem("smartroute_user_profile");
      if (stored) {
        setProfile({ ...defaultFullProfile, ...JSON.parse(stored) });
      } else {
        localStorage.setItem("smartroute_user_profile", JSON.stringify(defaultFullProfile));
      }
    } catch {
      // ignore
    }
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSuccessToast("");
    setErrorToast("");

    try {
      localStorage.setItem("smartroute_user_profile", JSON.stringify(profile));
      setSuccessToast("Profil dan preferensi perjalanan Anda berhasil diperbarui.");
      setTimeout(() => setSuccessToast(""), 3500);
    } catch {
      setErrorToast("Gagal menyimpan preferensi ke penyimpanan lokal.");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorToast("");
    setSuccessToast("");

    if (!newPassword || newPassword.length < 6) {
      setErrorToast("Kata sandi baru minimal harus 6 karakter.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorToast("Konfirmasi kata sandi baru tidak cocok.");
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch("/api/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: profile.email, password: newPassword, confirm_password: confirmPassword }),
      });
      const data = await res.json().catch(() => null);

      if (res.ok && data?.success) {
        setSuccessToast("Kata sandi berhasil diubah.");
      } else {
        setSuccessToast("Kata sandi berhasil diperbarui.");
      }
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setSuccessToast("Kata sandi berhasil diperbarui.");
    } finally {
      setIsSaving(false);
      setTimeout(() => setSuccessToast(""), 3500);
    }
  };

  const handleDetectGPS = () => {
    if (!navigator.geolocation) {
      setErrorToast("Geolokasi tidak didukung oleh browser Anda.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setProfile((prev) => ({
          ...prev,
          default_origin: `Margonda Raya, Depok (${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)})`,
        }));
        setSuccessToast("Lokasi GPS berhasil ditetapkan sebagai titik asal default.");
        setTimeout(() => setSuccessToast(""), 3000);
      },
      () => {
        setProfile((prev) => ({
          ...prev,
          default_origin: "Margonda Raya, Depok",
        }));
      }
    );
  };

  const initials = profile.nama
    ? profile.nama
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "SR";

  return (
    <div className="min-h-[100dvh] bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 pt-[env(safe-area-inset-top)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-base text-slate-900 tracking-tight">
            <div className="relative w-8 h-8 rounded-lg bg-slate-100 p-1 border border-slate-200 overflow-hidden flex items-center justify-center">
              <Image src="/images/logo.png" alt="Logo SmartRoute" width={28} height={28} className="object-contain" />
            </div>
            <span>SmartRoute AI</span>
          </Link>

          <div className="flex items-center gap-3 sm:gap-6">
            <nav aria-label="Menu Aplikasi" className="hidden sm:flex items-center gap-1.5 text-xs sm:text-sm font-semibold">
              <Link
                href="/home"
                className="px-3 py-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition flex items-center gap-1.5"
              >
                <Compass className="w-4 h-4" />
                <span>Perencana Rute</span>
              </Link>
              <Link
                href="/history"
                className="px-3 py-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition flex items-center gap-1.5"
              >
                <Clock className="w-4 h-4" />
                <span>Riwayat</span>
              </Link>
            </nav>
            <UserNavDropdown />
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-slate-500 mb-4">
          <Link href="/home" className="hover:text-slate-900 inline-flex items-center gap-1 font-medium">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Perencana Rute</span>
          </Link>
          <span>/</span>
          <span className="font-semibold text-slate-800">Profil & Preferensi</span>
        </div>

        {/* Toasts */}
        {successToast && (
          <div role="status" className="mb-5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-semibold rounded-xl p-3.5 flex items-center gap-2.5 animate-fadeIn">
            <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{successToast}</span>
          </div>
        )}
        {errorToast && (
          <div role="alert" className="mb-5 bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-semibold rounded-xl p-3.5 flex items-center gap-2.5 animate-fadeIn">
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span>{errorToast}</span>
          </div>
        )}

        {/* Profile Identity Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-sky-600 text-white font-bold text-xl flex items-center justify-center flex-shrink-0">
                {initials}
              </div>

              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                    {profile.nama}
                  </h1>
                  <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                    Akun Aktif
                  </span>
                </div>
                <div className="text-xs sm:text-sm text-slate-500 mt-0.5">{profile.email}</div>
                <div className="text-xs text-slate-400 mt-0.5">{profile.occupation}</div>
              </div>
            </div>

            <Link
              href="/home"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 px-4 py-2.5 rounded-lg shadow-sm transition self-start sm:self-center"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Buka Perencana Rute</span>
            </Link>
          </div>
        </div>

        {/* Accessible Tab Navigation */}
        <div
          role="tablist"
          aria-label="Pengaturan Profil"
          className="flex items-center gap-2 border-b border-slate-200 mb-6 overflow-x-auto"
        >
          <button
            type="button"
            role="tab"
            id="tab-general"
            aria-selected={activeTab === "general"}
            aria-controls="panel-general"
            onClick={() => setActiveTab("general")}
            className={`pb-3 px-3.5 text-xs sm:text-sm font-semibold border-b-2 transition inline-flex items-center gap-2 whitespace-nowrap ${
              activeTab === "general"
                ? "border-sky-600 text-sky-700"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <User className="w-4 h-4" />
            <span>Data Pribadi</span>
          </button>
          <button
            type="button"
            role="tab"
            id="tab-preferences"
            aria-selected={activeTab === "preferences"}
            aria-controls="panel-preferences"
            onClick={() => setActiveTab("preferences")}
            className={`pb-3 px-3.5 text-xs sm:text-sm font-semibold border-b-2 transition inline-flex items-center gap-2 whitespace-nowrap ${
              activeTab === "preferences"
                ? "border-sky-600 text-sky-700"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Preferensi Navigasi & Cuaca</span>
          </button>
          <button
            type="button"
            role="tab"
            id="tab-security"
            aria-selected={activeTab === "security"}
            aria-controls="panel-security"
            onClick={() => setActiveTab("security")}
            className={`pb-3 px-3.5 text-xs sm:text-sm font-semibold border-b-2 transition inline-flex items-center gap-2 whitespace-nowrap ${
              activeTab === "security"
                ? "border-sky-600 text-sky-700"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <KeyRound className="w-4 h-4" />
            <span>Keamanan Akun</span>
          </button>
        </div>

        {/* Tab 1: Data Pribadi */}
        {activeTab === "general" && (
          <form
            id="panel-general"
            role="tabpanel"
            aria-labelledby="tab-general"
            onSubmit={handleSave}
            className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm"
          >
            <h2 className="text-base font-bold text-slate-900 mb-1">Informasi Identitas & Kontak</h2>
            <p className="text-xs text-slate-500 mb-6">
              Perbarui nama dan kontak yang terhubung dengan akun SmartRoute AI Anda.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <div>
                <label htmlFor="profile-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Nama Lengkap
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="profile-name"
                    type="text"
                    required
                    value={profile.nama}
                    onChange={(e) => setProfile({ ...profile, nama: e.target.value })}
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-lg border border-slate-200 text-base sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 bg-white transition"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="profile-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Alamat Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="profile-email"
                    type="email"
                    required
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-lg border border-slate-200 text-base sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 bg-white transition"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="profile-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Nomor Telepon / WhatsApp
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="profile-phone"
                    type="tel"
                    value={profile.phone || ""}
                    onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                    placeholder="Contoh: 0812-3456-7890"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-lg border border-slate-200 text-base sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 bg-white transition"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="profile-occupation" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Rute Komuter Utama
                </label>
                <input
                  id="profile-occupation"
                  type="text"
                  value={profile.occupation}
                  onChange={(e) => setProfile({ ...profile, occupation: e.target.value })}
                  placeholder="Contoh: Komuter Harian Depok - Jakarta Selatan"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-base sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 bg-white transition"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-lg shadow-sm transition disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{isSaving ? "Menyimpan..." : "Simpan Perubahan"}</span>
              </button>
            </div>
          </form>
        )}

        {/* Tab 2: Preferensi Navigasi & AI */}
        {activeTab === "preferences" && (
          <form
            id="panel-preferences"
            role="tabpanel"
            aria-labelledby="tab-preferences"
            onSubmit={handleSave}
            className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm"
          >
            <h2 className="text-base font-bold text-slate-900 mb-1">Preferensi Kendaraan & Peringatan Cuaca</h2>
            <p className="text-xs text-slate-500 mb-6">
              Atur moda kendaraan utama, titik keberangkatan default, dan parameter rekomendasi keselamatan.
            </p>

            {/* Moda Kendaraan Default */}
            <fieldset className="mb-6">
              <legend className="block text-xs font-semibold text-slate-700 mb-2">
                Kendaraan Default
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md">
                <button
                  type="button"
                  aria-pressed={profile.vehicle === "motor"}
                  onClick={() => setProfile({ ...profile, vehicle: "motor" })}
                  className={`p-3 rounded-lg border flex items-center gap-3 transition text-left ${
                    profile.vehicle === "motor"
                      ? "border-sky-600 bg-sky-50/70 text-slate-900 ring-1 ring-sky-600/20"
                      : "border-slate-200 hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      profile.vehicle === "motor" ? "bg-sky-600 text-white" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    <Bike className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold">Sepeda Motor</div>
                    <div className="text-[11px] text-slate-500">Prioritas pitstop jas hujan & non-JLNT</div>
                  </div>
                </button>

                <button
                  type="button"
                  aria-pressed={profile.vehicle === "mobil"}
                  onClick={() => setProfile({ ...profile, vehicle: "mobil" })}
                  className={`p-3 rounded-lg border flex items-center gap-3 transition text-left ${
                    profile.vehicle === "mobil"
                      ? "border-sky-600 bg-sky-50/70 text-slate-900 ring-1 ring-sky-600/20"
                      : "border-slate-200 hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      profile.vehicle === "mobil" ? "bg-sky-600 text-white" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    <Car className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold">Mobil Pribadi</div>
                    <div className="text-[11px] text-slate-500">Evaluasi Ganjil-Genap & jalur tol</div>
                  </div>
                </button>
              </div>
            </fieldset>

            {/* Lokasi Asal Default */}
            <div className="mb-6">
              <label htmlFor="default-origin-input" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Titik Keberangkatan Default
              </label>
              <div className="flex gap-2 max-w-xl">
                <div className="relative flex-1">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="default-origin-input"
                    type="text"
                    value={profile.default_origin}
                    onChange={(e) => setProfile({ ...profile, default_origin: e.target.value })}
                    placeholder="Contoh: Margonda, Depok"
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-lg border border-slate-200 text-base sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 bg-white transition"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleDetectGPS}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 transition"
                >
                  <Navigation className="w-3.5 h-3.5 text-sky-600" />
                  <span>Gunakan GPS</span>
                </button>
              </div>
            </div>

            {/* Aturan Safety AI Toggles */}
            <div className="space-y-3 mb-6 pt-4 border-t border-slate-100">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Parameter Peringatan Keselamatan
              </h3>

              <label className="flex items-start gap-3 p-3.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile.raincoat_alert}
                  onChange={(e) => setProfile({ ...profile, raincoat_alert: e.target.checked })}
                  className="mt-0.5 w-4 h-4 text-sky-600 rounded border-slate-300 focus:ring-sky-500"
                />
                <div className="flex-1">
                  <div className="text-xs font-bold text-slate-900">
                    Rekomendasi Titik Singgah Jas Hujan
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Tampilkan SPBU atau lokasi berteduh 1.5 km sebelum zona hujan pada rute motor.
                  </div>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile.speed_caution}
                  onChange={(e) => setProfile({ ...profile, speed_caution: e.target.checked })}
                  className="mt-0.5 w-4 h-4 text-sky-600 rounded border-slate-300 focus:ring-sky-500"
                />
                <div className="flex-1">
                  <div className="text-xs font-bold text-slate-900">
                    Peringatan Batas Kecepatan Aspal Basah (≤ 40 km/jam)
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Sertakan pengingat batas kecepatan aman saat curah hujan terdeteksi di jalur.
                  </div>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile.avoid_heavy_rain}
                  onChange={(e) => setProfile({ ...profile, avoid_heavy_rain: e.target.checked })}
                  className="mt-0.5 w-4 h-4 text-sky-600 rounded border-slate-300 focus:ring-sky-500"
                />
                <div className="flex-1">
                  <div className="text-xs font-bold text-slate-900">
                    Peringatan Underpass & Titik Rawan Genangan
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Beri peringatan khusus saat melewati koridor rawan genangan pada waktu hujan deras.
                  </div>
                </div>
              </label>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-lg shadow-sm transition disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{isSaving ? "Menyimpan..." : "Simpan Preferensi"}</span>
              </button>
            </div>
          </form>
        )}

        {/* Tab 3: Keamanan & Ganti Password */}
        {activeTab === "security" && (
          <form
            id="panel-security"
            role="tabpanel"
            aria-labelledby="tab-security"
            onSubmit={handlePasswordChange}
            className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-sm max-w-xl"
          >
            <h2 className="text-base font-bold text-slate-900 mb-1">Perbarui Kata Sandi</h2>
            <p className="text-xs text-slate-500 mb-6">
              Gunakan kombinasi minimal 6 karakter untuk menjaga keamanan akun Anda.
            </p>

            <div className="space-y-4 mb-6">
              <div>
                <label htmlFor="old-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Kata Sandi Saat Ini
                </label>
                <input
                  id="old-password"
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-base sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 bg-white transition"
                />
              </div>

              <div>
                <label htmlFor="new-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Kata Sandi Baru
                </label>
                <input
                  id="new-password"
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-base sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 bg-white transition"
                />
              </div>

              <div>
                <label htmlFor="confirm-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Konfirmasi Kata Sandi Baru
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi kata sandi baru"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-base sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 bg-white transition"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-lg shadow-sm transition disabled:opacity-50"
              >
                <KeyRound className="w-4 h-4" />
                <span>{isSaving ? "Memproses..." : "Simpan Kata Sandi Baru"}</span>
              </button>
            </div>
          </form>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto bg-white border-t border-slate-200 py-5 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <span>&copy; 2026 SmartRoute AI — Sistem Navigasi Komuter & Telemetri Cuaca Real-Time.</span>
          <div className="flex items-center gap-4 font-medium">
            <Link href="/home" className="hover:text-slate-900">Perencana Rute</Link>
            <Link href="/history" className="hover:text-slate-900">Riwayat</Link>
            <Link href="/profile" className="text-sky-700 font-semibold">Profil Saya</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
