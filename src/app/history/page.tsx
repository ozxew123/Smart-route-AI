"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Clock,
  MapPin,
  Bike,
  Car,
  RotateCw,
  Trash2,
  Eye,
  Search,
  Plus,
  ShieldCheck,
  Compass,
  X,
  ArrowRight
} from "lucide-react";
import UserNavDropdown from "@/components/UserNavDropdown";

interface HistoryItem {
  id: number;
  created_at: string;
  origin: string;
  destination: string;
  vehicle: string;
  raw_query: string;
  route_data?: {
    distance_km?: number;
    duration_min?: number;
    normal_duration_min?: number;
    traffic_delay_min?: number;
    departure_time?: string;
    eta?: string;
    target_arrival_time?: string | null;
    arrival_status?: string | null;
    delay_risk_min?: number;
    latest_departure_time?: string | null;
    routing_engine?: string;
  };
  weather_data?: {
    origin?: { name?: string; temp?: number; temp_c?: number; condition?: string; description?: string; icon?: string };
    midpoint?: { name?: string; temp?: number; temp_c?: number; condition?: string; description?: string; icon?: string };
    destination?: { name?: string; temp?: number; temp_c?: number; condition?: string; description?: string; icon?: string };
  };
  ai_advice?: string;
}

export default function HistoryPage() {
  const router = useRouter();
  const [histories, setHistories] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchFilter, setSearchFilter] = useState("");
  const [vehicleFilter, setVehicleFilter] = useState<"all" | "motor" | "mobil">("all");
  const [selectedDetail, setSelectedDetail] = useState<HistoryItem | null>(null);
  const [historyError, setHistoryError] = useState("");
  const closeModalButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (!data?.authenticated) {
          router.replace("/login");
        }
      })
      .catch(() => {});
  }, [router]);

  useEffect(() => {
    fetchHistories();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedDetail(null);
      }
      if (e.key === "/" && document.activeElement?.tagName !== "INPUT" && document.activeElement?.tagName !== "TEXTAREA") {
        e.preventDefault();
        const input = document.getElementById("searchHistoryInput");
        if (input) input.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (selectedDetail) {
      closeModalButtonRef.current?.focus();
    }
  }, [selectedDetail]);

  const fetchHistories = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/history");
      if (!res.ok) throw new Error("Riwayat gagal dimuat.");
      const data = await res.json();
      const items = Array.isArray(data) ? data : (Array.isArray(data?.data) ? data.data : []);
      setHistories(items);
      setHistoryError("");
    } catch {
      setHistories([]);
      setHistoryError("Riwayat belum dapat dimuat. Coba muat ulang halaman.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Apakah Anda yakin ingin menghapus catatan rute ini?")) return;
    try {
      await fetch(`/api/history/${id}`, { method: "DELETE" });
    } catch {
      // offline/demo fallback
    }
    setHistories((prev) => prev.filter((item) => item.id !== id));
  };

  const filteredItems = histories.filter((item) => {
    const isCar = (item.vehicle || "").toLowerCase().includes("mobil") || (item.vehicle || "").toLowerCase().includes("car");
    if (vehicleFilter === "motor" && isCar) return false;
    if (vehicleFilter === "mobil" && !isCar) return false;

    if (!searchFilter.trim()) return true;
    const q = searchFilter.toLowerCase();
    const origin = (item.origin || "").toLowerCase();
    const dest = (item.destination || "").toLowerCase();
    const raw = (item.raw_query || "").toLowerCase();
    const date = (item.created_at || "").toLowerCase();
    return origin.includes(q) || dest.includes(q) || raw.includes(q) || date.includes(q);
  });

  const motorCount = histories.filter((it) => !(it.vehicle || "").toLowerCase().includes("mobil") && !(it.vehicle || "").toLowerCase().includes("car")).length;
  const mobilCount = histories.filter((it) => (it.vehicle || "").toLowerCase().includes("mobil") || (it.vehicle || "").toLowerCase().includes("car")).length;

  let totalKm = 0;
  let totalMin = 0;
  histories.forEach((it) => {
    if (it.route_data?.distance_km) totalKm += Number(it.route_data.distance_km);
    if (it.route_data?.duration_min) totalMin += Number(it.route_data.duration_min);
  });
  const avgMin = histories.length > 0 ? Math.round(totalMin / histories.length) : 0;

  return (
    <div className="min-h-[100dvh] bg-slate-50 text-slate-900 flex flex-col font-sans pb-[max(1rem,env(safe-area-inset-bottom))]">
      {/* Navbar */}
      <header className="sticky top-0 z-[100] bg-white border-b border-slate-200 pt-[env(safe-area-inset-top)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-base text-slate-900 tracking-tight flex-shrink-0">
            <div className="relative w-8 h-8 rounded-lg bg-slate-100 p-1 border border-slate-200 overflow-hidden flex items-center justify-center">
              <Image src="/images/logo.png" alt="Logo SmartRoute" width={28} height={28} className="object-contain" />
            </div>
            <span>SmartRoute AI</span>
          </Link>

          <div className="flex items-center gap-3 sm:gap-6">
            <nav aria-label="Menu Aplikasi" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm font-semibold">
              <Link
                href="/home"
                className="px-3 py-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors flex items-center gap-1.5"
              >
                <Compass className="w-4 h-4" />
                <span className="hidden sm:inline">Perencana Rute</span>
                <span className="sm:hidden">Rute</span>
              </Link>
              <Link
                href="/history"
                aria-current="page"
                className="px-3 py-1.5 rounded-lg bg-sky-50 text-sky-700 border border-sky-200/80 flex items-center gap-1.5"
              >
                <Clock className="w-4 h-4" />
                <span>Riwayat</span>
              </Link>
            </nav>
            <UserNavDropdown />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {/* Page Header */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Riwayat Perjalanan Komuter
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Arsip rute, telemetri cuaca 3-titik, dan rekomendasi keselamatan yang pernah Anda jalankan.
            </p>
          </div>

          <Link
            href="/home"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs sm:text-sm shadow-sm transition flex-shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Rencanakan Rute Baru</span>
          </Link>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs font-medium text-slate-500">Total Rute Tersimpan</div>
            <div className="mt-1 text-xl font-bold font-mono text-slate-900">{histories.length}</div>
            <div className="mt-1 text-[11px] text-slate-500">
              {motorCount} Motor • {mobilCount} Mobil
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs font-medium text-slate-500">Tujuan Terakhir</div>
            <div className="mt-1 font-bold text-slate-900 truncate text-base">
              {histories[0]?.destination || "Belum ada catatan"}
            </div>
            <div className="mt-1 text-[11px] text-slate-500 truncate">
              {histories[0]?.origin ? `Dari ${histories[0].origin}` : "Jalankan pencarian rute pertama"}
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <div className="text-xs font-medium text-slate-500">Akumulasi Jarak</div>
            <div className="mt-1 text-xl font-bold font-mono text-slate-900">{totalKm.toFixed(1)} km</div>
            <div className="mt-1 text-[11px] text-slate-500">Rata-rata ~{avgMin} menit per perjalanan</div>
          </div>
        </div>

        {/* Filter and Table Card */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden mb-8">
          {/* Filter Bar */}
          <div className="p-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-50/50">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <label htmlFor="searchHistoryInput" className="sr-only">
                Cari riwayat rute
              </label>
              <input
                id="searchHistoryInput"
                type="search"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Cari asal, tujuan, atau tanggal (tekan /)"
                className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 text-base sm:text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 bg-white transition"
              />
            </div>

            {/* Vehicle Filter Pills */}
            <div className="flex items-center gap-1.5 flex-wrap" role="group" aria-label="Filter berdasarkan jenis kendaraan">
              <button
                type="button"
                aria-pressed={vehicleFilter === "all"}
                onClick={() => setVehicleFilter("all")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition inline-flex items-center gap-1.5 ${
                  vehicleFilter === "all"
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                }`}
              >
                <span>Semua</span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-200/80 text-slate-800">
                  {histories.length}
                </span>
              </button>
              <button
                type="button"
                aria-pressed={vehicleFilter === "motor"}
                onClick={() => setVehicleFilter("motor")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition inline-flex items-center gap-1.5 ${
                  vehicleFilter === "motor"
                    ? "bg-sky-600 text-white border-sky-600"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                }`}
              >
                <Bike className="w-3.5 h-3.5" />
                <span>Sepeda Motor</span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-sky-100 text-sky-900">
                  {motorCount}
                </span>
              </button>
              <button
                type="button"
                aria-pressed={vehicleFilter === "mobil"}
                onClick={() => setVehicleFilter("mobil")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition inline-flex items-center gap-1.5 ${
                  vehicleFilter === "mobil"
                    ? "bg-sky-600 text-white border-sky-600"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                }`}
              >
                <Car className="w-3.5 h-3.5" />
                <span>Mobil</span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-sky-100 text-sky-900">
                  {mobilCount}
                </span>
              </button>
            </div>
          </div>

          {/* Loading State */}
          {isLoading ? (
            <div role="status" aria-busy="true" aria-label="Memuat daftar riwayat" className="p-5 space-y-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-16 bg-slate-100 animate-pulse rounded-lg" />
              ))}
            </div>
          ) : filteredItems.length === 0 ? (
            <div role="status" className="py-14 px-4 text-center">
              <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 mx-auto flex items-center justify-center mb-3">
                <Clock className="w-5 h-5" />
              </div>
              <h2 className="font-bold text-slate-900 text-sm mb-1">
                {historyError ? "Riwayat Tidak Dapat Dimuat" : histories.length === 0 ? "Belum Ada Rute Tersimpan" : "Tidak Ada Rute yang Cocok"}
              </h2>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">
                {historyError || (histories.length === 0 ? "Setiap rute yang Anda analisis di halaman Perencana Rute akan tersimpan secara otomatis di sini." : "Coba ubah kata kunci pencarian atau reset filter jenis kendaraan.")}
              </p>
              {histories.length === 0 ? (
                <Link
                  href="/home"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold transition"
                >
                  <span>Mulai Analisis Rute Pertama</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSearchFilter("");
                    setVehicleFilter("all");
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs text-slate-700 font-semibold transition"
                >
                  <span>Reset Filter Pencarian</span>
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 text-[11px] uppercase tracking-wider font-semibold">
                      <th scope="col" className="py-3 px-5">Waktu</th>
                      <th scope="col" className="py-3 px-5">Koridor & Telemetri Cuaca</th>
                      <th scope="col" className="py-3 px-5">Moda</th>
                      <th scope="col" className="py-3 px-5">Jarak & ETA</th>
                      <th scope="col" className="py-3 px-5">Rekomendasi</th>
                      <th scope="col" className="py-3 px-5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80">
                    {filteredItems.map((item) => {
                      const isCar = (item.vehicle || "").toLowerCase().includes("mobil") || (item.vehicle || "").toLowerCase().includes("car");
                      const dateStr = item.created_at ? item.created_at.split(" ")[0] : "Hari ini";
                      const timeStr = item.created_at?.split(" ")[1] ? item.created_at.split(" ")[1].slice(0, 5) : "";
                      const queryEncoded = encodeURIComponent(item.raw_query || `${item.origin} ke ${item.destination}`);

                      return (
                        <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                          {/* Waktu */}
                          <td className="py-4 px-5 whitespace-nowrap align-top">
                            <div className="font-semibold text-slate-900 text-xs">{dateStr}</div>
                            <div className="text-[11px] font-mono text-slate-500 mt-0.5">{timeStr} WIB</div>
                          </td>

                          {/* Rute & Telemetri Cuaca */}
                          <td className="py-4 px-5 align-top">
                            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                              <span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
                              <span>{item.origin}</span>
                              <ArrowRight className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                              <span className="w-2 h-2 rounded-full bg-rose-500 flex-shrink-0" />
                              <span>{item.destination}</span>
                            </div>

                            {item.weather_data && (
                              <div className="flex items-center gap-1.5 mt-2 flex-wrap font-mono text-[11px]">
                                <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200">
                                  <strong className="text-emerald-700">A:</strong> {item.weather_data.origin?.temp_c ?? item.weather_data.origin?.temp ?? "-"}°C
                                </span>
                                <span className="bg-amber-50 text-amber-900 px-2 py-0.5 rounded border border-amber-200">
                                  <strong className="text-amber-700">M:</strong> {item.weather_data.midpoint?.temp_c ?? item.weather_data.midpoint?.temp ?? "-"}°C ({item.weather_data.midpoint?.description || "Cerah"})
                                </span>
                                <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200">
                                  <strong className="text-rose-700">B:</strong> {item.weather_data.destination?.temp_c ?? item.weather_data.destination?.temp ?? "-"}°C
                                </span>
                              </div>
                            )}
                          </td>

                          {/* Moda */}
                          <td className="py-4 px-5 whitespace-nowrap align-top">
                            {isCar ? (
                              <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-100 text-slate-800 border border-slate-200">
                                <Car className="w-3.5 h-3.5" />
                                <span>Mobil</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-md bg-sky-50 text-sky-800 border border-sky-200">
                                <Bike className="w-3.5 h-3.5" />
                                <span>Motor</span>
                              </span>
                            )}
                          </td>

                          {/* Jarak & Durasi */}
                          <td className="py-4 px-5 whitespace-nowrap align-top">
                            <div className="font-mono font-bold text-slate-900 text-xs">
                              {item.route_data?.distance_km ? `${item.route_data.distance_km} km` : "-"}
                            </div>
                            <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                              {item.route_data?.duration_min ? `~${item.route_data.duration_min} mnt` : "-"}
                              {item.route_data?.traffic_delay_min && item.route_data.traffic_delay_min > 0 ? (
                                <span className="ml-1 text-[10px] font-semibold text-amber-800 bg-amber-50 px-1 py-0.2 rounded border border-amber-200">
                                  +{item.route_data.traffic_delay_min}m
                                </span>
                              ) : null}
                            </div>
                            {item.route_data?.eta && (
                              <div className="text-[11px] font-mono text-sky-700 font-semibold mt-0.5">
                                ETA {item.route_data.eta}
                              </div>
                            )}
                          </td>

                          {/* Saran */}
                          <td className="py-4 px-5 max-w-xs align-top">
                            <p className="text-xs text-slate-600 line-clamp-1 mb-1" title={item.ai_advice}>
                              {item.ai_advice || "Patuhi rambu lalu lintas dan perhatikan batas kecepatan."}
                            </p>
                            <button
                              type="button"
                              onClick={() => setSelectedDetail(item)}
                              className="text-xs font-semibold text-sky-700 hover:text-sky-800 inline-flex items-center gap-1 hover:underline"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Lihat Detail</span>
                            </button>
                          </td>

                          {/* Tombol Aksi */}
                          <td className="py-4 px-5 whitespace-nowrap text-right align-top">
                            <div className="inline-flex items-center gap-1.5">
                              <Link
                                href={`/home?q=${queryEncoded}&vehicle=${isCar ? "mobil" : "motor"}&auto=1`}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-700 text-white transition"
                                title="Jalankan ulang rute ini"
                              >
                                <RotateCw className="w-3.5 h-3.5" />
                                <span>Ulangi</span>
                              </Link>
                              <button
                                type="button"
                                onClick={() => handleDelete(item.id)}
                                aria-label={`Hapus riwayat rute ${item.origin} ke ${item.destination}`}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 transition"
                                title="Hapus catatan"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Responsive Cards View */}
              <div className="block md:hidden divide-y divide-slate-200">
                {filteredItems.map((item) => {
                  const isCar = (item.vehicle || "").toLowerCase().includes("mobil") || (item.vehicle || "").toLowerCase().includes("car");
                  const dateStr = item.created_at ? item.created_at.split(" ")[0] : "Hari ini";
                  const timeStr = item.created_at?.split(" ")[1] ? item.created_at.split(" ")[1].slice(0, 5) : "";
                  const queryEncoded = encodeURIComponent(item.raw_query || `${item.origin} ke ${item.destination}`);

                  return (
                    <div key={item.id} className="p-4 space-y-3 bg-white">
                      <div className="flex items-center justify-between">
                        <div className="text-xs font-mono text-slate-500">{dateStr} • {timeStr} WIB</div>
                        {isCar ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200">
                            <Car className="w-3 h-3" /> Mobil
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded bg-sky-50 text-sky-800 border border-sky-200">
                            <Bike className="w-3 h-3" /> Motor
                          </span>
                        )}
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
                          <span className="font-bold text-slate-900 text-sm">{item.origin}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-rose-500 flex-shrink-0" />
                          <span className="font-bold text-slate-900 text-sm">{item.destination}</span>
                        </div>
                      </div>

                      {item.weather_data && (
                        <div className="flex items-center gap-1.5 flex-wrap font-mono text-[11px]">
                          <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200">
                            <strong className="text-emerald-700">A:</strong> {item.weather_data.origin?.temp_c ?? item.weather_data.origin?.temp ?? "-"}°C
                          </span>
                          <span className="bg-amber-50 text-amber-900 px-2 py-0.5 rounded border border-amber-200">
                            <strong className="text-amber-700">M:</strong> {item.weather_data.midpoint?.temp_c ?? item.weather_data.midpoint?.temp ?? "-"}°C
                          </span>
                          <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200">
                            <strong className="text-rose-700">B:</strong> {item.weather_data.destination?.temp_c ?? item.weather_data.destination?.temp ?? "-"}°C
                          </span>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-xs text-slate-600 pt-1">
                        <span>Jarak: <strong className="font-mono text-slate-900">{item.route_data?.distance_km ? `${item.route_data.distance_km} km` : "-"}</strong></span>
                        <span>
                          Durasi: <strong className="font-mono text-slate-900">{item.route_data?.duration_min ? `~${item.route_data.duration_min} mnt` : "-"}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => setSelectedDetail(item)}
                          className="text-sky-700 font-semibold hover:underline"
                        >
                          Detail
                        </button>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                        <Link
                          href={`/home?q=${queryEncoded}&vehicle=${isCar ? "mobil" : "motor"}&auto=1`}
                          className="flex-1 py-2 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-700 text-white flex items-center justify-center gap-1.5 transition"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                          <span>Ulangi Rute</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          aria-label={`Hapus riwayat rute ${item.origin} ke ${item.destination}`}
                          className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </main>

      {/* Accessible Detail Modal */}
      {selectedDetail && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-detail-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedDetail(null);
          }}
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fadeIn"
        >
          <div className="bg-white rounded-xl max-w-lg w-full shadow-xl border border-slate-200 flex flex-col max-h-[90vh] overflow-hidden my-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-white">
              <h2 id="modal-detail-title" className="font-bold text-slate-900 flex items-center gap-2 text-sm sm:text-base">
                <MapPin className="w-4 h-4 text-sky-600" />
                <span>Detail Riwayat Perjalanan</span>
              </h2>
              <button
                ref={closeModalButtonRef}
                type="button"
                onClick={() => setSelectedDetail(null)}
                aria-label="Tutup dialog detail"
                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="space-y-4 p-5 overflow-y-auto flex-1 overscroll-contain">
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs">
                <span className="font-semibold text-slate-500 block mb-1">Instruksi Perjalanan Asli:</span>
                <p className="text-slate-900 font-medium">&ldquo;{selectedDetail.raw_query || "-"}&rdquo;</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-white border border-slate-200 border-l-4 border-l-emerald-500 rounded-lg">
                  <span className="text-[11px] text-emerald-700 font-semibold block mb-0.5">Titik Awal</span>
                  <div className="font-bold text-xs text-slate-900">{selectedDetail.origin}</div>
                </div>
                <div className="p-3 bg-white border border-slate-200 border-l-4 border-l-rose-500 rounded-lg">
                  <span className="text-[11px] text-rose-700 font-semibold block mb-0.5">Titik Tujuan</span>
                  <div className="font-bold text-xs text-slate-900">{selectedDetail.destination}</div>
                </div>
              </div>

              {selectedDetail.route_data && (
                <dl className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-2">
                  <div className="flex justify-between items-center">
                    <dt className="text-slate-500">Jarak Tempuh</dt>
                    <dd className="font-mono font-bold text-slate-900">{selectedDetail.route_data.distance_km || "-"} km</dd>
                  </div>
                  <div className="flex justify-between items-center">
                    <dt className="text-slate-500">Estimasi Durasi</dt>
                    <dd className="text-right">
                      <strong className="font-mono font-bold text-slate-900">~{selectedDetail.route_data.duration_min || "-"} mnt</strong>
                      {selectedDetail.route_data.traffic_delay_min && selectedDetail.route_data.traffic_delay_min > 0 ? (
                        <span className="ml-1.5 text-[10px] font-semibold text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded border border-amber-200">
                          +{selectedDetail.route_data.traffic_delay_min} mnt padat
                        </span>
                      ) : null}
                    </dd>
                  </div>
                  {selectedDetail.route_data.eta && (
                    <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                      <dt className="text-slate-500">Jadwal Tiba</dt>
                      <dd className="font-mono font-bold text-sky-700">
                        {selectedDetail.route_data.departure_time ? `${selectedDetail.route_data.departure_time} → ` : ""}ETA {selectedDetail.route_data.eta}
                      </dd>
                    </div>
                  )}
                </dl>
              )}

              {selectedDetail.weather_data && (
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-800 block">Telemetri Cuaca 3-Titik:</span>
                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                      <div className="text-[10px] text-emerald-700 font-bold">1. AWAL</div>
                      <div className="font-mono font-bold text-slate-900 mt-0.5">
                        {selectedDetail.weather_data.origin?.temp_c ?? selectedDetail.weather_data.origin?.temp ?? "-"}°C
                      </div>
                      <div className="text-[11px] text-slate-500 truncate capitalize">{selectedDetail.weather_data.origin?.description || "Cerah"}</div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-amber-50/70 border border-amber-200">
                      <div className="text-[10px] text-amber-800 font-bold">2. TENGAH</div>
                      <div className="font-mono font-bold text-amber-950 mt-0.5">
                        {selectedDetail.weather_data.midpoint?.temp_c ?? selectedDetail.weather_data.midpoint?.temp ?? "-"}°C
                      </div>
                      <div className="text-[11px] text-amber-800 truncate capitalize">{selectedDetail.weather_data.midpoint?.description || "Cerah"}</div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                      <div className="text-[10px] text-rose-700 font-bold">3. TUJUAN</div>
                      <div className="font-mono font-bold text-slate-900 mt-0.5">
                        {selectedDetail.weather_data.destination?.temp_c ?? selectedDetail.weather_data.destination?.temp ?? "-"}°C
                      </div>
                      <div className="text-[11px] text-slate-500 truncate capitalize">{selectedDetail.weather_data.destination?.description || "Cerah"}</div>
                    </div>
                  </div>
                </div>
              )}

              <div className="p-3.5 bg-sky-50/70 border border-sky-200 rounded-lg text-xs space-y-1">
                <span className="font-bold text-slate-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-sky-600" />
                  <span>Rekomendasi Keselamatan:</span>
                </span>
                <p className="text-slate-700 leading-relaxed">{selectedDetail.ai_advice || "-"}</p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex justify-between items-center px-5 py-3.5 border-t border-slate-200 text-xs bg-slate-50">
              <span className="font-mono text-slate-500 truncate max-w-[140px] sm:max-w-none">{selectedDetail.created_at}</span>
              <div className="flex gap-2">
                <Link
                  href={`/home?q=${encodeURIComponent(selectedDetail.raw_query || "")}&vehicle=${
                    (selectedDetail.vehicle || "").includes("mobil") ? "mobil" : "motor"
                  }&auto=1`}
                  className="px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold inline-flex items-center gap-1.5 transition"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>Ulangi Rute</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setSelectedDetail(null)}
                  className="px-3.5 py-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold transition"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-auto bg-white border-t border-slate-200 py-4 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <span>&copy; 2026 SmartRoute AI — Sistem Navigasi Komuter & Telemetri Cuaca Real-Time.</span>
          <span>Arsip Perjalanan Komuter</span>
        </div>
      </footer>
    </div>
  );
}
