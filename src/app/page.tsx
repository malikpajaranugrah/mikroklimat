"use client";

import { useCallback, useEffect, useState } from "react";
import { HeaderBar } from "@/components/HeaderBar";
import { HardwarePreview3D } from "@/components/HardwarePreview3D";
import { MetricCards } from "@/components/MetricCards";
import { QosSessionsPanel } from "@/components/QosSessionsPanel";
import { SensorLogsTable } from "@/components/SensorLogsTable";
import { TelemetryCharts } from "@/components/TelemetryCharts";
import { buildDemoSessions, generateNextDemoLog, MAX_DEMO_PACKETS } from "@/lib/demoData";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import {
  TIME_RANGES,
  type QosSessionSummary,
  type SensorLog,
  type TimeRangeKey,
} from "@/lib/types";

export default function DashboardPage() {
  const [demoMode, setDemoMode] = useState(!isSupabaseConfigured);
  const [range, setRange] = useState<TimeRangeKey>("1h");
  const [intervalSec, setIntervalSec] = useState<number>(10);
  const [rows, setRows] = useState<SensorLog[]>([]);
  const [sessions, setSessions] = useState<QosSessionSummary[]>([]);
  const [realtimeConnected, setRealtimeConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const loadData = useCallback(
    async (selectedRange: TimeRangeKey) => {
      if (demoMode) {
        // Mulai dari 0 data saat demo diaktifkan atau di-refresh
        setRows([]);
        setSessions(buildDemoSessions([]));
        setErrorMsg(null);
        return;
      }

      const supabase = getSupabaseClient();
      if (!supabase) return;

      setLoading(true);
      setErrorMsg(null);
      const rangeMeta =
        TIME_RANGES.find((r) => r.key === selectedRange) ?? TIME_RANGES[0];
      const sinceIso = new Date(Date.now() - rangeMeta.ms).toISOString();

      try {
        const [{ data: logsData, error: logsErr }, { data: sessData, error: sessErr }] =
          await Promise.all([
            supabase
              .from("sensor_logs")
              .select("*")
              .gte("created_at", sinceIso)
              .order("created_at", { ascending: true })
              .limit(1000),
            supabase.from("qos_summary").select("*"),
          ]);

        if (logsErr) throw logsErr;
        setRows((logsData ?? []) as SensorLog[]);

        if (!sessErr && sessData) {
          setSessions(sessData as QosSessionSummary[]);
        }
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : "Gagal memuat data dari Supabase"
        );
      } finally {
        setLoading(false);
      }
    },
    [demoMode, intervalSec]
  );

  useEffect(() => {
    loadData(range);
  }, [loadData, range]);

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Simulasi live di Mode Demo: mulai dari 0, kirim paket #1 setelah 1 dtk lalu tiap intervalSec sampai 100 paket
  useEffect(() => {
    if (!demoMode) return;
    const firstTimer = setTimeout(() => {
      setRows((prev) => {
        if (prev.length > 0) return prev;
        return [generateNextDemoLog(null)];
      });
    }, 1000);
    const simTimer = setInterval(() => {
      setRows((prev) => {
        if (prev.length >= MAX_DEMO_PACKETS) return prev;
        const next = generateNextDemoLog(prev.length > 0 ? prev[prev.length - 1] : null);
        return [...prev, next];
      });
    }, intervalSec * 1000);
    return () => {
      clearTimeout(firstTimer);
      clearInterval(simTimer);
    };
  }, [demoMode, intervalSec]);

  useEffect(() => {
    if (demoMode) {
      setSessions(buildDemoSessions(rows));
    }
  }, [demoMode, rows]);

  useEffect(() => {
    if (demoMode) {
      setRealtimeConnected(false);
      return;
    }
    const supabase = getSupabaseClient();
    if (!supabase) return;

    const channel = supabase
      .channel("sensor-logs-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "sensor_logs" },
        (payload) => {
          const nextRow = payload.new as SensorLog;
          setRows((prev) => [...prev.slice(-999), nextRow]);
        }
      )
      .subscribe((status) => {
        setRealtimeConnected(status === "SUBSCRIBED");
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [demoMode]);

  const latest = rows.length > 0 ? rows[rows.length - 1] : null;

  return (
    <main className="mx-auto max-w-6xl space-y-4 px-3 py-4 sm:px-6 sm:py-6">
      {!isSupabaseConfigured && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <strong>Supabase belum dikonfigurasi:</strong> saat ini menampilkan{" "}
          <strong>data demo</strong>. Salin <code>.env.example</code> menjadi{" "}
          <code>.env.local</code> dan isi <code>NEXT_PUBLIC_SUPABASE_URL</code> serta{" "}
          <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> (atau atur di Environment Variables Vercel).
        </div>
      )}

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
          <strong>Error Supabase:</strong> {errorMsg}
        </div>
      )}

      <HeaderBar
        isConfigured={isSupabaseConfigured}
        demoMode={demoMode}
        onToggleDemo={() => setDemoMode((v) => !v)}
        realtimeConnected={realtimeConnected}
        lastUpdatedAt={latest?.created_at ?? null}
        nowMs={nowMs}
        expectedIntervalSec={intervalSec}
        onChangeIntervalSec={setIntervalSec}
        onRefresh={() => loadData(range)}
        loading={loading}
      />

      <MetricCards latest={latest} />

      <TelemetryCharts
        rows={rows}
        range={range}
        onChangeRange={setRange}
      />

      <HardwarePreview3D />

      <QosSessionsPanel sessions={sessions} />

      <SensorLogsTable rows={rows} />
    </main>
  );
}
