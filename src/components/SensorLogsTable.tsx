"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import type { SensorLog } from "@/lib/types";

interface SensorLogsTableProps {
  rows: SensorLog[];
}

export function SensorLogsTable({ rows }: SensorLogsTableProps) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  // Tampilkan data terbaru di paling atas agar setiap update langsung terlihat
  const reversed = [...rows].reverse();
  const filtered = q
    ? reversed.filter((r) => {
        const timeStr = new Date(r.created_at).toLocaleTimeString("id-ID").toLowerCase();
        return (
          `#${r.seq}`.includes(q) ||
          String(r.seq).includes(q) ||
          timeStr.includes(q) ||
          String(r.temp ?? "error").toLowerCase().includes(q) ||
          String(r.rssi).includes(q)
        );
      })
    : reversed;

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Log Data Sensor &amp; Sinyal LoRa (Real-Time)
          </h2>
          <p className="text-xs text-slate-500">
            Menampilkan {filtered.length} dari {rows.length} paket masuk (terbaru di atas).
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            id="search-sensor-logs"
            name="searchSensorLogs"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari Seq, jam, suhu, RSSI..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-700 outline-none focus:border-emerald-500 focus:bg-white"
          />
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-xs text-slate-500">
          Belum ada paket yang masuk. Baris baru akan otomatis bertambah ke bawah setiap ada data masuk.
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-xs text-slate-500">
          Tidak ada log yang cocok dengan pencarian &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="max-h-80 overflow-auto rounded-xl border border-slate-100">
          <table className="w-full min-w-[700px] border-collapse text-left text-xs">
            <thead className="sticky top-0 bg-slate-50 text-slate-500">
              <tr className="border-b border-slate-200">
                <th className="px-3 py-2 font-medium">Seq</th>
                <th className="px-3 py-2 font-medium">Waktu</th>
                <th className="px-3 py-2 font-medium">Suhu (°C)</th>
                <th className="px-3 py-2 font-medium">RH (%)</th>
                <th className="px-3 py-2 font-medium">Tanah (%)</th>
                <th className="px-3 py-2 font-medium">Cahaya (lux)</th>
                <th className="px-3 py-2 font-medium">RSSI (dBm)</th>
                <th className="px-3 py-2 font-medium">SNR (dB)</th>
                <th className="px-3 py-2 font-medium">Loss (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((r) => (
                <tr key={`${r.id}-${r.seq}`} className="hover:bg-slate-50/80">
                  <td className="px-3 py-2 font-semibold text-slate-900">#{r.seq}</td>
                  <td className="px-3 py-2 text-slate-600">
                    {new Date(r.created_at).toLocaleTimeString("id-ID")}
                  </td>
                  <td className="px-3 py-2">{r.temp ?? "error"}</td>
                  <td className="px-3 py-2">{r.hum ?? "error"}</td>
                  <td className="px-3 py-2">{r.soil ?? "error"}</td>
                  <td className="px-3 py-2">
                    {r.lux !== null ? r.lux.toLocaleString("id-ID") : "error"}
                  </td>
                  <td className="px-3 py-2">{r.rssi}</td>
                  <td className="px-3 py-2">{r.snr}</td>
                  <td className="px-3 py-2">{r.loss_pct.toFixed(2)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
