import React, { useEffect, useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { animate, useReducedMotion } from 'motion/react';
import { EXERCISE_MAP, EXERCISES } from '../data/exercises';
import { getLocalizedExercise } from '../i18n/exercisesEs';
import { UI_COPY } from '../i18n/translations';
import { useTrainingStore } from '../store/useTrainingStore';
import { PlateHeader, buttonClass, cx, fieldClass } from './ui';

/** Counts up to its value, like a mechanical tally. */
const Tally: React.FC<{ value: number; format?: (n: number) => string }> = ({ value, format = String }) => {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (reduced) {
      setShown(value);
      return;
    }
    const controls = animate(shown, value, {
      duration: 0.8,
      ease: 'easeOut',
      onUpdate: (v) => setShown(Math.round(v)),
    });
    return () => controls.stop();
    // `shown` is only the starting point of the next run
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, reduced]);
  return <>{format(shown)}</>;
};

interface WorkoutLogViewProps {
  isSignedIn: boolean;
}

export const WorkoutLogView: React.FC<WorkoutLogViewProps> = ({ isSignedIn }) => {
  const language = useTrainingStore((s) => s.language);
  const t = UI_COPY[language].log;
  const plateLabel = UI_COPY[language].hero.plate;
  const locale = language === 'es' ? 'es-ES' : 'en-US';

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

  const estimate1RM = (weight: number, repCount: number) =>
    weight > 0 ? Math.round(weight * (1 + repCount / 30)) : 0;

  const totals = [
    { label: t.loggedWorkingSets, value: <Tally value={stats.totalSetsLogged} /> },
    {
      label: t.cumulativeTonnage,
      value: (
        <>
          <Tally value={Math.round(stats.totalVolume)} format={(n) => n.toLocaleString(locale)} />
          <span className="text-xl text-ink-faint ml-1">kg</span>
        </>
      ),
    },
    {
      label: t.masteredMovements,
      value: (
        <>
          <span className="text-accent">
            <Tally value={stats.masteredCount} />
          </span>
          <span className="text-xl text-ink-faint ml-1">/ {EXERCISES.length}</span>
        </>
      ),
    },
  ];

  return (
    <section className="space-y-8">
      <PlateHeader numeral="IV" plateLabel={plateLabel} title={t.title} subtitle={t.subtitle} />

      <dl className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-rule border-y border-rule-strong">
        {totals.map((item) => (
          <div key={item.label} className="py-4 sm:px-6 sm:first:pl-0">
            <dt className="label-caps">{item.label}</dt>
            <dd className="mt-1 font-display text-4xl sm:text-5xl tabular-nums">{item.value}</dd>
          </div>
        ))}
      </dl>

      <form onSubmit={handleSubmit} className="border border-rule-strong bg-sheet p-4 sm:p-6 space-y-4">
        <h2 className="font-display text-2xl font-medium">{t.recordEntry}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-12 gap-4">
          <label className="col-span-2 sm:col-span-4 block">
            <span className="label-caps">{t.exercise}</span>
            <select value={exerciseSlug} onChange={(e) => setExerciseSlug(e.target.value)} className={fieldClass}>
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
            <span className="label-caps">{t.loadKg}</span>
            <input
              type="number"
              min="0"
              step="0.5"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              className={cx(fieldClass, 'font-mono tabular-nums')}
            />
          </label>
          <label className="sm:col-span-2 block">
            <span className="label-caps">{t.sets}</span>
            <input
              type="number"
              min="1"
              max="30"
              value={sets}
              onChange={(e) => setSets(e.target.value)}
              className={cx(fieldClass, 'font-mono tabular-nums')}
            />
          </label>
          <label className="sm:col-span-2 block">
            <span className="label-caps">{t.reps}</span>
            <input
              type="number"
              min="1"
              max="200"
              value={reps}
              onChange={(e) => setReps(e.target.value)}
              className={cx(fieldClass, 'font-mono tabular-nums')}
            />
          </label>
          <label className="sm:col-span-2 block">
            <span className="label-caps">{t.rpeRange}</span>
            <input
              type="number"
              min="1"
              max="10"
              step="0.5"
              value={rpe}
              onChange={(e) => setRpe(e.target.value)}
              className={cx(fieldClass, 'font-mono tabular-nums')}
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
            className={cx(fieldClass, 'flex-1')}
          />
          <button type="submit" className={buttonClass('primary')}>
            {t.addLogEntry}
          </button>
        </div>
      </form>

      <div>
        <div className="flex items-baseline justify-between gap-3 pb-3 border-b-[3px] border-double border-rule-strong">
          <h2 className="font-display text-2xl font-medium">{t.recentTitle}</h2>
          <span className="label-caps tabular-nums">
            {workoutLogs.length} {t.entries}
          </span>
        </div>

        {workoutLogs.length === 0 ? (
          <div className="ruled h-40 flex items-center justify-center px-5 text-center">
            <p className="bg-paper px-3 font-display italic text-ink-faint">{t.empty}</p>
          </div>
        ) : (
          /* One table; on phones each row stacks into a ledger entry */
          <table className="block md:table w-full text-left text-sm">
            <thead className="hidden md:table-header-group border-b border-rule">
              <tr>
                {[t.colExercise, t.colLoad, t.colSetsReps, t.colEst1RM, t.colRpe, t.colDate].map((head) => (
                  <th key={head} className="label-caps font-normal pr-4 py-3">
                    {head}
                  </th>
                ))}
                <th className="label-caps font-normal py-3 text-right">{t.colAction}</th>
              </tr>
            </thead>
            <tbody className="block md:table-row-group">
              {workoutLogs.map((log) => {
                const rawEx = EXERCISE_MAP[log.exerciseSlug];
                const ex = rawEx ? getLocalizedExercise(rawEx, language) : null;
                const est1RM = estimate1RM(log.weightKg, log.reps);
                const cell =
                  'flex flex-col md:table-cell md:pr-4 py-1 md:py-3 font-mono tabular-nums before:content-[attr(data-label)] before:font-sans before:text-[10px] before:uppercase before:tracking-wider before:text-ink-faint md:before:content-none';

                return (
                  <tr
                    key={log.id}
                    className="relative grid grid-cols-3 gap-x-3 py-3 md:py-0 md:table-row border-b border-rule md:hover:bg-ink/[0.04]"
                  >
                    <td className="col-span-3 pr-12 md:table-cell md:pr-4 md:py-3">
                      <button
                        type="button"
                        onClick={() => openExercise(log.exerciseSlug)}
                        className="font-display text-base font-medium hover:text-accent transition-colors text-left"
                      >
                        {ex?.name ?? log.exerciseSlug}
                      </button>
                      {log.notes && <p className="text-xs italic text-ink-faint mt-0.5">{log.notes}</p>}
                    </td>
                    <td data-label={t.colLoad} className={cell}>
                      {log.weightKg > 0 ? `${log.weightKg} kg` : t.bodyweight}
                    </td>
                    <td data-label={t.colSetsReps} className={cell}>
                      {log.sets} × {log.reps}
                    </td>
                    <td data-label={t.colEst1RM} className={cx(cell, 'text-accent')}>
                      {est1RM > 0 ? `${est1RM} kg` : '—'}
                    </td>
                    <td data-label={t.colRpe} className={cell}>
                      {log.rpe}
                    </td>
                    <td data-label={t.colDate} className={cx(cell, 'whitespace-nowrap text-xs text-ink-faint')}>
                      {new Date(log.loggedAt).toLocaleDateString(locale)}
                    </td>
                    <td className="absolute right-0 top-2 md:static md:table-cell md:text-right">
                      <button
                        type="button"
                        onClick={() => deleteWorkoutLog(log.id, isSignedIn)}
                        aria-label={t.deleteEntryAria}
                        className={buttonClass('icon', 'hover:!text-danger hover:!bg-danger/10')}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
};
