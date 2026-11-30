"use client";

import React, { useState, useEffect, Suspense } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Mic,
  Search,
  Bike,
  Car,
  ShieldCheck,
  AlertTriangle,
  RotateCw,
  Clock,
  MapPin,
  Compass,
  ArrowRight,
  MessageSquare,
  Navigation,
  CheckCircle,
  Umbrella
} from "lucide-react";
import UserNavDropdown from "@/components/UserNavDropdown";
import FavoriteLocations from "@/components/FavoriteLocations";

// Import MapComponent dynamically without SSR (FR-02)
const MapComponent = dynamic(() => import("@/components/MapComponent"), {
  ssr: false,
  loading: () => (
    <div
      role="status"
      aria-busy="true"
      className="w-full h-full min-h-[320px] sm:min-h-[460px] lg:min-h-[540px] flex items-center justify-center bg-slate-100 rounded-xl text-slate-500 font-medium text-xs"
    >
      <RotateCw className="w-4 h-4 animate-spin mr-2 text-sky-600" />
      <span>Memuat kanvas peta navigasi...</span>
    </div>
  ),
});

interface WeatherNode {
  name?: string;
  temp?: number;
  temp_c?: number;
  description?: string;
  condition?: string;
  icon?: string;
  reference_time?: string;
  is_available?: boolean;
}

function HomeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const [vehicle, setVehicle] = useState<"motor" | "mobil">("motor");
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [alertMessage, setAlertMessage] = useState<{ type: string; text: string } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [hasDetectedLocation, setHasDetectedLocation] = useState(false);
  const [detectedLocationName, setDetectedLocationName] = useState<string | null>(null);

  const handleDetectLocation = () => {
    if (hasDetectedLocation || isLocating) return;

    setLocationError(null);

    if (!navigator.geolocation) {
      setLocationError("Browser tidak mendukung deteksi lokasi GPS.");
      return;
    }

    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const res = await fetch(
            `/api/reverse-geocode?lat=${latitude}&lon=${longitude}`
          );
          const data = await res.json();

          if (!res.ok) {
            throw new Error(data.error || "Gagal mendeteksi nama lokasi.");
          }

          const locName = data.locationName;
          setDetectedLocationName(locName);

          setQuery((prev: string) => {
            const trimmed = prev.trim();
            if (!trimmed) {
              return `Dari ${locName} ke `;
            }

            const keMatch = trimmed.match(/(?:ke\s+)(.+)$/i);
            if (keMatch && keMatch[1]) {
              const dest = keMatch[1].trim();
              return `Dari ${locName} ke ${dest}`;
            }

            const cleanOrigin = trimmed.replace(/^dari\s+/i, "").trim();
            if (cleanOrigin) {
              return `Dari ${locName} ke ${cleanOrigin}`;
            }

            return `Dari ${locName} ke `;
          });

          setHasDetectedLocation(true);
        } catch (err) {
          setLocationError(
            err instanceof Error ? err.message : "Gagal memuat nama lokasi."
          );
        } finally {
          setIsLocating(false);
        }
      },
      (error) => {
        setIsLocating(false);
        if (error.code === error.PERMISSION_DENIED) {
          setLocationError("Izin akses lokasi ditolak. Aktifkan izin lokasi di browser.");
        } else {
          setLocationError("Tidak dapat mengambil koordinat GPS saat ini.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Proteksi halaman Navigator: harus login terlebih dahulu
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

  // FR-06: State Modul Klarifikasi Asisten
  const [clarification, setClarification] = useState<{
    needed: boolean;
    message: string;
    missingOrigin: boolean;
    missingDest: boolean;
    extracted: { origin?: string; destination?: string; vehicle?: string };
  } | null>(null);
  const [clarificationInput, setClarificationInput] = useState("");

  // Result state from backend (FR-02, FR-03, FR-04, FR-05)
  const [resultData, setResultData] = useState<{
    route?: {
      coordinates: [number, number][];
      distance_km: number;
      duration_min: number;
      normal_duration_min?: number;
      traffic_delay_min?: number;
      departure_time?: string;
      eta?: string;
      target_arrival_time?: string | null;
      arrival_status?: "tepat_waktu" | "berisiko_terlambat" | null;
      delay_risk_min?: number;
      latest_departure_time?: string | null;
      routing_engine?: "tomtom" | "osrm";
      origin: { lat: number; lon: number };
      midpoint: { lat: number; lon: number };
      destination: { lat: number; lon: number };
    };
    arrival_evaluation?: {
      has_target: boolean;
      departure_time: string;
      eta: string;
      target_arrival_time: string | null;
      arrival_status: "tepat_waktu" | "berisiko_terlambat" | null;
      delay_risk_min: number;
      latest_departure_time: string | null;
      message: string;
    };
    weather?: {
      origin: WeatherNode;
      midpoint: WeatherNode;
      destination: WeatherNode;
    };
    risk?: {
      risk_level?: string;
      level?: string;
      rain_detected?: boolean;
      rain_locations?: string[];
      primary_weather_icon?: string;
      missing_weather?: string[];
    };
    advice?: string;
    entities?: {
      origin: string;
      destination: string;
      vehicle: string;
      plate?: string;
      target_arrival_time?: string | null;
    };
    pitstop?: {
      needed: boolean;
      shelter_name: string;
      distance_before_km: number;
      reason: string;
      advice: string;
      coords: { lat: number; lon: number } | null;
    };
    zero_tilang?: {
      status: "aman" | "waspada" | "perhatian";
      rule_type: string;
      title: string;
      message: string;
      restricted_zones: string[];
      safe_alternative_note: string;
      today_date_number: number;
      today_rule: "Ganjil" | "Genap";
      user_plate: "Ganjil" | "Genap";
      is_rush_hour: boolean;
    };
  } | null>(null);

  // Handle URL query parameters for repeating search
  useEffect(() => {
    const qParam = searchParams.get("q") || searchParams.get("query");
    const vehParam = searchParams.get("vehicle");
    const autoParam = searchParams.get("auto");

    if (qParam) {
      setQuery(decodeURIComponent(qParam));
      if (vehParam === "motor" || vehParam === "mobil") {
        setVehicle(vehParam);
      }

      if (autoParam === "1" || autoParam === "true") {
        setTimeout(() => {
          handleExecuteRoute(decodeURIComponent(qParam), (vehParam as "motor" | "mobil") || "motor");
        }, 500);
      }
    }
  }, [searchParams]);

  // Voice Recognition via Web Speech API (FR-01)
  const toggleVoice = () => {
    interface SpeechRecognitionResultEvent {
      results: {
        [index: number]: {
          [index: number]: {
            transcript: string;
          };
        };
      };
    }

    interface SpeechRecognitionInstance {
      lang: string;
      continuous: boolean;
      interimResults: boolean;
      onstart: (() => void) | null;
      onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
      onerror: (() => void) | null;
      onend: (() => void) | null;
      start: () => void;
    }

    type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    const SpeechRecognition = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setAlertMessage({
        type: "warning",
        text: "Browser Anda tidak mendukung Web Speech API. Gunakan Google Chrome atau Microsoft Edge.",
      });
      return;
    }

    if (isRecording) {
      setIsRecording(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = "id-ID";
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => setIsRecording(true);
      recognition.onresult = (event: SpeechRecognitionResultEvent) => {
        const transcript = event.results[0][0].transcript.trim();
        setIsRecording(false);

        // Jika suara pengguna menyebut rute utuh "Dari [X] ke [Y]"
        const fullRouteMatch = transcript.match(/^dari\s+(.+?)\s+ke\s+(.+)$/i);
        if (fullRouteMatch) {
          setHasDetectedLocation(false);
          setDetectedLocationName(null);
          setQuery(transcript);
          return;
        }

        // Jika lokasi GPS sudah terpasang, pertahankan titik asal GPS dan cukup pasang tujuannya
        if (hasDetectedLocation && detectedLocationName) {
          const keMatch = transcript.match(/(?:ke\s+)(.+)$/i);
          let destination = "";
          if (keMatch && keMatch[1]) {
            destination = keMatch[1].trim();
          } else {
            destination = transcript
              .replace(/^(?:gua|gw|saya|aku)?\s*(?:mau|ingin|otw|pergi|menuju)?\s*(?:ke)?\s*/i, "")
              .trim();
          }

          if (destination) {
            setQuery(`Dari ${detectedLocationName} ke ${destination}`);
            return;
          }
        }

        // Fallback jika query sebelumnya sudah memiliki titik awal "Dari [X] ke "
        setQuery((prevQuery) => {
          const trimmedPrev = prevQuery.trim();
          const fromMatch = trimmedPrev.match(/^Dari\s+(.+?)\s+ke\s*(.*)$/i);
          if (fromMatch && fromMatch[1]) {
            const currentOrigin = fromMatch[1].trim();
            const keMatch = transcript.match(/(?:ke\s+)(.+)$/i);
            const destination = keMatch && keMatch[1]
              ? keMatch[1].trim()
              : transcript.replace(/^(?:gua|gw|saya|aku)?\s*(?:mau|ingin|otw|pergi|menuju)?\s*(?:ke)?\s*/i, "").trim();

            if (destination) {
              return `Dari ${currentOrigin} ke ${destination}`;
            }
          }

          return transcript;
        });
      };
      recognition.onerror = () => setIsRecording(false);
      recognition.onend = () => setIsRecording(false);

      recognition.start();
    } catch (err) {
      console.error("Speech recognition error:", err);
      setIsRecording(false);
    }
  };

  const handleExecuteRoute = async (searchQuery: string, searchVehicle: "motor" | "mobil") => {
    if (!searchQuery.trim()) return;

    setIsLoading(true);
    setAlertMessage(null);
    setClarification(null);

    try {
      const resp = await fetch("/api/process-route", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: searchQuery, vehicle: searchVehicle }),
      });

      const data = await resp.json();

      // FR-06: Tangani Modul Klarifikasi Asisten jika informasi belum lengkap
      if (!data.success && data.clarification_needed) {
        const extracted = data.extracted || {};
        setClarification({
          needed: true,
          message: data.message || "Mohon lengkapi informasi perjalanan Anda.",
          missingOrigin: !extracted.origin,
          missingDest: !extracted.destination,
          extracted
        });
        setResultData(null);
        return;
      }

      // NFR & AC 3: Penanganan Kegagalan Layanan Eksternal
      if (!data.success) {
        setResultData(null);
        setAlertMessage({
          type: "warning",
          text: data.message || "Gagal memproses rute perjalanan. Layanan geocoding atau routing tidak menemukan lokasi.",
        });
        return;
      }

      setResultData(data);
    } catch (err) {
      console.error("API error:", err);
      setResultData(null);
      setAlertMessage({
        type: "danger",
        text: "Terjadi gangguan koneksi saat memproses rute perjalanan. Silakan coba sesaat lagi.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleExecuteRoute(query, vehicle);
  };

  const handleClarificationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clarification || !clarificationInput.trim()) return;

    let synthesizedQuery = "";
    if (clarification.missingOrigin && clarification.extracted.destination) {
      synthesizedQuery = `Dari ${clarificationInput.trim()} ke ${clarification.extracted.destination} naik ${vehicle}`;
    } else if (clarification.missingDest && clarification.extracted.origin) {
      synthesizedQuery = `Dari ${clarification.extracted.origin} ke ${clarificationInput.trim()} naik ${vehicle}`;
    } else {
      synthesizedQuery = clarificationInput.trim();
    }

    setQuery(synthesizedQuery);
    setClarification(null);
    setClarificationInput("");
    handleExecuteRoute(synthesizedQuery, vehicle);
  };

  const weatherIconCode =
    resultData?.risk?.primary_weather_icon ||
    resultData?.weather?.midpoint?.icon ||
    "01d";
  const weatherIconUrl = `https://openweathermap.org/img/wn/${weatherIconCode}@2x.png`;

  const riskLevelText = resultData?.risk?.risk_level || resultData?.risk?.level || "Rendah";

  return (
    <div className="min-h-[100dvh] bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* Top Navbar */}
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
                aria-current="page"
                className="px-3 py-1.5 rounded-lg bg-sky-50 text-sky-700 border border-sky-200/80 flex items-center gap-1.5"
              >
                <Compass className="w-4 h-4" />
                <span className="hidden sm:inline">Perencana Rute</span>
                <span className="sm:hidden">Rute</span>
              </Link>
              <Link
                href="/history"
                className="px-3 py-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors flex items-center gap-1.5"
              >
                <Clock className="w-4 h-4" />
                <span>Riwayat</span>
              </Link>
            </nav>
            <UserNavDropdown />
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* ========================================================
               KOLOM KIRI: INPUT PINTAR, FAVORIT, KLARIFIKASI, KEPUTUSAN AI
               ======================================================== */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {/* FR-01: Panel Input Pintar (Teks & Suara) */}
            <section aria-labelledby="planner-heading" className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-1">
                <h1 id="planner-heading" className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <Compass className="w-4 h-4 text-sky-600" />
                  <span>Perencana Rute & Cuaca</span>
                </h1>
                <span className="text-[11px] font-mono font-medium text-slate-400">NLP + GPS</span>
              </div>
              <p className="text-xs text-slate-500 mb-4">
                Ketik atau ucapkan titik awal, tujuan, dan jam tiba yang diinginkan.
              </p>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div>
                  <label htmlFor="route-query" className="text-xs font-semibold text-slate-700 block mb-1.5">
                    Instruksi Perjalanan
                  </label>

                  <div className="relative">
                    <textarea
                      id="route-query"
                      rows={2}
                      value={query}
                      onChange={(e) => {
                        setQuery(e.target.value);
                        if (!e.target.value.trim()) {
                          setHasDetectedLocation(false);
                          setDetectedLocationName(null);
                        }
                      }}
                      placeholder="Contoh: Dari Margonda Depok ke Kampus F4 sampai jam 08:00"
                      required
                      className="w-full text-base sm:text-sm font-medium bg-white border border-slate-200 rounded-lg p-3 pr-11 focus:border-sky-600 focus:ring-2 focus:ring-sky-500/20 outline-none transition resize-none placeholder:text-slate-400"
                    />
                    <button
                      type="button"
                      onClick={toggleVoice}
                      aria-label={isRecording ? "Hentikan perekaman suara" : "Input rute dengan suara"}
                      aria-pressed={isRecording}
                      title="Input dengan suara"
                      className={`absolute right-2.5 top-2.5 p-2 rounded-md border transition ${
                        isRecording
                          ? "bg-rose-600 text-white border-rose-600 animate-pulse"
                          : "bg-slate-50 text-slate-600 border-slate-200 hover:text-sky-600 hover:bg-sky-50"
                      }`}
                    >
                      <Mic className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Tombol Lokasi Saya di bawah textarea */}
                  <div className="mt-2.5">
                    <button
                      type="button"
                      onClick={handleDetectLocation}
                      disabled={isLocating || hasDetectedLocation}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition ${
                        hasDetectedLocation
                          ? "bg-emerald-50 text-emerald-700 border-emerald-300 cursor-not-allowed opacity-90 shadow-none"
                          : isLocating
                          ? "bg-slate-100 text-slate-500 border-slate-200 cursor-wait"
                          : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100 active:scale-95 shadow-xs"
                      }`}
                    >
                      {isLocating ? (
                        <>
                          <RotateCw className="w-3.5 h-3.5 animate-spin text-sky-600" />
                          <span>Mendeteksi GPS...</span>
                        </>
                      ) : hasDetectedLocation ? (
                        <>
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                          <span>✓ Lokasi Terpasang</span>
                        </>
                      ) : (
                        <>
                          <span>📍</span>
                          <span>Lokasi Saya</span>
                        </>
                      )}
                    </button>
                  </div>

                  {locationError && (
                    <div role="alert" className="mt-2 p-2.5 rounded-lg text-xs font-medium bg-rose-50 text-rose-800 border border-rose-200 flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                      <span>{locationError}</span>
                    </div>
                  )}

                  {isRecording && (
                    <div role="status" className="text-xs text-rose-600 font-semibold mt-1.5 inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping" />
                      <span>Mendengarkan suara Anda...</span>
                    </div>
                  )}
                </div>

                {/* Moda Kendaraan */}
                <fieldset>
                  <legend className="text-xs font-semibold text-slate-700 block mb-1.5">
                    Moda Kendaraan
                  </legend>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      aria-pressed={vehicle === "motor"}
                      onClick={() => setVehicle("motor")}
                      className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-semibold border transition ${
                        vehicle === "motor"
                          ? "bg-sky-50 text-sky-800 border-sky-600 ring-1 ring-sky-600/20"
                          : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <Bike className="w-4 h-4" />
                      <span>Sepeda Motor</span>
                    </button>

                    <button
                      type="button"
                      aria-pressed={vehicle === "mobil"}
                      onClick={() => setVehicle("mobil")}
                      className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-semibold border transition ${
                        vehicle === "mobil"
                          ? "bg-sky-50 text-sky-800 border-sky-600 ring-1 ring-sky-600/20"
                          : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <Car className="w-4 h-4" />
                      <span>Mobil Pribadi</span>
                    </button>
                  </div>
                </fieldset>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-sky-600 hover:bg-sky-700 text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm transition flex items-center justify-center gap-2 text-sm disabled:opacity-60"
                >
                  {isLoading ? (
                    <>
                      <RotateCw className="w-4 h-4 animate-spin" />
                      <span>Menganalisis Rute & Cuaca...</span>
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4" />
                      <span>Analisis Rute Sekarang</span>
                    </>
                  )}
                </button>
              </form>

              {/* Status Alert Error */}
              {alertMessage && (
                <div
                  role="alert"
                  className={`mt-4 p-3 rounded-lg text-xs font-medium border flex items-start gap-2.5 ${
                    alertMessage.type === "danger"
                      ? "bg-rose-50 text-rose-800 border-rose-200"
                      : "bg-amber-50 text-amber-900 border-amber-200"
                  }`}
                >
                  <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{alertMessage.text}</span>
                </div>
              )}
            </section>

            {/* Lokasi Favorit */}
            <FavoriteLocations
              onSelect={(address) =>
                setQuery((prev) => {
                  const trimmed = prev.trim();
                  if (!trimmed) return `Dari ${address} ke `;
                  if (trimmed.toLowerCase().startsWith("dari ") && !trimmed.toLowerCase().includes(" ke ")) {
                    return `${trimmed} ke ${address}`;
                  }
                  return `Dari ${address} ke `;
                })
              }
            />

            {/* FR-06: MODUL KLARIFIKASI ASISTEN */}
            {clarification && (
              <section
                aria-labelledby="clarification-heading"
                className="bg-sky-50/80 border border-sky-200 rounded-xl p-4 shadow-sm animate-fadeIn"
              >
                <div className="flex items-center gap-2.5 mb-2">
                  <div className="w-7 h-7 rounded-lg bg-sky-600 text-white flex items-center justify-center flex-shrink-0">
                    <MessageSquare className="w-3.5 h-3.5" />
                  </div>
                  <h2 id="clarification-heading" className="font-bold text-sm text-slate-900">
                    Lengkapi Lokasi Perjalanan
                  </h2>
                </div>

                <p className="text-xs text-slate-700 mb-3 leading-relaxed">
                  {clarification.missingOrigin && clarification.extracted.destination ? (
                    <>
                      Tujuan ke <strong className="text-slate-900">&ldquo;{clarification.extracted.destination}&rdquo;</strong> terdeteksi, namun{" "}
                      <strong className="text-rose-700">titik awal keberangkatan</strong> belum disebutkan:
                    </>
                  ) : clarification.missingDest && clarification.extracted.origin ? (
                    <>
                      Titik awal dari <strong className="text-slate-900">&ldquo;{clarification.extracted.origin}&rdquo;</strong> terdeteksi, namun lokasi tujuan belum disebutkan:
                    </>
                  ) : (
                    clarification.message
                  )}
                </p>

                <form onSubmit={handleClarificationSubmit} className="space-y-2.5">
                  <div className="relative">
                    <label htmlFor="clarification-input" className="sr-only">
                      Lokasi tambahan
                    </label>
                    <input
                      id="clarification-input"
                      type="text"
                      required
                      value={clarificationInput}
                      onChange={(e) => setClarificationInput(e.target.value)}
                      placeholder={
                        clarification.missingOrigin
                          ? "Ketik lokasi awal (cth: Margonda, Depok)"
                          : "Ketik lokasi tujuan (cth: Tebet Eco Park)"
                      }
                      className="w-full text-base sm:text-xs font-medium pl-3 pr-16 py-2 rounded-lg border border-sky-300 bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                    />
                    <button
                      type="button"
                      onClick={() => setClarificationInput("Margonda, Depok")}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2 py-1 rounded bg-sky-100 hover:bg-sky-200 text-sky-800 text-[10px] font-semibold transition inline-flex items-center gap-1"
                    >
                      <Navigation className="w-2.5 h-2.5" />
                      <span>Depok</span>
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="flex-1 py-2 px-3 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs rounded-lg transition inline-flex items-center justify-center gap-1.5"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                      <span>Lanjutkan Analisis</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setClarification(null)}
                      className="py-2 px-3 bg-white border border-slate-200 text-slate-700 font-medium text-xs rounded-lg hover:bg-slate-50 transition"
                    >
                      Batal
                    </button>
                  </div>
                </form>
              </section>
            )}

            {/* Loading Skeleton for Route Results */}
            {isLoading && (
              <div
                role="status"
                aria-busy="true"
                aria-label="Memproses analisis rute dan cuaca"
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="h-4 w-36 bg-slate-100 animate-pulse rounded" />
                  <div className="h-5 w-20 bg-slate-100 animate-pulse rounded-md" />
                </div>
                <div className="h-14 bg-slate-100 animate-pulse rounded-lg" />
                <div className="h-16 bg-slate-100 animate-pulse rounded-lg" />
              </div>
            )}

            {/* FR-05: KARTU AI ADVISOR (SARAN KESELAMATAN) */}
            {!isLoading && resultData && resultData.advice && (
              <section aria-labelledby="safety-advice-heading" className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm animate-fadeIn">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-sky-50 border border-sky-200 text-sky-700 flex items-center justify-center">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <h2 id="safety-advice-heading" className="font-bold text-slate-900 text-sm">
                      Rekomendasi Keselamatan
                    </h2>
                  </div>

                  <span
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md border uppercase tracking-wider ${
                      riskLevelText.toLowerCase().includes("tinggi")
                        ? "bg-rose-50 text-rose-800 border-rose-200"
                        : riskLevelText.toLowerCase().includes("sedang")
                        ? "bg-amber-50 text-amber-800 border-amber-200"
                        : "bg-emerald-50 text-emerald-800 border-emerald-200"
                    }`}
                  >
                    Risiko {riskLevelText}
                  </span>
                </div>

                {/* Weather Status Strip */}
                <div className="p-3 bg-slate-50 rounded-lg mb-3 border border-slate-200 flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={weatherIconUrl}
                    alt="Ikon Kondisi Cuaca"
                    className="w-10 h-10 flex-shrink-0 object-contain"
                  />
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      {resultData.risk?.rain_detected
                        ? "Potensi Hujan Terdeteksi di Jalur"
                        : "Cuaca Kondusif di Sepanjang Jalur"}
                    </div>
                    <div className="text-[11px] text-slate-600 mt-0.5">
                      {resultData.risk?.rain_locations && resultData.risk.rain_locations.length > 0
                        ? `Titik Hujan: ${resultData.risk.rain_locations.join(", ")}`
                        : "Tidak ada curah hujan ekstrem pada 3 titik pantau"}
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed bg-slate-50/70 p-3 rounded-lg border border-slate-200/80">
                  {resultData.advice}
                </p>
              </section>
            )}

            {/* FITUR 1: JAS HUJAN PITSTOP PREDICTOR */}
            {!isLoading && resultData?.pitstop?.needed && (
              <section aria-labelledby="pitstop-heading" className="bg-white border border-sky-200 border-l-4 border-l-sky-600 rounded-xl p-5 shadow-sm animate-fadeIn">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-sky-600 text-white flex items-center justify-center">
                      <Umbrella className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 id="pitstop-heading" className="font-bold text-slate-900 text-sm">
                        Titik Singgah Jas Hujan
                      </h2>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono font-semibold bg-sky-50 text-sky-800 border border-sky-200 px-2 py-0.5 rounded-md">
                    -{resultData.pitstop.distance_before_km} km
                  </span>
                </div>

                <div className="bg-slate-50 rounded-lg p-3 border border-slate-200 mb-3 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Lokasi Rekomendasi:</span>
                    <strong className="text-slate-900 text-right">{resultData.pitstop.shelter_name}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Jarak Sebelum Hujan:</span>
                    <span className="font-mono font-semibold text-sky-700">± {resultData.pitstop.distance_before_km} km</span>
                  </div>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed">
                  {resultData.pitstop.advice}
                </p>
              </section>
            )}

            {/* FITUR 2: ZERO-TILANG & GANJIL-GENAP */}
            {!isLoading && resultData?.zero_tilang && (
              <section
                aria-labelledby="tilang-heading"
                className={`bg-white border rounded-xl p-5 shadow-sm animate-fadeIn border-l-4 ${
                  resultData.zero_tilang.status === "waspada"
                    ? "border-amber-200 border-l-amber-500"
                    : "border-emerald-200 border-l-emerald-600"
                }`}
              >
                <div className="flex items-center justify-between mb-2.5">
                  <div className="flex items-center gap-2">
                    <ShieldCheck
                      className={`w-4 h-4 ${
                        resultData.zero_tilang.status === "waspada" ? "text-amber-600" : "text-emerald-600"
                      }`}
                    />
                    <h2 id="tilang-heading" className="font-bold text-slate-900 text-sm">
                      Status Aturan Jalan
                    </h2>
                  </div>

                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border uppercase ${
                      resultData.zero_tilang.status === "waspada"
                        ? "bg-amber-50 text-amber-800 border-amber-200"
                        : "bg-emerald-50 text-emerald-800 border-emerald-200"
                    }`}
                  >
                    {resultData.zero_tilang.status}
                  </span>
                </div>

                <div className="text-xs font-bold text-slate-900 mb-1">
                  {resultData.zero_tilang.title}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed mb-3">
                  {resultData.zero_tilang.message}
                </p>

                {resultData.zero_tilang.safe_alternative_note && (
                  <div className="bg-slate-50 rounded-lg p-3 border border-slate-200 text-xs text-slate-700 flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-slate-900">Jalur Alternatif: </strong>
                      <span>{resultData.zero_tilang.safe_alternative_note}</span>
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* FR-03: INFORMASI DETAIL RUTE */}
            {!isLoading && resultData && resultData.route && (
              <section aria-labelledby="route-summary-heading" className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm animate-fadeIn">
                <div className="flex items-center justify-between mb-3">
                  <h2 id="route-summary-heading" className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <Compass className="w-4 h-4 text-sky-600" />
                    <span>Ringkasan Perjalanan</span>
                  </h2>
                  <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                    {resultData.route.routing_engine === "tomtom" ? "TomTom Traffic" : "OSRM Engine"}
                  </span>
                </div>

                {/* Target Arrival Time Evaluation */}
                {resultData.route.target_arrival_time && (
                  <div
                    className={`p-3 rounded-lg mb-3.5 border ${
                      resultData.route.arrival_status === "berisiko_terlambat"
                        ? "bg-rose-50 border-rose-200 text-rose-950"
                        : "bg-emerald-50 border-emerald-200 text-emerald-950"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-bold flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Target Tiba: {resultData.route.target_arrival_time}</span>
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase border ${
                          resultData.route.arrival_status === "berisiko_terlambat"
                            ? "bg-rose-100 text-rose-800 border-rose-300"
                            : "bg-emerald-100 text-emerald-800 border-emerald-300"
                        }`}
                      >
                        {resultData.route.arrival_status === "berisiko_terlambat" ? "Berisiko Terlambat" : "Tepat Waktu"}
                      </span>
                    </div>

                    {resultData.route.arrival_status === "berisiko_terlambat" ? (
                      <p className="text-xs leading-relaxed text-rose-800">
                        Estimasi tiba <strong className="font-mono">{resultData.route.eta}</strong> (terlambat ±{resultData.route.delay_risk_min || 0} mnt).{" "}
                        {resultData.route.latest_departure_time && (
                          <span>
                            Berangkat paling lambat pukul <strong className="font-mono underline">{resultData.route.latest_departure_time}</strong>.
                          </span>
                        )}
                      </p>
                    ) : (
                      <p className="text-xs leading-relaxed text-emerald-800">
                        Diprediksi tiba pukul <strong className="font-mono">{resultData.route.eta}</strong>, sebelum target Anda.
                      </p>
                    )}
                  </div>
                )}

                <dl className="divide-y divide-slate-100 text-xs">
                  <div className="flex justify-between py-2">
                    <dt className="text-slate-500">Titik Awal</dt>
                    <dd className="font-semibold text-slate-900 text-right">{resultData.entities?.origin || "-"}</dd>
                  </div>
                  <div className="flex justify-between py-2">
                    <dt className="text-slate-500">Titik Tujuan</dt>
                    <dd className="font-semibold text-slate-900 text-right">{resultData.entities?.destination || "-"}</dd>
                  </div>
                  <div className="flex justify-between py-2">
                    <dt className="text-slate-500">Jarak Tempuh</dt>
                    <dd className="font-mono font-bold text-slate-900">{resultData.route.distance_km} km</dd>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <dt className="text-slate-500">Estimasi Durasi</dt>
                    <dd className="text-right flex items-center gap-1.5">
                      <strong className="font-mono font-bold text-slate-900">
                        ~{resultData.route.duration_min} mnt
                      </strong>
                      {typeof resultData.route.traffic_delay_min === "number" && resultData.route.traffic_delay_min > 0 ? (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                          +{resultData.route.traffic_delay_min}m padat
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                          Lancar
                        </span>
                      )}
                    </dd>
                  </div>
                  {resultData.route.departure_time && resultData.route.eta && (
                    <div className="flex justify-between items-center py-2">
                      <dt className="text-slate-500">Jadwal Perjalanan</dt>
                      <dd className="font-mono text-xs text-slate-800">
                        <span>{resultData.route.departure_time}</span>
                        <span className="mx-1.5 text-slate-400">→</span>
                        <strong className="text-sky-700 font-bold">ETA {resultData.route.eta}</strong>
                      </dd>
                    </div>
                  )}
                  <div className="flex justify-between items-center pt-2">
                    <dt className="text-slate-500">Moda Kendaraan</dt>
                    <dd className="px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-800 capitalize">
                      {vehicle === "mobil" ? "Mobil Pribadi" : "Sepeda Motor"}
                    </dd>
                  </div>
                </dl>
              </section>
            )}
          </div>

          {/* ========================================================
               KOLOM KANAN: TELEMETRI CUACA 3 TITIK & PETA NAVIGASI
               ======================================================== */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {/* FR-04: Informasi Cuaca 3 Titik Spesifik */}
            {resultData && resultData.weather ? (
              <section aria-labelledby="weather-telemetry-heading" className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <h2 id="weather-telemetry-heading" className="text-sm font-bold text-slate-900">
                    Telemetri Cuaca 3-Titik Koridor
                  </h2>
                  {resultData.route?.departure_time && (
                    <span className="text-xs font-mono text-slate-500">
                      Berangkat: {resultData.route.departure_time}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 animate-fadeIn">
                  {/* Titik Awal */}
                  <div className="bg-slate-50/70 border border-slate-200 rounded-lg p-3.5 border-l-4 border-l-emerald-500">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
                        1. Titik Awal
                      </span>
                      {resultData.weather.origin.reference_time && (
                        <span className="text-[11px] font-mono text-slate-500">
                          {resultData.weather.origin.reference_time}
                        </span>
                      )}
                    </div>
                    <div className="font-semibold text-slate-900 text-xs truncate">
                      {resultData.entities?.origin || resultData.weather.origin.name || "Titik Keberangkatan"}
                    </div>
                    <div className="flex items-baseline justify-between mt-2.5 pt-2 border-t border-slate-200/80">
                      <span className="text-xs text-slate-600 capitalize">
                        {resultData.weather.origin.description || "Cerah"}
                      </span>
                      <span className="font-mono font-bold text-slate-900 text-base">
                        {resultData.weather.origin.temp_c ?? resultData.weather.origin.temp ?? 29}°C
                      </span>
                    </div>
                  </div>

                  {/* Titik Tengah */}
                  <div className="bg-slate-50/70 border border-slate-200 rounded-lg p-3.5 border-l-4 border-l-amber-500">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">
                        2. Titik Tengah
                      </span>
                      {resultData.weather.midpoint.reference_time && (
                        <span className="text-[11px] font-mono text-amber-700">
                          {resultData.weather.midpoint.reference_time}
                        </span>
                      )}
                    </div>
                    <div className="font-semibold text-slate-900 text-xs truncate">
                      {resultData.weather.midpoint.name || "Jalur Tengah"}
                    </div>
                    <div className="flex items-baseline justify-between mt-2.5 pt-2 border-t border-slate-200/80">
                      <span className="text-xs text-slate-600 capitalize">
                        {resultData.weather.midpoint.description || "Berawan"}
                      </span>
                      <span className="font-mono font-bold text-slate-900 text-base">
                        {resultData.weather.midpoint.temp_c ?? resultData.weather.midpoint.temp ?? 28}°C
                      </span>
                    </div>
                  </div>

                  {/* Titik Akhir */}
                  <div className="bg-slate-50/70 border border-slate-200 rounded-lg p-3.5 border-l-4 border-l-rose-500">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] font-bold text-rose-700 uppercase tracking-wider">
                        3. Titik Tujuan
                      </span>
                      {resultData.weather.destination.reference_time && (
                        <span className="text-[11px] font-mono text-rose-700">
                          {resultData.weather.destination.reference_time}
                        </span>
                      )}
                    </div>
                    <div className="font-semibold text-slate-900 text-xs truncate">
                      {resultData.entities?.destination || resultData.weather.destination.name || "Titik Kedatangan"}
                    </div>
                    <div className="flex items-baseline justify-between mt-2.5 pt-2 border-t border-slate-200/80">
                      <span className="text-xs text-slate-600 capitalize">
                        {resultData.weather.destination.description || "Cerah"}
                      </span>
                      <span className="font-mono font-bold text-slate-900 text-base">
                        {resultData.weather.destination.temp_c ?? resultData.weather.destination.temp ?? 29}°C
                      </span>
                    </div>
                  </div>
                </div>
              </section>
            ) : (
              /* Meaningful Empty State before first route search */
              <div className="bg-white border border-slate-200 rounded-xl px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-sky-600" />
                  <span>Masukkan rute di panel kiri untuk menampilkan telemetri cuaca 3-titik dan poligon jalur.</span>
                </div>
                <span className="font-mono text-[11px] text-slate-400">Siap Menerima Input</span>
              </div>
            )}

            {/* FR-02: Map Canvas (Leaflet.js) */}
            <div className="bg-white border border-slate-200 rounded-xl p-2 shadow-sm overflow-hidden relative">
              <MapComponent
                routeGeometry={resultData?.route?.coordinates}
                originCoords={
                  resultData?.route
                    ? {
                        lat: resultData.route.origin.lat,
                        lon: resultData.route.origin.lon,
                        name: resultData.entities?.origin || "Titik Awal",
                        weather: resultData.weather?.origin,
                      }
                    : undefined
                }
                midpointCoords={
                  resultData?.route?.midpoint
                    ? {
                        lat: resultData.route.midpoint.lat,
                        lon: resultData.route.midpoint.lon,
                        name: "Titik Tengah (Sampling Cuaca)",
                        weather: resultData.weather?.midpoint,
                      }
                    : undefined
                }
                destCoords={
                  resultData?.route
                    ? {
                        lat: resultData.route.destination.lat,
                        lon: resultData.route.destination.lon,
                        name: resultData.entities?.destination || "Titik Akhir",
                        weather: resultData.weather?.destination,
                      }
                    : undefined
                }
                pitstop={resultData?.pitstop}
              />
            </div>

            {/* Map Legend Footer */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 px-1">
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span>A: Awal</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span>M: Tengah</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                  <span>B: Tujuan</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-sky-600" />
                  <span>Singgah Jas Hujan</span>
                </span>
              </div>
              <span className="font-mono text-[11px] text-slate-400">OpenStreetMap • Leaflet</span>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto bg-white border-t border-slate-200 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <span>&copy; 2026 SmartRoute AI — Sistem Navigasi Komuter & Telemetri Cuaca Real-Time.</span>
          <span>Dirancang untuk keselamatan perjalanan harian perkotaan.</span>
        </div>
      </footer>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div role="status" className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
          Memuat ruang kerja SmartRoute AI...
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
