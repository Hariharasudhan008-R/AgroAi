import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Droplets,
  Gauge,
  Lock,
  Plus,
  Power,
  Trash2,
  X,
} from 'lucide-react';
import {
  deleteIrrigationEvent,
  deleteUserSensor,
  logIrrigationEvent,
  saveUserSensor,
} from '../lib/agroAllFeaturesService';
import { useI18n } from '../lib/i18n';
import type { FarmRecord, IrrigationEventRecord, SensorRecord } from '../types';
import { LiquidSelect } from './LiquidSelect';

interface SmartIrrigationViewProps {
  signedIn: boolean;
  uid: string;
  farms: FarmRecord[];
  sensors: SensorRecord[];
  events: IrrigationEventRecord[];
  onOpenAuth: () => void;
  onReload: () => Promise<void>;
  onToast: (msg: string) => void;
}

export function SmartIrrigationView({
  signedIn,
  uid,
  farms,
  sensors,
  events,
  onOpenAuth,
  onReload,
  onToast,
}: SmartIrrigationViewProps) {
  const { t } = useI18n();
  const [modalOpen, setModalOpen] = useState(false);
  const [draftFarm, setDraftFarm] = useState(farms[0]?.name || 'Main Field');
  const [draftLabel, setDraftLabel] = useState('Zone A — Drip Line');
  const [draftDevice, setDraftDevice] = useState('ESP32 + Capacitive Sensor');
  const [draftMoisture, setDraftMoisture] = useState(42);
  const [draftThreshold, setDraftThreshold] = useState(35);
  const [draftMode, setDraftMode] = useState<'Auto' | 'Manual'>('Auto');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const [activePumpStarts, setActivePumpStarts] = useState<Record<string, number>>({});

  useEffect(() => {
    if (Object.keys(activePumpStarts).length === 0) return;
    const timer = setInterval(() => setTick((n) => n + 1), 1000);
    return () => clearInterval(timer);
  }, [activePumpStarts]);

  const totals = useMemo(() => {
    const totalLitres = events.reduce((s, e) => s + (Number(e.litres) || 0), 0);
    const avgMoisture =
      sensors.length > 0
        ? Math.round(sensors.reduce((s, z) => s + (Number(z.moisturePct) || 0), 0) / sensors.length)
        : 0;
    const pumpsOn = sensors.filter((s) => s.pumpOn).length;
    return { totalLitres, avgMoisture, pumpsOn, sessions: events.length };
  }, [sensors, events]);

  async function handleAddSensor(e: React.FormEvent) {
    e.preventDefault();
    if (!signedIn || !uid) return;
    await saveUserSensor(uid, {
      farmName: draftFarm.trim() || 'Main Field',
      label: draftLabel.trim() || 'Zone A',
      deviceType: draftDevice.trim() || 'ESP32 Soil Moisture',
      moisturePct: draftMoisture,
      thresholdPct: draftThreshold,
      mode: draftMode,
      pumpOn: false,
      status: 'Active',
    });
    setModalOpen(false);
    await onReload();
    onToast('Added irrigation sensor zone.');
  }

  async function handleTogglePump(sensor: SensorRecord) {
    setBusyId(sensor.id);
    try {
      const turningOn = !sensor.pumpOn;
      await saveUserSensor(uid, {
        ...sensor,
        pumpOn: turningOn,
        status: turningOn ? 'Active' : 'Idle',
      });

      if (turningOn) {
        setActivePumpStarts((prev) => ({ ...prev, [sensor.id]: Date.now() }));
        onToast(`Pump started for ${sensor.label}.`);
      } else {
        const startedMs = activePumpStarts[sensor.id] ?? Date.now() - 60000;
        const durationMin = Math.max(1, Math.round((Date.now() - startedMs) / 60000));
        const litres = durationMin * 18; // Estimate ~18 L/min micro-drip flow rate
        await logIrrigationEvent(uid, {
          farmName: sensor.farmName,
          sensorLabel: sensor.label,
          mode: sensor.mode,
          litres,
          durationMin,
          startedAt: new Date(startedMs).toISOString(),
          endedAt: new Date().toISOString(),
        });
        setActivePumpStarts((prev) => {
          const copy = { ...prev };
          delete copy[sensor.id];
          return copy;
        });
        onToast(`Logged ${litres} L watering session (${durationMin} min).`);
      }
      await onReload();
    } finally {
      setBusyId(null);
    }
  }

  async function handleUpdateSensor(sensor: SensorRecord, patch: Partial<SensorRecord>) {
    setBusyId(sensor.id);
    try {
      await saveUserSensor(uid, { ...sensor, ...patch });
      await onReload();
    } finally {
      setBusyId(null);
    }
  }

  async function handleQuickLogWatering(sensor: SensorRecord) {
    setBusyId(sensor.id);
    try {
      const now = new Date();
      const start = new Date(now.getTime() - 20 * 60000);
      await logIrrigationEvent(uid, {
        farmName: sensor.farmName,
        sensorLabel: sensor.label,
        mode: sensor.mode,
        litres: 360,
        durationMin: 20,
        startedAt: start.toISOString(),
        endedAt: now.toISOString(),
      });
      await saveUserSensor(uid, {
        ...sensor,
        moisturePct: Math.min(95, sensor.moisturePct + 14),
      });
      await onReload();
      onToast(`Logged 360 L session & updated moisture for ${sensor.label}.`);
    } finally {
      setBusyId(null);
    }
  }

  const maxLitres = Math.max(100, ...events.slice(0, 7).map((e) => e.litres));
  const inputCls =
    'glass-sub h-10 w-full rounded-xl px-3 text-sm text-[#10241B] focus:outline-none dark:text-white';

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#10241B] dark:text-white md:text-3xl">
            {t.irrigationTitle}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            {t.irrigationSubtitle}
          </p>
        </div>
        {signedIn && (
          <button
            type="button"
            onClick={() => {
              setDraftFarm(farms[0]?.name || 'Main Field');
              setModalOpen(true);
            }}
            className="glass-sheen inline-flex w-fit cursor-pointer items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-emerald-800 dark:bg-[#34D399] dark:text-[#060E0B]"
          >
            <Plus className="h-4 w-4" />
            Add Sensor Zone
          </button>
        )}
      </div>

      <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300/70 bg-amber-50/90 px-4 py-3 text-xs text-amber-950 dark:border-[#E8A838]/30 dark:bg-[#E8A838]/10 dark:text-[#F6D38A]">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-[#E8A838]" />
        <p>
          <strong>Manual &amp; Cloud-Logged Mode:</strong> Sensor moisture values and pump logs are
          saved privately to Firestore. Connect an ESP32 + MQTT soil moisture gateway later to
          stream live hardware readings automatically.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="glass-panel rounded-2xl p-5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Sensor Zones
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#10241B] dark:text-white">
            {sensors.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {totals.pumpsOn} pump{totals.pumpsOn === 1 ? '' : 's'} running
          </p>
        </div>
        <div className="glass-panel rounded-2xl p-5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Avg Soil Moisture
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-sky-700 dark:text-sky-300">
            {totals.avgMoisture}%
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Across configured zones</p>
        </div>
        <div className="glass-panel rounded-2xl p-5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Water Logged
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-emerald-700 dark:text-[#34D399]">
            {totals.totalLitres.toLocaleString('en-IN')} L
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Estimated flow total</p>
        </div>
        <div className="glass-panel rounded-2xl p-5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Watering Events
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-amber-700 dark:text-[#E8A838]">
            {totals.sessions}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Stored in cloud log</p>
        </div>
      </div>

      {!signedIn ? (
        <div className="glass-panel flex flex-col items-center rounded-3xl p-8 text-center">
          <div className="glass-sub flex h-12 w-12 items-center justify-center rounded-2xl">
            <Lock className="h-6 w-6 text-emerald-700 dark:text-[#34D399]" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-[#10241B] dark:text-white">
            Sign in to control irrigation zones &amp; water logs
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-600 dark:text-slate-300">
            Your sensor readings, auto-watering thresholds, and pump sessions stay isolated to your
            account.
          </p>
          <button
            type="button"
            onClick={onOpenAuth}
            className="glass-sheen mt-4 cursor-pointer rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white dark:bg-[#34D399] dark:text-[#060E0B]"
          >
            {t.signIn} / {t.signUp}
          </button>
        </div>
      ) : (
        <>
          {/* Sensor Cards */}
          {sensors.length === 0 ? (
            <div className="glass-panel rounded-2xl p-8 text-center">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                No irrigation zones configured yet. Add your first sensor zone (e.g., ESP32 + drip
                line) to track moisture and pump runs.
              </p>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="glass-sheen mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white dark:bg-[#34D399] dark:text-[#060E0B]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add First Zone
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {sensors.map((sensor) => {
                const needsWater = sensor.moisturePct < sensor.thresholdPct;
                const runningSec = activePumpStarts[sensor.id]
                  ? Math.max(0, Math.floor((Date.now() - activePumpStarts[sensor.id]) / 1000)) + tick * 0
                  : 0;
                return (
                  <div
                    key={sensor.id}
                    className="glass-panel space-y-4 rounded-2xl p-5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          {sensor.farmName} · {sensor.deviceType}
                        </p>
                        <h3 className="mt-0.5 font-display text-lg font-bold text-[#10241B] dark:text-white">
                          {sensor.label}
                        </h3>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`glass-sub rounded-lg px-2 py-1 text-[11px] font-semibold ${
                            sensor.pumpOn
                              ? 'text-sky-700 dark:text-sky-300'
                              : needsWater
                                ? 'text-amber-700 dark:text-[#E8A838]'
                                : 'text-emerald-700 dark:text-[#34D399]'
                          }`}
                        >
                          {sensor.pumpOn
                            ? `Pump ON (${runningSec}s)`
                            : needsWater
                              ? 'Needs Water'
                              : 'Optimal'}
                        </span>
                        <button
                          type="button"
                          aria-label="Delete sensor"
                          onClick={async () => {
                            await deleteUserSensor(uid, sensor.id);
                            await onReload();
                            onToast(`Removed ${sensor.label}.`);
                          }}
                          className="cursor-pointer rounded-lg p-1.5 text-rose-700 hover:bg-rose-500/15 dark:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
                          <Droplets className="h-3.5 w-3.5 text-sky-600" />
                          Moisture Reading (Manual Update)
                        </span>
                        <span className="font-mono font-bold text-[#10241B] dark:text-white">
                          {sensor.moisturePct}% (Target ≥ {sensor.thresholdPct}%)
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={sensor.moisturePct}
                        onChange={(e) =>
                          void handleUpdateSensor(sensor, { moisturePct: Number(e.target.value) })
                        }
                        className="h-2 w-full cursor-pointer accent-sky-600"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2 border-t border-[#10241B]/10 pt-3 dark:border-white/10">
                      <button
                        type="button"
                        disabled={busyId === sensor.id}
                        onClick={() => void handleTogglePump(sensor)}
                        className={`glass-sheen inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold ${
                          sensor.pumpOn
                            ? 'bg-rose-600 text-white hover:bg-rose-700'
                            : 'bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-[#34D399] dark:text-[#060E0B]'
                        }`}
                      >
                        <Power className="h-3.5 w-3.5" />
                        {sensor.pumpOn ? 'Stop Pump & Log' : 'Start Pump'}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === sensor.id}
                        onClick={() =>
                          void handleUpdateSensor(sensor, {
                            mode: sensor.mode === 'Auto' ? 'Manual' : 'Auto',
                          })
                        }
                        className="glass-sub inline-flex cursor-pointer items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold text-[#10241B] dark:text-white"
                      >
                        <Gauge className="h-3.5 w-3.5" />
                        {sensor.mode}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === sensor.id}
                        onClick={() => void handleQuickLogWatering(sensor)}
                        className="glass-sub inline-flex cursor-pointer items-center rounded-xl px-3 py-2 text-xs font-semibold text-sky-700 dark:text-sky-300"
                      >
                        +20m Run
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Water Usage Bar Chart + Log */}
          <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-12">
            <div className="glass-panel min-w-0 rounded-2xl p-4 sm:p-5 xl:col-span-5">
              <h2 className="font-display text-base font-bold text-[#10241B] dark:text-white">
                Recent Water Usage (Litres)
              </h2>
              {events.length === 0 ? (
                <p className="py-10 text-center text-xs text-slate-500">
                  Start &amp; stop a pump (or click +20m Run) to plot usage.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {events.slice(0, 7).map((ev) => (
                    <div key={ev.id} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="truncate text-slate-600 dark:text-slate-300">
                          {ev.sensorLabel}
                        </span>
                        <span className="font-mono font-semibold text-[#10241B] dark:text-white">
                          {ev.litres} L
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
                        <div
                          className="h-full rounded-full bg-sky-600 dark:bg-sky-400"
                          style={{
                            width: `${Math.max(5, Math.round((ev.litres / maxLitres) * 100))}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="glass-panel min-w-0 overflow-hidden rounded-2xl xl:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#10241B]/10 px-4 py-3.5 dark:border-white/10 sm:px-5">
                <h2 className="font-display text-base font-bold text-[#10241B] dark:text-white">
                  Irrigation Events Log
                </h2>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 sm:hidden">
                  Swipe →
                </span>
              </div>
              <div className="liquid-scroll-x">
                <table className="w-full min-w-[500px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#10241B]/10 bg-white/30 text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                      <th className="px-4 py-2.5">Zone</th>
                      <th className="px-4 py-2.5">Mode</th>
                      <th className="px-4 py-2.5 text-right">Duration</th>
                      <th className="px-4 py-2.5 text-right">Litres</th>
                      <th className="px-4 py-2.5 text-right">Delete</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#10241B]/10 dark:divide-white/10">
                    {events.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-slate-500">
                          No irrigation events recorded yet.
                        </td>
                      </tr>
                    ) : (
                      events.map((ev) => (
                        <tr key={ev.id}>
                          <td className="px-4 py-2.5">
                            <p className="font-semibold text-[#10241B] dark:text-white">
                              {ev.sensorLabel}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {new Date(ev.startedAt).toLocaleString('en-IN', {
                                day: '2-digit',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </p>
                          </td>
                          <td className="px-4 py-2.5">{ev.mode}</td>
                          <td className="px-4 py-2.5 text-right font-mono">{ev.durationMin} min</td>
                          <td className="px-4 py-2.5 text-right font-mono font-bold text-sky-700 dark:text-sky-300">
                            {ev.litres} L
                          </td>
                          <td className="px-4 py-2.5 text-right">
                            <button
                              type="button"
                              aria-label="Delete event"
                              onClick={async () => {
                                await deleteIrrigationEvent(uid, ev.id);
                                await onReload();
                              }}
                              className="cursor-pointer rounded p-1 text-rose-700 hover:bg-rose-500/15 dark:text-rose-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleAddSensor}
            className="glass-panel-strong w-full max-w-md space-y-4 rounded-2xl p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#10241B] dark:text-white">
                Add Irrigation Sensor Zone
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="cursor-pointer rounded-lg p-1 text-slate-500"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">Farm Name</label>
                <input
                  required
                  value={draftFarm}
                  onChange={(e) => setDraftFarm(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Zone Label</label>
                <input
                  required
                  value={draftLabel}
                  onChange={(e) => setDraftLabel(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Device Type</label>
                <input
                  required
                  value={draftDevice}
                  onChange={(e) => setDraftDevice(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold">Moisture %</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={draftMoisture}
                    onChange={(e) => setDraftMoisture(Number(e.target.value))}
                    className={`${inputCls} font-mono`}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold">Target %</label>
                  <input
                    type="number"
                    min={5}
                    max={95}
                    value={draftThreshold}
                    onChange={(e) => setDraftThreshold(Number(e.target.value))}
                    className={`${inputCls} font-mono`}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold">Mode</label>
                  <LiquidSelect
                    value={draftMode}
                    onChange={(e) => setDraftMode(e.target.value as 'Auto' | 'Manual')}
                    className={inputCls}
                  >
                    <option value="Auto" className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">
                      Auto
                    </option>
                    <option value="Manual" className="bg-white text-slate-900 dark:bg-[#0c1914] dark:text-white">
                      Manual
                    </option>
                  </LiquidSelect>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="glass-sub cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="glass-sheen cursor-pointer rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white dark:bg-[#34D399] dark:text-[#060E0B]"
              >
                Save Zone
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
