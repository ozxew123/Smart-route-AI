"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Route,
  CloudSun,
  Mic,
  ShieldCheck,
  CheckCircle,
  AlertTriangle,
  Search,
  Bike,
  Car,
  Menu,
  X,
  Umbrella,
  Check,
  Navigation,
  Clock
} from "lucide-react";

const demoData = [
  {
    id: "depok-tebet",
    label: "Margonda → Tebet",
    vehicle: "motor" as const,
    query: "Dari Margonda Depok ke Tebet Eco Park naik motor jangan lewat jalan licin",
    origin: { name: "Margonda, Depok", detail: "Kelembapan 62% • Angin 8 km/j", temp: "32°C", cond: "Cerah Berawan", time: "07:30 WIB" },
    mid: { name: "Pasar Minggu (Km 9.2)", detail: "Curah Hujan 4.2 mm/j • Aspal Basah", temp: "27°C", cond: "Hujan Ringan", time: "07:52 WIB", isRain: true },
    dest: { name: "Tebet Eco Park", detail: "Visibilitas 3.5 km • Hujan 12 mm/j", temp: "25°C", cond: "Hujan Sedang", time: "08:12 WIB", isRain: true },
    advTitle: "Peringatan Hujan di Titik Tengah (Km 9.2)",
    advDesc: "Singgah di SPBU Pertamina Lenteng Agung (1.5 km sebelum Pasar Minggu) untuk memakai jas hujan setelan. Batasi kecepatan ≤ 40 km/jam.",
    advMeta: "18.4 km • 42 mnt",
    statusBadge: "Waspada Hujan",
    isSafe: false
  },
  {
    id: "depok-hi",
    label: "Depok → Bundaran HI",
    vehicle: "motor" as const,
    query: "Depok ke Bundaran HI Jakarta Pusat naik motor santai",
    origin: { name: "Margonda, Depok", detail: "Kelembapan 58% • Cuaca Baik", temp: "31°C", cond: "Berawan Sejuk", time: "08:00 WIB" },
    mid: { name: "Pancoran (Km 14.0)", detail: "Awan Tebal • Angin 14 km/j", temp: "29°C", cond: "Mendung Tebal", time: "08:28 WIB", isRain: false },
    dest: { name: "Bundaran HI", detail: "Curah Hujan Ringan 2.1 mm/j", temp: "26°C", cond: "Gerimis Ringan", time: "08:54 WIB", isRain: true },
    advTitle: "Gerimis Terpantau di Area Tujuan & Hindari JLNT",
    advDesc: "Siapkan jas hujan sebelum memasuki Kuningan. Rute diarahkan via jalur arteri bawah (menghindari JLNT Casablanca bebas tilang ETLE).",
    advMeta: "23.1 km • 54 mnt",
    statusBadge: "Siaga Gerimis",
    isSafe: false
  },
  {
    id: "cibubur-monas",
    label: "Cibubur → Monas",
    vehicle: "mobil" as const,
    query: "Dari Cibubur ke Monas Jakarta Pusat bawa mobil keluarga",
    origin: { name: "Cibubur Junction", detail: "Kelembapan 70% • Suhu Nyaman", temp: "29°C", cond: "Berawan", time: "09:00 WIB" },
    mid: { name: "Simpang Cawang", detail: "Lalu Lintas Padat • Jalan Kering", temp: "30°C", cond: "Berawan", time: "09:18 WIB", isRain: false },
    dest: { name: "Gambir / Monas", detail: "Visibilitas 8 km • Jalan Kering", temp: "31°C", cond: "Cerah Berawan", time: "09:38 WIB", isRain: false },
    advTitle: "Cuaca Kondusif Sepanjang Koridor Tol Jagorawi",
    advDesc: "Tidak terdeteksi potensi hujan di 3 titik pantau. Periksa status Ganjil-Genap di pintu keluar Medan Merdeka Barat pada jam sibuk.",
    advMeta: "25.8 km • 38 mnt",
    statusBadge: "Rute Kondusif",
    isSafe: true
  }
];

