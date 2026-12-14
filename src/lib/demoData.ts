import type { QosSessionSummary, SensorLog } from "./types";

export const MAX_DEMO_PACKETS = 100;

export function generateNextDemoLog(prev: SensorLog | null): SensorLog {
  if (!prev) {
    return {
      id: 1,
      created_at: new Date().toISOString(),
      node_id: 1,
      seq: 1,
      temp: 27.4,
      hum: 68.5,
      soil: 63,
      lux: 21500,
      rssi: -82,
      snr: 8.2,
      rx: 1,
      lost: 0,
      loss_pct: 0,
    };
  }

  const step = prev.id + 1;
  const wave = Math.sin(step / 6);
  const jitter = (Math.random() - 0.5) * 0.6;

  // Sesekali simulasikan 1 paket hilang (~4% peluang)
  const dropped = Math.random() < 0.04 ? 1 : 0;
  const nextSeq = prev.seq + 1 + dropped;
  const nextRx = prev.rx + 1;
  const nextLost = prev.lost + dropped;
  const total = nextRx + nextLost;

  const baseTemp = prev.temp ?? 27.5;
  const baseHum = prev.hum ?? 68.0;
  const baseSoil = prev.soil ?? 63;
  const baseLux = prev.lux ?? 21500;

  return {
    id: step,
    created_at: new Date().toISOString(),
    node_id: 1,
    seq: nextSeq,
    temp: Number(Math.min(35, Math.max(21, baseTemp + wave * 0.35 + jitter)).toFixed(1)),
    hum: Number(Math.min(92, Math.max(48, baseHum - wave * 0.9 - jitter * 1.5)).toFixed(1)),
    soil: Math.round(Math.min(90, Math.max(40, baseSoil + (Math.random() - 0.5) * 2))),
    lux: Math.round(Math.min(35000, Math.max(9000, baseLux + wave * 700 + (Math.random() - 0.5) * 600))),
    rssi: Math.round(Math.min(-65, Math.max(-108, prev.rssi + (Math.random() - 0.5) * 4))),
    snr: Number(Math.min(12, Math.max(1, prev.snr + (Math.random() - 0.5) * 1.2)).toFixed(1)),
    rx: nextRx,
    lost: nextLost,
    loss_pct: Number(((nextLost / total) * 100).toFixed(2)),
  };
}

export function buildDemoSessions(rows: SensorLog[]): QosSessionSummary[] {
  const rxCount = rows.length;
  const firstSeq = rows[0]?.seq ?? 0;
  const lastSeq = rows[rows.length - 1]?.seq ?? 0;
  const lostSeq = rxCount === 0 ? 0 : Math.max(0, lastSeq - firstSeq + 1 - rxCount);
  const expectedTotal = rxCount === 0 ? 0 : lastSeq - firstSeq + 1;
  const lossPctSeq =
    expectedTotal > 0 ? Number(((lostSeq / expectedTotal) * 100).toFixed(2)) : null;

  const avgRssi =
    rxCount > 0
      ? Number((rows.reduce((sum, r) => sum + r.rssi, 0) / rxCount).toFixed(1))
      : null;
  const avgSnr =
    rxCount > 0
      ? Number((rows.reduce((sum, r) => sum + r.snr, 0) / rxCount).toFixed(1))
      : null;

  return [
    {
      session_id: 1,
      label: `Simulasi Live (${rxCount}/${MAX_DEMO_PACKETS} paket)`,
      distance_m: 25,
      started_at: rows[0]?.created_at ?? new Date().toISOString(),
      ended_at: null,
      notes: "Bertambah otomatis setiap interval simulasi",
      packets_received: rxCount,
      packets_lost_seq: lostSeq,
      loss_pct_seq: lossPctSeq,
      avg_rssi: avgRssi,
      avg_snr: avgSnr,
      lost_at_end: lostSeq,
      loss_pct_at_end: lossPctSeq,
    },
  ];
}
