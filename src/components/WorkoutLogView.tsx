import React, { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { EXERCISE_MAP, EXERCISES } from '../data/exercises';
import { getLocalizedExercise } from '../i18n/exercisesEs';
import { UI_COPY } from '../i18n/translations';
import { useTrainingStore } from '../store/useTrainingStore';

interface WorkoutLogViewProps {
  isSignedIn: boolean;
}

export const WorkoutLogView: React.FC<WorkoutLogViewProps> = ({ isSignedIn }) => {
  const language = useTrainingStore((s) => s.language);
  const t = UI_COPY[language].log;

  const workoutLogs = useTrainingStore((s) => s.workoutLogs);
  const progressBySlug = useTrainingStore((s) => s.progressBySlug);
  const addWorkoutLog = useTrainingStore((s) => s.addWorkoutLog);
  const deleteWorkoutLog = useTrainingStore((s) => s.deleteWorkoutLog);
  const openExercise = useTrainingStore((s) => s.openExercise);

  const [exerciseSlug, setExerciseSlug] = useState(EXERCISES[0].slug);
  const [weightKg, setWeightKg] = useState('60');
  const [sets, setSets] = useState('3');
  const [reps, setReps] = useState('8');
  const [rpe, setRpe] = useState('8');
  const [notes, setNotes] = useState('');

  const stats = useMemo(() => {
    const totalVolume = workoutLogs.reduce(
      (sum, item) => sum + item.weightKg * item.sets * item.reps,
      0
    );
    const masteredCount = Object.values(progressBySlug).filter(
      (p) => p.masteryLevel === 'mastered'
    ).length;
    const totalSetsLogged = workoutLogs.reduce((sum, item) => sum + item.sets, 0);
    return { totalVolume, masteredCount, totalSetsLogged };
  }, [workoutLogs, progressBySlug]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const status = await addWorkoutLog(
      {
        exerciseSlug,
        weightKg: Math.max(0, Number(weightKg) || 0),
        sets: Math.max(1, Math.round(Number(sets) || 1)),
        reps: Math.max(1, Math.round(Number(reps) || 1)),
        rpe: Math.min(10, Math.max(1, Number(rpe) || 8)),
        notes: notes.trim(),
      },
      isSignedIn
    );
    if (status !== 'error') {
      setNotes('');
    }
  };

  return (
    <section className="space-y-8">
      <div className="max-w-2xl">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-balance">
          {t.title}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          {t.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#12161C] p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.loggedWorkingSets}</p>
          <p className="mt-1 font-mono tabular-nums text-2xl font-semibold text-[#111419] dark:text-white">
            {stats.totalSetsLogged}
          </p>
        </div>
        <div className="rounded-xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#12161C] p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.cumulativeTonnage}</p>
          <p className="mt-1 font-mono tabular-nums text-2xl font-semibold text-[#111419] dark:text-white">
            {Math.round(stats.totalVolume).toLocaleString(language === 'es' ? 'es-ES' : 'en-US')} kg
          </p>
        </div>
        <div className="rounded-xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#12161C] p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.masteredMovements}</p>
          <p className="mt-1 font-mono tabular-nums text-2xl font-semibold text-[#F95738]">
            {stats.masteredCount} / {EXERCISES.length}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#12161C] p-5 sm:p-6 space-y-4"
      >
        <h2 className="font-display text-lg font-semibold">{t.recordEntry}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <label className="sm:col-span-4 block">
            <span className="text-xs text-slate-500 dark:text-slate-400">{t.exercise}</span>
            <select
              value={exerciseSlug}
              onChange={(e) => setExerciseSlug(e.target.value)}
              className="mt-1 w-full rounded-lg border border-black/10 dark:border-white/10 bg-[#F7F8FA] dark:bg-[#0D1117] px-3 py-2 text-sm outline-none focus:border-[#F95738]"
            >
              {EXERCISES.map((rawEx) => {
                const ex = getLocalizedExercise(rawEx, language);
                return (
                  <option key={ex.slug} value={ex.slug}>
                    {ex.name}
                  </option>
                );
              })}
            </select>
          </label>

          <label className="sm:col-span-2 block">
            <span className="text-xs text-slate-500 dark:text-slate-400">{t.loadKg}</span>
            <input
              type="number"
              min="0"
              step="0.5"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              className="mt-1 w-full rounded-lg border border-black/10 dark:border-white/10 bg-[#F7F8FA] dark:bg-[#0D1117] px-3 py-2 font-mono tabular-nums text-sm outline-none focus:border-[#F95738]"
            />
          </label>

          <label className="sm:col-span-2 block">
            <span className="text-xs text-slate-500 dark:text-slate-400">{t.sets}</span>
            <input
              type="number"
              min="1"
              max="30"
              value={sets}
              onChange={(e) => setSets(e.target.value)}
              className="mt-1 w-full rounded-lg border border-black/10 dark:border-white/10 bg-[#F7F8FA] dark:bg-[#0D1117] px-3 py-2 font-mono tabular-nums text-sm outline-none focus:border-[#F95738]"
            />
          </label>

          <label className="sm:col-span-2 block">
            <span className="text-xs text-slate-500 dark:text-slate-400">{t.reps}</span>
            <input
              type="number"
              min="1"
              max="200"
              value={reps}
              onChange={(e) => setReps(e.target.value)}
              className="mt-1 w-full rounded-lg border border-black/10 dark:border-white/10 bg-[#F7F8FA] dark:bg-[#0D1117] px-3 py-2 font-mono tabular-nums text-sm outline-none focus:border-[#F95738]"
            />
          </label>

          <label className="sm:col-span-2 block">
            <span className="text-xs text-slate-500 dark:text-slate-400">{t.rpeRange}</span>
            <input
              type="number"
              min="1"
              max="10"
              step="0.5"
              value={rpe}
              onChange={(e) => setRpe(e.target.value)}
              className="mt-1 w-full rounded-lg border border-black/10 dark:border-white/10 bg-[#F7F8FA] dark:bg-[#0D1117] px-3 py-2 font-mono tabular-nums text-sm outline-none focus:border-[#F95738]"
            />
          </label>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            maxLength={400}
            placeholder={t.notePlaceholder}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="flex-1 rounded-lg border border-black/10 dark:border-white/10 bg-[#F7F8FA] dark:bg-[#0D1117] px-3 py-2 text-sm outline-none focus:border-[#F95738]"
          />
          <button
            type="submit"
            className="rounded-lg bg-[#F95738] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#e1492c] transition-colors whitespace-nowrap shrink-0 min-h-[42px]"
          >
            {t.addLogEntry}
          </button>
        </div>
      </form>

      <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#12161C] overflow-hidden">
        <div className="px-5 py-4 border-b border-black/[0.07] dark:border-white/[0.07] flex items-center justify-between">
          <h2 className="font-display text-base font-semibold">{t.recentTitle}</h2>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {workoutLogs.length} {t.entries}
          </span>
        </div>

        {workoutLogs.length === 0 ? (
          <div className="px-5 py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            {t.empty}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-black/[0.07] dark:border-white/[0.07] text-xs text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-medium">{t.colExercise}</th>
                  <th className="px-4 py-3 font-medium">{t.colLoad}</th>
                  <th className="px-4 py-3 font-medium">{t.colSetsReps}</th>
                  <th className="px-4 py-3 font-medium">{t.colEst1RM}</th>
                  <th className="px-4 py-3 font-medium">{t.colRpe}</th>
                  <th className="px-4 py-3 font-medium">{t.colDate}</th>
                  <th className="px-4 py-3 font-medium text-right">{t.colAction}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
                {workoutLogs.map((log) => {
                  const rawEx = EXERCISE_MAP[log.exerciseSlug];
                  const ex = rawEx ? getLocalizedExercise(rawEx, language) : null;
                  const est1RM =
                    log.weightKg > 0 ? Math.round(log.weightKg * (1 + log.reps / 30)) : 0;

                  return (
                    <tr key={log.id} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.02]">
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() => openExercise(log.exerciseSlug)}
                          className="font-medium text-[#111419] dark:text-white hover:text-[#F95738] transition-colors text-left"
                        >
                          {ex?.name ?? log.exerciseSlug}
                        </button>
                        {log.notes && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {log.notes}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 font-mono tabular-nums">
                        {log.weightKg > 0 ? `${log.weightKg} kg` : t.bodyweight}
                      </td>
                      <td className="px-4 py-3.5 font-mono tabular-nums">
                        {log.sets} × {log.reps}
                      </td>
                      <td className="px-4 py-3.5 font-mono tabular-nums text-[#F95738]">
                        {est1RM > 0 ? `${est1RM} kg` : '—'}
                      </td>
                      <td className="px-4 py-3.5 font-mono tabular-nums">{log.rpe}</td>
                      <td className="px-4 py-3.5 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {new Date(log.loggedAt).toLocaleDateString(
                          language === 'es' ? 'es-ES' : 'en-US'
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => deleteWorkoutLog(log.id, isSignedIn)}
                          aria-label={t.deleteEntryAria}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};