export default function LandingPage() {
  const router = useRouter();
  const [activeScenario, setActiveScenario] = useState(0);
  const [isMicActive, setIsMicActive] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const currentDemo = demoData[activeScenario];

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (data?.authenticated) {
          router.replace("/home");
        }
      })
      .catch(() => {});
  }, [router]);

  const handleVoiceSimulation = () => {
    setIsMicActive(true);
    setTimeout(() => {
      setIsMicActive(false);
      setActiveScenario((prev) => (prev + 1) % demoData.length);
    }, 900);
  };

  return (
    <div className="min-h-[100dvh] bg-slate-50 text-slate-900 flex flex-col font-sans overflow-x-hidden pb-[max(1rem,env(safe-area-inset-bottom))]">
      {/* Navbar */}
      <header className="sticky top-0 z-[100] bg-white/95 backdrop-blur-sm border-b border-slate-200 pt-[env(safe-area-inset-top)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-base text-slate-900 tracking-tight">
            <div className="relative w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden flex-shrink-0">
              <Image src="/images/logo.png" alt="Logo SmartRoute AI" fill className="object-cover" />
            </div>
            <span>SmartRoute AI</span>
            <span className="text-[11px] font-mono font-semibold bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded-md">
              JABODETABEK
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav aria-label="Navigasi Utama" className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#simulasi" className="hover:text-slate-900 transition-colors">Simulasi Telemetri</a>
            <a href="#fitur" className="hover:text-slate-900 transition-colors">Kapabilitas Sistem</a>
            <a href="#perbandingan" className="hover:text-slate-900 transition-colors">Standar Keselamatan</a>
            <a href="#faq" className="hover:text-slate-900 transition-colors">Tanya Jawab</a>
          </nav>

          {/* Desktop Auth CTA */}
          <div className="hidden sm:flex items-center gap-2.5">
            <Link
              href="/login"
              className="text-sm font-semibold text-slate-700 hover:text-slate-900 px-3.5 py-2 rounded-lg hover:bg-slate-100 transition"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 px-4 py-2 rounded-lg shadow-sm transition"
            >
              <span>Buka Perencana Rute</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-4 space-y-2 shadow-md animate-fadeIn">
            <a
              href="#simulasi"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-slate-700 hover:text-slate-900"
            >
              Simulasi Telemetri
            </a>
            <a
              href="#fitur"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-slate-700 hover:text-slate-900"
            >
              Kapabilitas Sistem
            </a>
            <a
              href="#perbandingan"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-slate-700 hover:text-slate-900"
            >
              Standar Keselamatan
            </a>
            <a
              href="#faq"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-slate-700 hover:text-slate-900"
            >
              Tanya Jawab
            </a>
            <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 rounded-lg border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Masuk ke Akun
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 rounded-lg bg-sky-600 text-white text-sm font-semibold shadow-sm"
              >
                Daftar Akun Pengendara
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* Hero Section: Content-First Asymmetric Split */}
        <section className="py-10 sm:py-16 border-b border-slate-200 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              {/* Left Column: Value Proposition & Action */}
              <div className="lg:col-span-5 lg:pt-4">
                <div className="inline-flex items-center gap-2 bg-slate-100 border border-slate-200 text-slate-800 text-xs font-semibold px-3 py-1 rounded-md mb-5">
                  <span className="w-2 h-2 rounded-full bg-emerald-600" />
                  <span>Navigasi Komuter & Telemetri Cuaca 3-Titik</span>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-slate-900 tracking-tight leading-[1.15] mb-4">
                  Ketahui Titik Hujan & Aturan Jalan Sebelum Berangkat.
                </h1>

                <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6">
                  Navigasi standar hanya menghitung jarak terpendek. SmartRoute AI memantau cuaca di{" "}
                  <strong className="font-semibold text-slate-900">titik awal, tengah jalur, dan tujuan</strong> secara simultan, merekomendasikan titik singgah jas hujan, serta menjaga rute motor tetap bebas dari jalan layang terlarang.
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-8">
                  <Link
                    href="/register"
                    className="inline-flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-700 text-white font-semibold px-5 py-3 rounded-xl shadow-sm transition text-sm"
                  >
                    <Route className="w-4 h-4" />
                    <span>Mulai Rencanakan Rute</span>
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-slate-700 font-semibold px-5 py-3 rounded-xl border border-slate-200 transition text-sm"
                  >
                    <span>Masuk Akun</span>
                  </Link>
                </div>

                {/* Operational Metrics */}
                <dl className="grid grid-cols-3 gap-4 pt-6 border-t border-slate-200">
                  <div>
                    <dt className="text-xs text-slate-500 font-medium">Titik Pantau</dt>
                    <dd className="text-lg font-bold font-mono text-slate-900 mt-0.5">3 Koordinat</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500 font-medium">Jarak Pitstop</dt>
                    <dd className="text-lg font-bold font-mono text-slate-900 mt-0.5">-1.5 km</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500 font-medium">Proteksi Rute</dt>
                    <dd className="text-lg font-bold font-mono text-slate-900 mt-0.5">ETLE & Gage</dd>
                  </div>
                </dl>
              </div>

              {/* Right Column: Interactive Route & Weather Telemetry Console */}
              <div id="simulasi" className="lg:col-span-7 scroll-mt-20">
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-6 shadow-sm">
                  {/* Console Header & Scenario Tabs */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-200">
                    <div>
                      <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500 block">
                        Simulasi Telemetri Koridor
                      </span>
                      <h2 className="text-sm font-bold text-slate-900">
                        Uji Skenario Perjalanan Komuter
                      </h2>
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0" role="tablist" aria-label="Pilih skenario rute">
                      {demoData.map((d, idx) => (
                        <button
                          key={d.id}
                          type="button"
                          role="tab"
                          aria-selected={activeScenario === idx}
                          onClick={() => setActiveScenario(idx)}
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition whitespace-nowrap ${
                            activeScenario === idx
                              ? "bg-slate-900 text-white border-slate-900"
                              : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                          }`}
                        >
                          {d.vehicle === "motor" ? (
                            <Bike className="w-3.5 h-3.5" />
                          ) : (
                            <Car className="w-3.5 h-3.5" />
                          )}
                          <span>{d.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Simulated NLP Query Bar */}
                  <div className="bg-white border border-slate-200 rounded-lg p-2.5 flex items-center gap-2.5 mb-4">
                    <Search className="w-4 h-4 text-slate-400 flex-shrink-0 ml-1" />
                    <label htmlFor="demo-query-input" className="sr-only">Perintah rute simulasi</label>
                    <input
                      id="demo-query-input"
                      type="text"
                      readOnly
                      value={currentDemo.query}
                      className="bg-transparent text-xs sm:text-sm font-medium text-slate-800 w-full outline-none truncate"
                    />
                    <button
                      type="button"
                      onClick={handleVoiceSimulation}
                      aria-label="Putar skenario berikutnya dengan simulasi suara"
                      title="Ganti skenario"
                      className={`px-2.5 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 border transition flex-shrink-0 ${
                        isMicActive
                          ? "bg-rose-600 text-white border-rose-600"
                          : "bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-200"
                      }`}
                    >
                      <Mic className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">{isMicActive ? "Memproses..." : "Coba Suara"}</span>
                    </button>
                  </div>

                  {/* 3-Point Weather Telemetry Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                    {/* Origin */}
                    <div className="bg-white border border-slate-200 border-l-4 border-l-emerald-500 rounded-lg p-3.5">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-emerald-700 uppercase tracking-wider mb-1">
                        <span>1. Titik Awal</span>
                        <span className="font-mono text-slate-400">{currentDemo.origin.time}</span>
                      </div>
                      <div className="font-bold text-slate-900 text-sm truncate">{currentDemo.origin.name}</div>
                      <div className="text-xs text-slate-500 truncate mb-2.5">{currentDemo.origin.detail}</div>
                      <div className="flex items-baseline justify-between pt-2 border-t border-slate-100">
                        <span className="text-lg font-bold font-mono text-slate-900">{currentDemo.origin.temp}</span>
                        <span className="text-xs font-medium text-slate-700">{currentDemo.origin.cond}</span>
                      </div>
                    </div>

                    {/* Midpoint */}
                    <div
                      className={`bg-white border rounded-lg p-3.5 border-l-4 ${
                        currentDemo.mid.isRain
                          ? "border-amber-300 border-l-amber-500"
                          : "border-slate-200 border-l-amber-500"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] font-semibold text-amber-700 uppercase tracking-wider mb-1">
                        <span>2. Titik Tengah</span>
                        <span className="font-mono text-slate-400">{currentDemo.mid.time}</span>
                      </div>
                      <div className="font-bold text-slate-900 text-sm truncate">{currentDemo.mid.name}</div>
                      <div className="text-xs text-slate-600 truncate mb-2.5">{currentDemo.mid.detail}</div>
                      <div className="flex items-baseline justify-between pt-2 border-t border-slate-100">
                        <span className="text-lg font-bold font-mono text-slate-900">{currentDemo.mid.temp}</span>
                        <span className="text-xs font-semibold text-amber-800">{currentDemo.mid.cond}</span>
                      </div>
                    </div>

                    {/* Destination */}
                    <div className="bg-white border border-slate-200 border-l-4 border-l-rose-500 rounded-lg p-3.5">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-rose-700 uppercase tracking-wider mb-1">
                        <span>3. Titik Tujuan</span>
                        <span className="font-mono text-slate-400">{currentDemo.dest.time}</span>
                      </div>
                      <div className="font-bold text-slate-900 text-sm truncate">{currentDemo.dest.name}</div>
                      <div className="text-xs text-slate-500 truncate mb-2.5">{currentDemo.dest.detail}</div>
                      <div className="flex items-baseline justify-between pt-2 border-t border-slate-100">
                        <span className="text-lg font-bold font-mono text-slate-900">{currentDemo.dest.temp}</span>
                        <span className="text-xs font-medium text-slate-700">{currentDemo.dest.cond}</span>
                      </div>
                    </div>
                  </div>

                  {/* Safety Decision Output */}
                  <div
                    className={`rounded-lg p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      currentDemo.isSafe
                        ? "bg-emerald-50/70 border-emerald-200"
                        : "bg-amber-50/80 border-amber-200"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${
                          currentDemo.isSafe
                            ? "bg-emerald-600 text-white"
                            : "bg-amber-600 text-white"
                        }`}
                      >
                        {currentDemo.isSafe ? (
                          <CheckCircle className="w-4 h-4" />
                        ) : (
                          <AlertTriangle className="w-4 h-4" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap mb-0.5">
                          <span className="text-xs font-bold text-slate-900">{currentDemo.advTitle}</span>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${
                              currentDemo.isSafe
                                ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                                : "bg-amber-100 text-amber-900 border-amber-300"
                            }`}
                          >
                            {currentDemo.statusBadge}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed">{currentDemo.advDesc}</p>
                      </div>
                    </div>
                    <div className="text-xs font-mono font-bold text-slate-800 bg-white px-3 py-1.5 rounded-md border border-slate-200 flex-shrink-0 self-start sm:self-center">
                      {currentDemo.advMeta}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Core Capabilities Section */}
        <section id="fitur" className="scroll-mt-16 py-12 sm:py-16 bg-slate-50 border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-10">
              <span className="text-xs font-mono font-semibold text-sky-700 uppercase tracking-wider block mb-1.5">
                Arsitektur & Kapabilitas
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Dirancang untuk Kondisi Nyata Jalanan Perkotaan
              </h2>
              <p className="text-sm text-slate-600 mt-2">
                Empat modul inti yang bekerja setiap kali Anda memasukkan perintah rute perjalanan.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Capability 1 */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-9 h-9 rounded-lg bg-sky-50 border border-sky-200 text-sky-700 flex items-center justify-center">
                      <Umbrella className="w-4 h-4" />
                    </div>
                    <span className="text-[11px] font-mono font-semibold text-slate-500">MODUL 01</span>
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 mb-1.5">Prediksi Pitstop Jas Hujan</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Mendeteksi zona hujan di tengah rute dan menandai SPBU atau lokasi berteduh berkanopi sekitar 1.5 km sebelum titik basah.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-medium text-sky-700">
                  Khusus Pengendara Motor
                </div>
              </div>

              {/* Capability 2 */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <span className="text-[11px] font-mono font-semibold text-slate-500">MODUL 02</span>
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 mb-1.5">Proteksi Zero-Tilang & Gage</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Mengarahkan motor menjauhi JLNT Casablanca, Antasari, dan Flyover Pesing. Untuk mobil, mengevaluasi jadwal Ganjil-Genap otomatis.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-medium text-emerald-700">
                  Kepatuhan Rambu & ETLE
                </div>
              </div>

              {/* Capability 3 */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-9 h-9 rounded-lg bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center">
                      <CloudSun className="w-4 h-4" />
                    </div>
                    <span className="text-[11px] font-mono font-semibold text-slate-500">MODUL 03</span>
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 mb-1.5">Sampling Cuaca 3-Titik</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Menghilangkan titik buta cuaca dengan mengambil telemetri suhu, kelembapan, dan curah hujan di titik keberangkatan, tengah, dan tujuan.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-medium text-amber-800">
                  OpenWeather Radar API
                </div>
              </div>

              {/* Capability 4 */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center">
                      <Clock className="w-4 h-4" />
                    </div>
                    <span className="text-[11px] font-mono font-semibold text-slate-500">MODUL 04</span>
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 mb-1.5">Evaluasi Target Jam Tiba</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Sebutkan target tiba (misal &ldquo;sampai jam 08:00&rdquo;) melalui suara atau teks. Sistem menghitung keterlambatan macet dan jam berangkat paling lambat.
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-medium text-slate-700">
                  Groq NLP & TomTom Traffic
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Comparison Section */}
        <section id="perbandingan" className="scroll-mt-16 py-12 sm:py-16 bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-10">
              <span className="text-xs font-mono font-semibold text-sky-700 uppercase tracking-wider block mb-1.5">
                Perbandingan Pendekatan
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Mengapa Navigasi Komuter Membutuhkan Konteks Cuaca
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Conventional Navigation */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
                <div className="text-xs font-mono font-semibold text-slate-500 uppercase tracking-wider mb-1">
                  Navigasi Standar
                </div>
                <h3 className="text-base font-bold text-slate-900 mb-4">
                  Fokus Jarak Terpendek Tanpa Konteks Lapangan
                </h3>
                <ul className="space-y-3 text-xs sm:text-sm text-slate-600">
                  <li className="flex items-start gap-2.5">
                    <span className="text-rose-600 font-bold mt-0.5">✕</span>
                    <span>Hanya menampilkan cuaca di lokasi saat ini, tidak mendeteksi badai di kilometer tengah jalur.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-rose-600 font-bold mt-0.5">✕</span>
                    <span>Tidak memberi tahu kapan dan di mana pemotor harus menepi memakai jas hujan sebelum basah.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-rose-600 font-bold mt-0.5">✕</span>
                    <span>Sering mengarahkan motor ke jalan layang non-tol (JLNT) yang berisiko kecelakaan dan tilang kamera ETLE.</span>
                  </li>
                </ul>
              </div>

              {/* SmartRoute AI */}
              <div className="bg-white border-2 border-sky-600 rounded-xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-mono font-semibold text-sky-700 uppercase tracking-wider">
                    SmartRoute AI
                  </span>
                  <span className="text-[11px] font-semibold bg-sky-50 text-sky-800 border border-sky-200 px-2 py-0.5 rounded">
                    Rekomendasi Komuter
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 mb-4">
                  Keputusan Rute Proaktif Berbasis Keselamatan
                </h3>
                <ul className="space-y-3 text-xs sm:text-sm text-slate-700">
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span><strong>Telemetri 3 Koordinat:</strong> Memeriksa cuaca di titik berangkat, titik tengah rute, dan tujuan sekaligus.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span><strong>Rekomendasi Pitstop:</strong> Menunjukkan titik SPBU atau kanopi 1.5 km sebelum memasuki area hujan.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span><strong>Filter Aturan Jalan:</strong> Peringatan jalur terlarang motor & pengecekan tanggal Ganjil-Genap mobil.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section id="faq" className="scroll-mt-16 py-12 sm:py-16 bg-slate-50 border-b border-slate-200">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <div className="mb-8">
              <span className="text-xs font-mono font-semibold text-sky-700 uppercase tracking-wider block mb-1.5">
                Informasi Teknis
              </span>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                Pertanyaan yang Sering Diajukan
              </h2>
            </div>

            <div className="space-y-3">
              <div className="bg-white rounded-xl border border-slate-200 p-5">
                <h3 className="text-sm font-bold text-slate-900 mb-1.5">
                  Mengapa SmartRoute AI memeriksa 3 titik cuaca sekaligus?
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Di wilayah Jabodetabek, cuaca di titik keberangkatan (misalnya Depok) sering kali cerah, tetapi di tengah jalur (seperti Pasar Minggu atau Pancoran) sudah turun hujan deras. Pemantauan 3 titik mencegah Anda terjebak hujan mendadak di jalan tanpa persiapan.
                </p>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-5">
                <h3 className="text-sm font-bold text-slate-900 mb-1.5">
                  Bagaimana cara kerja rekomendasi titik singgah jas hujan?
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Saat radar mendeteksi hujan di titik tengah atau tujuan, sistem mencari titik aman sepanjang poligon rute sekitar 1.5 km sebelum memasuki zona hujan (seperti SPBU Pertamina atau shelter berkanopi) dan menandainya di peta navigasi.
                </p>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-5">
                <h3 className="text-sm font-bold text-slate-900 mb-1.5">
                  Bagaimana format perintah suara atau teks yang didukung?
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Anda dapat mengetik atau berbicara dengan kalimat sehari-hari, misalnya: <em>&ldquo;Dari Margonda Depok ke Kampus Gunadarma F4 naik motor harus sampai jam 08:00&rdquo;</em>. Mesin NLP kami otomatis mengekstrak lokasi asal, tujuan, jenis kendaraan, dan target waktu tiba.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA Banner */}
        <section className="py-12 bg-slate-900 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight mb-1.5">
                Mulai Perjalanan Harian dengan Data Cuaca Akurat
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
                Buat akun gratis untuk menyimpan lokasi favorit, memantau riwayat rute komuter, dan mengakses peta navigasi real-time.
              </p>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <Link
                href="/register"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold px-5 py-3 rounded-xl transition text-sm whitespace-nowrap"
              >
                <Navigation className="w-4 h-4" />
                <span>Daftar Akun Gratis</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <span>&copy; 2026 SmartRoute AI — Sistem Navigasi Komuter & Telemetri Cuaca Real-Time.</span>
          <div className="flex items-center gap-5 font-medium">
            <Link href="/home" className="hover:text-slate-900">Perencana Rute</Link>
            <Link href="/history" className="hover:text-slate-900">Riwayat</Link>
            <Link href="/login" className="hover:text-slate-900">Masuk</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
