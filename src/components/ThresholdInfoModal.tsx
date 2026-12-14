"use client";

import { X } from "lucide-react";

interface ThresholdInfoModalProps {
  open: boolean;
  onClose: () => void;
}

export function ThresholdInfoModal({ open, onClose }: ThresholdInfoModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="threshold-modal-title"
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h2 id="threshold-modal-title" className="text-base font-bold text-slate-900">
              Referensi Ambang Batas Sistem
            </h2>
            <p className="text-xs text-slate-500">
              Dasar klasifikasi warna status tanaman cabai keriting dan kualitas jaringan LoRa.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-5 text-xs">
          <div>
            <h3 className="mb-2 font-semibold text-slate-800">
              1. Rentang Ideal Mikroklimat Cabai Keriting (Bab 2.2.4)
            </h3>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full border-collapse text-left">
                <thead className="bg-slate-50 text-slate-600">
                  <tr className="border-b border-slate-200">
                    <th className="px-3 py-2 font-medium">Parameter</th>
                    <th className="px-3 py-2 font-medium">Rentang Ideal</th>
                    <th className="px-3 py-2 font-medium">Keterangan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  <tr>
                    <td className="px-3 py-2 font-medium">Suhu Udara</td>
                    <td className="px-3 py-2 font-semibold text-emerald-700">24 – 30 °C</td>
                    <td className="px-3 py-2">&gt; 32 °C berisiko stres panas</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium">Kelembapan Udara (RH)</td>
                    <td className="px-3 py-2 font-semibold text-emerald-700">60 – 80 %</td>
                    <td className="px-3 py-2">Terlalu tinggi memicu jamur</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium">Kelembapan Tanah</td>
                    <td className="px-3 py-2 font-semibold text-emerald-700">50 – 80 %</td>
                    <td className="px-3 py-2">Menjaga ketersediaan air akar</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium">Intensitas Cahaya</td>
                    <td className="px-3 py-2 font-semibold text-emerald-700">15.000 – 30.000 lux</td>
                    <td className="px-3 py-2">Optimal untuk fotosintesis cabai</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3 className="mb-2 font-semibold text-slate-800">
              2. Kriteria Kualitas Jaringan LoRa / QoS (Tabel 3.6)
            </h3>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full border-collapse text-left">
                <thead className="bg-slate-50 text-slate-600">
                  <tr className="border-b border-slate-200">
                    <th className="px-3 py-2 font-medium">Parameter</th>
                    <th className="px-3 py-2 font-medium text-emerald-700">Sangat Baik</th>
                    <th className="px-3 py-2 font-medium text-sky-700">Baik</th>
                    <th className="px-3 py-2 font-medium text-amber-700">Cukup</th>
                    <th className="px-3 py-2 font-medium text-rose-700">Buruk</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  <tr>
                    <td className="px-3 py-2 font-medium">RSSI (dBm)</td>
                    <td className="px-3 py-2">&ge; -90</td>
                    <td className="px-3 py-2">-110 s/d -90</td>
                    <td className="px-3 py-2">-120 s/d -110</td>
                    <td className="px-3 py-2">&lt; -120</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium">SNR (dB)</td>
                    <td className="px-3 py-2">&ge; 10</td>
                    <td className="px-3 py-2">0 &lt; SNR &lt; 10</td>
                    <td className="px-3 py-2">-10 s/d 0</td>
                    <td className="px-3 py-2">&lt; -10</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium">Packet Loss (%)</td>
                    <td className="px-3 py-2">&le; 5%</td>
                    <td className="px-3 py-2">5% &lt; loss &le; 10%</td>
                    <td className="px-3 py-2">10% &lt; loss &le; 20%</td>
                    <td className="px-3 py-2">&gt; 20%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="mt-4 flex justify-end border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-medium text-white transition hover:bg-emerald-700"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
