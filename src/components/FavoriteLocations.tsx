"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Bookmark, Plus, Trash2, X, MapPin, Pencil, Check } from "lucide-react";

export interface FavoriteLocation {
  id: number;
  label: string;
  address: string;
  icon: string;
}

interface FavoriteLocationsProps {
  /** Dipanggil saat chip diklik → isi query input */
  onSelect: (address: string) => void;
}

const ICON_OPTIONS = ["🏠", "💼", "🏫", "🏥", "🏪", "⛽", "🏋️", "🕌", "🏖️", "📍"];

export default function FavoriteLocations({ onSelect }: FavoriteLocationsProps) {
  const [favorites, setFavorites] = useState<FavoriteLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Form state
  const [label, setLabel] = useState("");
  const [address, setAddress] = useState("");
  const [icon, setIcon] = useState("📍");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchFavorites = useCallback(async () => {
    try {
      const res = await fetch("/api/favorites");
      if (!res.ok) return;
      const data = await res.json();
      setFavorites(data.favorites || []);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  const resetForm = () => {
    setLabel("");
    setAddress("");
    setIcon("📍");
    setError(null);
    setEditingId(null);
    setShowForm(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !address.trim()) return;
    setSaving(true);
    setError(null);

    try {
      if (editingId) {
        const res = await fetch(`/api/favorites/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ label, address, icon }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setFavorites((prev) =>
          prev.map((f) => (f.id === editingId ? { ...f, label, address, icon } : f))
        );
      } else {
        const res = await fetch("/api/favorites", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ label, address, icon }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setFavorites((prev) => [...prev, data.favorite]);
      }
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Hapus lokasi favorit ini?")) return;
    try {
      await fetch(`/api/favorites/${id}`, { method: "DELETE" });
      setFavorites((prev) => prev.filter((f) => f.id !== id));
    } catch {
      // silent
    }
  };

  const handleEdit = (fav: FavoriteLocation) => {
    setLabel(fav.label);
    setAddress(fav.address);
    setIcon(fav.icon);
    setEditingId(fav.id);
    setShowForm(true);
    setError(null);
  };

  if (loading) {
    return (
      <div
        className="bg-white border border-slate-200 rounded-xl p-4"
        role="status"
        aria-busy="true"
        aria-label="Memuat lokasi favorit"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="h-4 w-28 bg-slate-100 animate-pulse rounded" />
          <div className="h-6 w-16 bg-slate-100 animate-pulse rounded-md" />
        </div>
        <div className="flex gap-2">
          <div className="h-7 w-20 bg-slate-100 animate-pulse rounded-lg" />
          <div className="h-7 w-24 bg-slate-100 animate-pulse rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <section aria-labelledby="fav-heading" className="bg-white border border-slate-200 rounded-xl p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h2 id="fav-heading" className="font-semibold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
          <Bookmark className="w-3.5 h-3.5 text-sky-600" />
          <span>Lokasi Tersimpan</span>
        </h2>
        {!showForm && (
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200/80 px-2.5 py-1 rounded-lg transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah</span>
          </button>
        )}
      </div>

      {/* Empty state */}
      {favorites.length === 0 && !showForm && (
        <p className="text-xs text-slate-500 py-1.5">
          Simpan alamat rumah, kantor, atau kampus untuk akses sekali klik.
        </p>
      )}

      {/* Chip list */}
      {favorites.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {favorites.map((fav) => (
            <div
              key={fav.id}
              className="group inline-flex items-center rounded-lg border border-slate-200 bg-slate-50/80 hover:border-slate-300 hover:bg-white transition"
            >
              <button
                type="button"
                onClick={() => onSelect(fav.address)}
                title={`Gunakan lokasi: ${fav.address}`}
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-800 hover:text-sky-700 max-w-[160px]"
              >
                <span aria-hidden="true">{fav.icon}</span>
                <span className="truncate">{fav.label}</span>
              </button>
              <div className="flex items-center pr-1 border-l border-slate-200/80 pl-0.5">
                <button
                  type="button"
                  onClick={() => handleEdit(fav)}
                  aria-label={`Edit ${fav.label}`}
                  className="p-1 rounded text-slate-400 hover:text-sky-600 hover:bg-sky-50 transition"
                >
                  <Pencil className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(fav.id)}
                  aria-label={`Hapus ${fav.label}`}
                  className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Form tambah/edit */}
      {showForm && (
        <form onSubmit={handleSave} className="space-y-3 mt-3 pt-3 border-t border-slate-100 animate-fadeIn">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800">
              {editingId ? "Edit Lokasi Tersimpan" : "Tambah Lokasi Baru"}
            </span>
            <button
              type="button"
              onClick={resetForm}
              aria-label="Tutup formulir lokasi favorit"
              className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Pilih ikon */}
          <div>
            <span className="text-xs font-medium text-slate-600 mb-1.5 block">Ikon Penanda</span>
            <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Pilih ikon lokasi">
              {ICON_OPTIONS.map((em) => (
                <button
                  type="button"
                  key={em}
                  role="radio"
                  aria-checked={icon === em}
                  onClick={() => setIcon(em)}
                  className={`w-8 h-8 rounded-lg text-sm flex items-center justify-center border transition ${
                    icon === em
                      ? "border-sky-600 bg-sky-50 ring-2 ring-sky-500/20"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          {/* Label */}
          <div>
            <label htmlFor="fav-label-input" className="text-xs font-medium text-slate-700 mb-1 block">
              Label Lokasi <span className="text-rose-500">*</span>
            </label>
            <input
              id="fav-label-input"
              type="text"
              required
              maxLength={30}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Contoh: Rumah, Kantor, Kampus"
              className="w-full text-sm bg-white border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
            />
          </div>

          {/* Alamat */}
          <div>
            <label htmlFor="fav-address-input" className="text-xs font-medium text-slate-700 mb-1 block">
              Alamat / Nama Tempat <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
              <input
                id="fav-address-input"
                type="text"
                required
                maxLength={150}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Contoh: Margonda Raya, Depok"
                className="w-full text-sm bg-white border border-slate-200 rounded-lg pl-8 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs rounded-lg transition disabled:opacity-60"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{saving ? "Menyimpan..." : editingId ? "Perbarui" : "Simpan Lokasi"}</span>
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="py-2 px-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium text-xs rounded-lg transition"
            >
              Batal
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
