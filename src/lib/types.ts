export interface SensorLog {
  id: number;
  created_at: string;
  node_id: number;
  seq: number;
  temp: number | null;
  hum: number | null;
  soil: number | null;
  lux: number | null;
  rssi: number;
  snr: number;
  rx: number;
  lost: number;
  loss_pct: number;
}

export interface QosSessionSummary {
  session_id: number;
  label: string;
  distance_m: number | null;
  started_at: string;
  ended_at: string | null;
  notes: string | null;
  packets_received: number;
  packets_lost_seq: number;
  loss_pct_seq: number | null;
  avg_rssi: number | null;
  avg_snr: number | null;
  lost_at_end: number | null;
  loss_pct_at_end: number | null;
}

export type TimeRangeKey = "1h" | "6h" | "24h" | "7d";

export const TIME_RANGES: { key: TimeRangeKey; label: string; ms: number }[] = [
  { key: "1h", label: "1 Jam", ms: 60 * 60 * 1000 },
  { key: "6h", label: "6 Jam", ms: 6 * 60 * 60 * 1000 },
  { key: "24h", label: "24 Jam", ms: 24 * 60 * 60 * 1000 },
  { key: "7d", label: "7 Hari", ms: 7 * 24 * 60 * 60 * 1000 },
];

export type ClimateKey = "temp" | "hum" | "soil" | "lux";

export const IDEAL_RANGES: Record<
  ClimateKey,
  { min: number; max: number; label: string; unit: string; rangeText: string }
> = {
  temp: { min: 24, max: 30, label: "Suhu Udara", unit: "°C", rangeText: "24–30 °C" },
  hum: { min: 60, max: 80, label: "Kelembapan Udara", unit: "%", rangeText: "60–80 %" },
  soil: { min: 50, max: 80, label: "Kelembapan Tanah", unit: "%", rangeText: "50–80 %" },
  lux: { min: 15000, max: 30000, label: "Intensitas Cahaya", unit: "lux", rangeText: "15.000–30.000 lux" },
};

export type QualityTier = "Sangat Baik" | "Baik" | "Cukup" | "Buruk";

export function isWithinIdeal(key: ClimateKey, val: number | null): boolean {
  if (val === null || Number.isNaN(val)) return false;
  const r = IDEAL_RANGES[key];
  return val >= r.min && val <= r.max;
}

export function classifyRssi(rssi: number | null): QualityTier | null {
  if (rssi === null) return null;
  if (rssi >= -90) return "Sangat Baik";
  if (rssi >= -110) return "Baik";
  if (rssi >= -120) return "Cukup";
  return "Buruk";
}

export function classifySnr(snr: number | null): QualityTier | null {
  if (snr === null) return null;
  if (snr >= 10) return "Sangat Baik";
  if (snr > 0) return "Baik";
  if (snr >= -10) return "Cukup";
  return "Buruk";
}

export function classifyLoss(lossPct: number | null): QualityTier | null {
  if (lossPct === null) return null;
  if (lossPct <= 5) return "Sangat Baik";
  if (lossPct <= 10) return "Baik";
  if (lossPct <= 20) return "Cukup";
  return "Buruk";
}

export function qualityBadgeClass(tier: QualityTier | null): string {
  switch (tier) {
    case "Sangat Baik":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "Baik":
      return "bg-sky-100 text-sky-800 border-sky-200";
    case "Cukup":
      return "bg-amber-100 text-amber-800 border-amber-200";
    case "Buruk":
      return "bg-rose-100 text-rose-800 border-rose-200";
    default:
      return "bg-slate-100 text-slate-600 border-slate-200";
  }
}

export function exportLogsToCsv(rows: SensorLog[], rangeKey: TimeRangeKey): void {
  // Gunakan titik koma (;) agar Microsoft Excel regional Indonesia otomatis memisah tiap kolom
  const sep = ";";
  const headers = [
    "id",
    "created_at",
    "node_id",
    "seq",
    "temp_c",
    "hum_pct",
    "soil_pct",
    "lux",
    "rssi_dbm",
    "snr_db",
    "rx",
    "lost",
    "loss_pct",
  ];
  const lines = [headers.join(sep)];
  for (const r of rows) {
    lines.push(
      [
        r.id,
        r.created_at,
        r.node_id,
        r.seq,
        r.temp ?? "",
        r.hum ?? "",
        r.soil ?? "",
        r.lux ?? "",
        r.rssi,
        r.snr,
        r.rx,
        r.lost,
        r.loss_pct,
      ].join(sep)
    );
  }
  // UTF-8 BOM agar Excel membaca karakter dan pemisah kolom dengan benar
  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
  a.href = url;
  a.download = `greenhouse-ppbc-${rangeKey}-${stamp}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
