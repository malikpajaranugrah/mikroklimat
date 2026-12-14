"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import {
  classifyLoss,
  classifyRssi,
  classifySnr,
  qualityBadgeClass,
  type QosSessionSummary,
} from "@/lib/types";

interface QosSessionsPanelProps {
  sessions: QosSessionSummary[];
}

export function QosSessionsPanel({ sessions }: QosSessionsPanelProps) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const filtered = q
    ? sessions.filter(
        (s) =>
          s.label.toLowerCase().includes(q) ||
          (s.notes ?? "").toLowerCase().includes(q) ||
          (s.distance_m !== null && `${s.distance_m}m`.includes(q)) ||
          (s.distance_m !== null && `${s.distance_m} m`.includes(q))
      )
    : sessions;

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Rekap Sesi Pengujian QoS LoRa
          </h2>
          <p className="text-xs text-slate-500">
            Ringkasan per skenario jarak dari view{" "}
            <code className="rounded bg-slate-100 px-1">qos_summary</code> (Tabel 3.6).
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            id="search-qos-sessions"
            name="searchQosSessions"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari sesi, jarak, catatan..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-700 outline-none focus:border-emerald-500 focus:bg-white"
          />
        </div>
      </div>

      {sessions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-xs text-slate-500">
          Belum ada sesi uji di tabel <code className="rounded bg-white px-1">test_sessions</code>.
          Tambahkan baris sesi pengujian di SQL Editor / Table Editor Supabase saat melakukan uji jarak.
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-xs text-slate-500">
          Tidak ada sesi yang cocok dengan kata kunci &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-3 font-medium">Sesi / Lokasi</th>
                <th className="py-2 pr-3 font-medium">Jarak</th>
                <th className="py-2 pr-3 font-medium">Paket Diterima</th>
                <th className="py-2 pr-3 font-medium">Rata-rata RSSI</th>
                <th className="py-2 pr-3 font-medium">Rata-rata SNR</th>
                <th className="py-2 pr-3 font-medium">Packet Loss (SEQ)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((s) => {
                const rTier = classifyRssi(s.avg_rssi);
                const sTier = classifySnr(s.avg_snr);
                const lTier = classifyLoss(s.loss_pct_seq);
                return (
                  <tr key={s.session_id} className="text-slate-700">
                    <td className="py-2.5 pr-3">
                      <div className="font-medium text-slate-900">{s.label}</div>
                      {s.notes && <div className="text-[11px] text-slate-400">{s.notes}</div>}
                    </td>
                    <td className="py-2.5 pr-3">
                      {s.distance_m !== null ? `${s.distance_m} m` : "-"}
                    </td>
                    <td className="py-2.5 pr-3">
                      {s.packets_received} (hilang: {s.packets_lost_seq})
                    </td>
                    <td className="py-2.5 pr-3">
                      {s.avg_rssi !== null ? (
                        <div className="flex items-center gap-1.5">
                          <span>{s.avg_rssi} dBm</span>
                          {rTier && (
                            <span
                              className={`rounded-full border px-1.5 py-0.5 text-[10px] font-medium ${qualityBadgeClass(
                                rTier
                              )}`}
                            >
                              {rTier}
                            </span>
                          )}
                        </div>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="py-2.5 pr-3">
                      {s.avg_snr !== null ? (
                        <div className="flex items-center gap-1.5">
                          <span>{s.avg_snr} dB</span>
                          {sTier && (
                            <span
                              className={`rounded-full border px-1.5 py-0.5 text-[10px] font-medium ${qualityBadgeClass(
                                sTier
                              )}`}
                            >
                              {sTier}
                            </span>
                          )}
                        </div>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="py-2.5 pr-3">
                      {s.loss_pct_seq !== null ? (
                        <div className="flex items-center gap-1.5">
                          <span>{s.loss_pct_seq}%</span>
                          {lTier && (
                            <span
                              className={`rounded-full border px-1.5 py-0.5 text-[10px] font-medium ${qualityBadgeClass(
                                lTier
                              )}`}
                            >
                              {lTier}
                            </span>
                          )}
                        </div>
                      ) : (
                        "-"
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
