import React, { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { CheckCircle2, Compass, Eye, LogIn, ShieldCheck } from 'lucide-react';
import {
  DEMO_ADMIN_SAMPLE_REPORTS,
  PUNE_STOPS,
  type ReportCategory,
  type ReportStatus,
} from '../data/puneSeed';
import {
  createDumpingReport,
  listAllReportsForAdmin,
  listMyReports,
  updateReportStatusAdmin,
  type DumpingReportDoc,
} from '../lib/firebase';
import type { TranslationPack } from '../translations';

export function ReportsView({
  t,
  firebaseUser,
  displayName,
  selectedStopId,
  onTriggerGoogleSignIn,
}: {
  t: TranslationPack;
  firebaseUser: User | null;
  displayName: string;
  selectedStopId: string;
  onTriggerGoogleSignIn: () => void;
}) {
  const stop = PUNE_STOPS.find((s) => s.id === selectedStopId) ?? PUNE_STOPS[0];
  const [area, setArea] = useState(stop.name);
  const [category, setCategory] = useState<ReportCategory>('mixed_dump');
  const [description, setDescription] = useState('');
  const [coords, setCoords] = useState({ lat: stop.lat, lng: stop.lng });
  const [submitting, setSubmitting] = useState(false);
  const [myReports, setMyReports] = useState<DumpingReportDoc[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadReports = useCallback(async () => {
    if (!firebaseUser) {
      setMyReports([]);
      return;
    }
    try {
      const list = await listMyReports(firebaseUser.uid);
      setMyReports(list);
    } catch {
      // Handled gracefully
    }
  }, [firebaseUser]);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  const handleUseGps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      setCoords({
        lat: Number(pos.coords.latitude.toFixed(6)),
        lng: Number(pos.coords.longitude.toFixed(6)),
      });
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || description.trim().length < 5 || area.trim().length < 2)
      return;
    setSubmitting(true);
    setFeedback(null);
    try {
      await createDumpingReport({
        user: firebaseUser,
        reporterName: displayName || firebaseUser.displayName || 'Citizen',
        area,
        description,
        category,
        lat: coords.lat,
        lng: coords.lng,
      });
      setDescription('');
      setFeedback('Report submitted to Pune ward queue.');
      await loadReports();
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : 'Failed to submit report.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const statusLabel = (st: ReportStatus) =>
    st === 'resolved'
      ? t.statusResolved
      : st === 'in_progress'
      ? t.statusInProgress
      : t.statusPending;

  return (
    <div className="space-y-4">
      <section className="glass-panel rounded-3xl p-4 sm:p-5 space-y-4">
        <div>
          <h1 className="font-editorial text-2xl font-bold">{t.reportTitle}</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            {t.reportSub}
          </p>
        </div>

        {!firebaseUser ? (
          <div className="rounded-2xl bg-emerald-900/10 dark:bg-emerald-300/10 p-4 space-y-3">
            <p className="text-sm font-medium">{t.reportSignInPrompt}</p>
            <button
              type="button"
              onClick={onTriggerGoogleSignIn}
              className="min-h-[44px] px-4 rounded-xl bg-[#1f7a4f] text-white text-xs sm:text-sm font-semibold flex items-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>{t.signInGoogle}</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold mb-1">
                {t.reportAreaLabel}
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={120}
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-white/80 dark:bg-emerald-950/60 border border-[var(--border-hairline)] text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  {t.reportCategoryLabel}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ReportCategory)}
                  className="w-full min-h-[44px] px-3 rounded-xl bg-white/80 dark:bg-emerald-950/60 border border-[var(--border-hairline)] text-sm"
                >
                  <option value="mixed_dump">Mixed dumping</option>
                  <option value="construction">Construction debris</option>
                  <option value="ewaste">E-waste / batteries</option>
                  <option value="blocked_drain">Blocked drain</option>
                  <option value="overflowing_bin">Overflowing bin</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={handleUseGps}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-emerald-900/10 dark:bg-emerald-100/10 text-xs font-semibold flex items-center justify-center gap-2"
                >
                  <Compass className="w-4 h-4 text-[#1f7a4f]" />
                  <span>
                    {t.useCurrentGps} ({coords.lat.toFixed(3)},{' '}
                    {coords.lng.toFixed(3)})
                  </span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                {t.reportDescLabel}
              </label>
              <textarea
                required
                minLength={5}
                maxLength={600}
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-3.5 rounded-xl bg-white/80 dark:bg-emerald-950/60 border border-[var(--border-hairline)] text-sm"
              />
            </div>

            {feedback && (
              <div className="text-xs font-semibold text-[#1f7a4f] dark:text-[#34b378] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>{feedback}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto min-h-[46px] px-6 rounded-xl bg-[#1f7a4f] hover:bg-[#23895a] disabled:opacity-50 text-white text-sm font-semibold"
            >
              {submitting ? '...' : t.submitReport}
            </button>
          </form>
        )}
      </section>

      {firebaseUser && (
        <section className="glass-panel rounded-3xl p-4 sm:p-5 space-y-3">
          <h2 className="font-editorial text-lg font-bold">
            {t.myReportsTitle}
          </h2>
          {myReports.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)]">
              {t.noReportsYet}
            </p>
          ) : (
            <div className="space-y-2.5">
              {myReports.map((r) => (
                <article
                  key={r.id}
                  className="rounded-2xl bg-white/65 dark:bg-emerald-950/45 border border-[var(--border-hairline)] p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold">{r.area}</span>
                    <span className="font-semibold text-[#1f7a4f] dark:text-[#34b378]">
                      {statusLabel(r.status)}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {r.description}
                  </p>
                  {r.adminNote && (
                    <p className="text-[11px] font-medium pt-1 border-t border-[var(--border-hairline)]">
                      Ward note: {r.adminNote}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export function WardAdminView({
  t,
  readOnlyDemo,
}: {
  t: TranslationPack;
  readOnlyDemo: boolean;
}) {
  const [reports, setReports] = useState<DumpingReportDoc[]>([]);
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [statusDraft, setStatusDraft] = useState<Record<string, ReportStatus>>(
    {}
  );
  const [loading, setLoading] = useState(!readOnlyDemo);
  const [savingId, setSavingId] = useState<string | null>(null);

  const loadAdminReports = useCallback(async () => {
    if (readOnlyDemo) return;
    setLoading(true);
    try {
      const list = await listAllReportsForAdmin();
      setReports(list);
    } finally {
      setLoading(false);
    }
  }, [readOnlyDemo]);

  useEffect(() => {
    void loadAdminReports();
  }, [loadAdminReports]);

  const rows = readOnlyDemo
    ? DEMO_ADMIN_SAMPLE_REPORTS.map((d) => ({
        ...d,
        reporterUid: 'demo',
      }))
    : reports;

  const handleSave = async (r: DumpingReportDoc) => {
    if (readOnlyDemo) return;
    setSavingId(r.id);
    try {
      const nextStatus = statusDraft[r.id] ?? r.status;
      const nextNote = notesDraft[r.id] ?? r.adminNote;
      await updateReportStatusAdmin(r.id, nextStatus, nextNote);
      await loadAdminReports();
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <section className="glass-panel rounded-3xl p-4 sm:p-5 space-y-2">
        <div className="flex items-center gap-2.5">
          {readOnlyDemo ? (
            <Eye className="w-5 h-5 text-[#1f7a4f]" />
          ) : (
            <ShieldCheck className="w-5 h-5 text-[#1f7a4f]" />
          )}
          <h1 className="font-editorial text-2xl font-bold">
            {t.wardAdminTitle}
          </h1>
        </div>
        {readOnlyDemo && (
          <p className="text-xs text-[var(--text-secondary)]">
            {t.demoAdminBanner}
          </p>
        )}
      </section>

      {loading ? (
        <div className="glass-panel rounded-3xl p-6 text-center text-xs">
          Loading ward reports...
        </div>
      ) : rows.length === 0 ? (
        <div className="glass-panel rounded-3xl p-6 text-center text-xs text-[var(--text-secondary)]">
          {t.noReportsYet}
        </div>
      ) : (
        <section className="space-y-3">
          {rows.map((r) => {
            const curStatus = statusDraft[r.id] ?? r.status;
            const curNote = notesDraft[r.id] ?? r.adminNote;
            return (
              <article
                key={r.id}
                className="glass-panel rounded-2xl p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold">
                    {r.area} · {r.reporterName}
                  </span>
                  <span className="font-mono-tabular text-[var(--text-secondary)]">
                    {r.lat.toFixed(4)}, {r.lng.toFixed(4)}
                  </span>
                </div>

                <p className="text-xs sm:text-sm">{r.description}</p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <select
                    disabled={readOnlyDemo}
                    value={curStatus}
                    onChange={(e) =>
                      setStatusDraft((prev) => ({
                        ...prev,
                        [r.id]: e.target.value as ReportStatus,
                      }))
                    }
                    className="min-h-[42px] px-3 rounded-xl bg-white/80 dark:bg-emerald-950/60 border border-[var(--border-hairline)] text-xs font-semibold disabled:opacity-70"
                  >
                    <option value="pending">{t.statusPending}</option>
                    <option value="in_progress">{t.statusInProgress}</option>
                    <option value="resolved">{t.statusResolved}</option>
                  </select>

                  <input
                    type="text"
                    disabled={readOnlyDemo}
                    value={curNote}
                    onChange={(e) =>
                      setNotesDraft((prev) => ({
                        ...prev,
                        [r.id]: e.target.value,
                      }))
                    }
                    placeholder={t.adminNoteLabel}
                    className="sm:col-span-2 min-h-[42px] px-3 rounded-xl bg-white/80 dark:bg-emerald-950/60 border border-[var(--border-hairline)] text-xs disabled:opacity-70"
                  />
                </div>

                {!readOnlyDemo && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={savingId === r.id}
                      onClick={() => handleSave(r)}
                      className="min-h-[40px] px-4 rounded-xl bg-[#1f7a4f] text-white text-xs font-semibold"
                    >
                      {savingId === r.id ? '...' : t.saveStatusBtn}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
