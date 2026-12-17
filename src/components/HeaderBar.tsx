"use client";

import { useState } from "react";
import { Box, Info, Radio, RefreshCw, Wifi, WifiOff } from "lucide-react";
import { HardwarePreview3D } from "@/components/HardwarePreview3D";
import { ThresholdInfoModal } from "@/components/ThresholdInfoModal";

interface HeaderBarProps {
  isConfigured: boolean;
  demoMode: boolean;
  onToggleDemo: () => void;
  realtimeConnected: boolean;
  lastUpdatedAt: string | null;
  nowMs: number;
  expectedIntervalSec: number;
  onChangeIntervalSec: (sec: number) => void;
  onRefresh: () => void;
  loading: boolean;
}

export function HeaderBar({
  isConfigured,
  demoMode,
  onToggleDemo,
  realtimeConnected,
  lastUpdatedAt,
  nowMs,
  expectedIntervalSec,
  onChangeIntervalSec,
  onRefresh,
  loading,
}: HeaderBarProps) {
  const [infoOpen, setInfoOpen] = useState(false);
  const [preview3DOpen, setPreview3DOpen] = useState(false);
  const ageSec = lastUpdatedAt
    ? Math.max(0, Math.round((nowMs - new Date(lastUpdatedAt).getTime()) / 1000))
    : null;
  const offlineThreshold = expectedIntervalSec * 3;
  const isOffline = ageSec !== null && ageSec > offlineThreshold;

  const formatAge = (sec: number) => {
    if (sec < 60) return `${sec} detik lalu`;
    const mins = Math.floor(sec / 60);
    if (mins < 60) return `${mins} menit lalu`;
    const hrs = Math.floor(mins / 60);
    return `${hrs} jam ${mins % 60} mnt lalu`;
  };

  return (
    <header className="rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white">
            <Radio className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <h1 className="text-lg font-bold leading-snug tracking-tight text-slate-900 sm:text-xl">
              Monitoring Greenhouse Cabai Keriting
            </h1>
            <p className="text-xs leading-snug text-slate-500">
              Greenhouse PPBC · LoRa Ra-02 (433 MHz) → Supabase
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {demoMode ? (
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">
              <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" />
              Simulasi Demo Live
            </span>
          ) : (
            <>
              <span
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium ${
                  ageSec === null
                    ? "border-slate-200 bg-slate-50 text-slate-600"
                    : isOffline
                      ? "border-rose-200 bg-rose-50 text-rose-700"
                      : "border-emerald-200 bg-emerald-50 text-emerald-700"
                }`}
                title="Status ini berdasarkan waktu data sensor terakhir diterima, bukan koneksi langsung ke perangkat."
              >
                {isOffline || ageSec === null ? (
                  <WifiOff className="h-3.5 w-3.5" />
                ) : (
                  <Wifi className="h-3.5 w-3.5" />
                )}
                {ageSec === null
                  ? "Belum ada data alat"
                  : isOffline
                    ? "Data alat terlambat"
                    : "Data alat diterima"}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium ${
                  realtimeConnected
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-slate-200 bg-slate-50 text-slate-600"
                }`}
                title="Status koneksi dashboard ke Supabase Realtime."
              >
                {realtimeConnected ? (
                  <Wifi className="h-3.5 w-3.5" />
                ) : (
                  <WifiOff className="h-3.5 w-3.5" />
                )}
                {realtimeConnected
                  ? "Supabase Realtime aktif"
                  : "Menghubungkan ke Supabase..."}
              </span>
            </>
          )}

          <select
            id="interval-select"
            name="intervalSec"
            aria-label="Interval kirim node"
            value={expectedIntervalSec}
            onChange={(e) => onChangeIntervalSec(Number(e.target.value))}
            className="whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-emerald-500"
          >
            <option value={2}>Simulasi Cepat: 2 dtk</option>
            <option value={10}>Interval Uji: 10 dtk</option>
            <option value={30}>Interval: 30 dtk</option>
            <option value={60}>Interval Produksi: 60 dtk</option>
          </select>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading || demoMode}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Muat Ulang
          </button>

          <button
            type="button"
            onClick={() => setInfoOpen(true)}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <Info className="h-3.5 w-3.5 text-emerald-600" />
            Ambang Batas
          </button>

          <button
            type="button"
            onClick={() => setPreview3DOpen(true)}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <Box className="h-3.5 w-3.5 text-emerald-600" />
            Preview Alat
          </button>

          {isConfigured && (
            <button
              type="button"
              onClick={onToggleDemo}
              className="whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            >
              {demoMode ? "Data Asli" : "Preview Demo"}
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
        <span>
          Update terakhir:{" "}
          <strong className={isOffline ? "text-rose-600" : "text-slate-700"}>
            {ageSec !== null ? formatAge(ageSec) : "Belum ada data"}
          </strong>
          {isOffline && ` (melebihi 3× interval = ${offlineThreshold} dtk)`}
        </span>
      </div>

      <ThresholdInfoModal open={infoOpen} onClose={() => setInfoOpen(false)} />

      {preview3DOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-xs sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreview3DOpen(false);
          }}
        >
          <div className="max-h-[92vh] w-full max-w-6xl overflow-y-auto rounded-2xl shadow-2xl">
            <HardwarePreview3D onClose={() => setPreview3DOpen(false)} />
          </div>
        </div>
      )}
    </header>
  );
}
