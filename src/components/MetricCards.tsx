"use client";

import { Activity, Droplets, RadioTower, Sprout, Sun, Thermometer } from "lucide-react";
import {
  classifyLoss,
  classifyRssi,
  classifySnr,
  IDEAL_RANGES,
  isWithinIdeal,
  qualityBadgeClass,
  type ClimateKey,
  type SensorLog,
} from "@/lib/types";

interface MetricCardsProps {
  latest: SensorLog | null;
}

const CLIMATE_ICONS: Record<ClimateKey, React.ComponentType<{ className?: string }>> = {
  temp: Thermometer,
  hum: Droplets,
  soil: Sprout,
  lux: Sun,
};

export function MetricCards({ latest }: MetricCardsProps) {
  const climateKeys: ClimateKey[] = ["temp", "hum", "soil", "lux"];

  const rssiTier = latest ? classifyRssi(latest.rssi) : null;
  const snrTier = latest ? classifySnr(latest.snr) : null;
  const lossTier = latest ? classifyLoss(latest.loss_pct) : null;

  return (
    <section className="space-y-3">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {climateKeys.map((key) => {
          const meta = IDEAL_RANGES[key];
          const Icon = CLIMATE_ICONS[key];
          const val = latest ? latest[key] : null;
          const isNull = latest !== null && val === null;
          const ideal = isWithinIdeal(key, val);

          let statusLabel = "Menunggu data";
          let statusClass = "border-slate-200 bg-slate-50 text-slate-600";
          if (latest) {
            if (isNull) {
              statusLabel = "Sensor error";
              statusClass = "border-rose-200 bg-rose-50 text-rose-700";
            } else if (ideal) {
              statusLabel = "Ideal";
              statusClass = "border-emerald-200 bg-emerald-50 text-emerald-700";
            } else {
              statusLabel = val !== null && val < meta.min ? "Di bawah ideal" : "Di atas ideal";
              statusClass = "border-amber-200 bg-amber-50 text-amber-800";
            }
          }

          return (
            <div
              key={key}
              className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500">{meta.label}</span>
                <Icon className="h-4 w-4 text-emerald-600" />
              </div>

              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-2xl font-bold tracking-tight text-slate-900">
                  {val === null ? "--" : key === "lux" ? val.toLocaleString("id-ID") : val}
                </span>
                <span className="text-xs font-medium text-slate-500">{meta.unit}</span>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5">
                <span
                  className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-medium ${statusClass}`}
                >
                  {statusLabel}
                </span>
                <span className="text-[11px] text-slate-400">Ideal: {meta.rangeText}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Network QoS Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Kualitas Sinyal LoRa (RSSI &amp; SNR)
            </span>
            <RadioTower className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="mt-2 flex flex-wrap items-baseline gap-4">
            <div>
              <span className="text-xl font-bold text-slate-900">
                {latest ? `${latest.rssi} dBm` : "--"}
              </span>
              {rssiTier && (
                <span
                  className={`ml-2 inline-block rounded-full border px-2 py-0.5 text-[11px] font-medium ${qualityBadgeClass(
                    rssiTier
                  )}`}
                >
                  RSSI: {rssiTier}
                </span>
              )}
            </div>
            <div>
              <span className="text-xl font-bold text-slate-900">
                {latest ? `${latest.snr} dB` : "--"}
              </span>
              {snrTier && (
                <span
                  className={`ml-2 inline-block rounded-full border px-2 py-0.5 text-[11px] font-medium ${qualityBadgeClass(
                    snrTier
                  )}`}
                >
                  SNR: {snrTier}
                </span>
              )}
            </div>
          </div>
          <p className="mt-2 text-[11px] text-slate-400">
            Node #{latest?.node_id ?? 1} · Seq #{latest?.seq ?? "-"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Keandalan Paket (Packet Loss)
            </span>
            <Activity className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="mt-2 flex flex-wrap items-baseline gap-2">
            <span className="text-xl font-bold text-slate-900">
              {latest ? `${latest.loss_pct.toFixed(2)}%` : "--"}
            </span>
            {lossTier && (
              <span
                className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-medium ${qualityBadgeClass(
                  lossTier
                )}`}
              >
                {lossTier}
              </span>
            )}
          </div>
          <p className="mt-2 text-[11px] text-slate-500">
            Diterima: <strong>{latest?.rx ?? 0}</strong> paket · Hilang:{" "}
            <strong>{latest?.lost ?? 0}</strong> paket
          </p>
        </div>
      </div>
    </section>
  );
}
