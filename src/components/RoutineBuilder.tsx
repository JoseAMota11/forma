import React, { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { EXERCISE_MAP, EXERCISES, type MuscleId } from '../data/exercises';
import { getLocalizedExercise } from '../i18n/exercisesEs';
import { UI_COPY } from '../i18n/translations';
import { useTrainingStore, type RoutineExerciseItem } from '../store/useTrainingStore';
import { AnatomicalBodyMap } from './AnatomicalBodyMap';

interface RoutineBuilderProps {
  isSignedIn: boolean;
}

export const RoutineBuilder: React.FC<RoutineBuilderProps> = ({ isSignedIn }) => {
  const language = useTrainingStore((s) => s.language);
  const t = UI_COPY[language];

  const draft = useTrainingStore((s) => s.draftRoutineExercises);
  const routines = useTrainingStore((s) => s.routines);
  const addExerciseToDraft = useTrainingStore((s) => s.addExerciseToDraft);
  const removeExerciseFromDraft = useTrainingStore((s) => s.removeExerciseFromDraft);
  const updateDraftExercise = useTrainingStore((s) => s.updateDraftExercise);
  const clearDraft = useTrainingStore((s) => s.clearDraft);
  const loadTemplateIntoDraft = useTrainingStore((s) => s.loadTemplateIntoDraft);
  const saveRoutine = useTrainingStore((s) => s.saveRoutine);
  const deleteRoutine = useTrainingStore((s) => s.deleteRoutine);
  const openExercise = useTrainingStore((s) => s.openExercise);

  const [routineName, setRoutineName] = useState('');
  const [routineFocus, setRoutineFocus] = useState('');
  const [quickAddSlug, setQuickAddSlug] = useState(EXERCISES[0].slug);
  const [saveFeedback, setSaveFeedback] = useState<{ text: string; isError?: boolean } | null>(null);

  const starterTemplates: { name: string; focus: string; items: RoutineExerciseItem[] }[] = useMemo(
    () => [
      {
        name: t.routines.templates.fullBodyName,
        focus: t.routines.templates.fullBodyFocus,
        items: [
          { exerciseSlug: 'high-bar-back-squat', targetSets: 4, targetReps: '5–8', restSeconds: 180 },
          { exerciseSlug: 'barbell-bench-press', targetSets: 4, targetReps: '5–8', restSeconds: 180 },
          { exerciseSlug: 'chest-supported-row', targetSets: 3, targetReps: '8–12', restSeconds: 105 },
          { exerciseSlug: 'ab-wheel-rollout', targetSets: 3, targetReps: '10–14', restSeconds: 75 },
        ],
      },
      {
        name: t.routines.templates.bodyweightName,
        focus: t.routines.templates.bodyweightFocus,
        items: [
          { exerciseSlug: 'push-up', targetSets: 4, targetReps: '12–16', restSeconds: 75 },
          { exerciseSlug: 'strict-pull-up', targetSets: 4, targetReps: '6–10', restSeconds: 150 },
          { exerciseSlug: 'weighted-dip', targetSets: 3, targetReps: '8–10', restSeconds: 120 },
          { exerciseSlug: 'hanging-leg-raise', targetSets: 3, targetReps: '10–14', restSeconds: 90 },
        ],
      },
    ],
    [t.routines.templates]
  );

  const getRoutineDisplay = (routine: { id: string | number; name: string; focus: string }) => {
    if (language === 'es') {
      if (routine.id === 'starter-upper') {
        return { name: 'Precisión Empuje y Tirón Superior', focus: 'Fuerza e Hipertrofia Superior' };
      }
      if (routine.id === 'starter-lower') {
        return { name: 'Cadena Posterior y Base de Sentadilla', focus: 'Fuerza y Potencia Inferior' };
      }
    }
    return { name: routine.name, focus: routine.focus };
  };

  const analyzedExercises = draft.length > 0 ? draft : routines[0]?.exercises ?? [];

  const { heatIntensity, setsByMuscle, totalSets } = useMemo(() => {
    const setsMap: Partial<Record<MuscleId, number>> = {};
    let sumSets = 0;

    for (const item of analyzedExercises) {
      const ex = EXERCISE_MAP[item.exerciseSlug];
      if (!ex) continue;
      sumSets += item.targetSets;
      for (const m of ex.primaryMuscles) {
        setsMap[m] = (setsMap[m] ?? 0) + item.targetSets;
      }
      for (const m of ex.secondaryMuscles) {
        setsMap[m] = (setsMap[m] ?? 0) + item.targetSets * 0.5;
      }
    }

    const maxSets = Math.max(4, ...Object.values(setsMap).map((v) => v ?? 0));
    const heat: Partial<Record<MuscleId, number>> = {};
    (Object.entries(setsMap) as [MuscleId, number][]).forEach(([m, count]) => {
      heat[m] = Math.min(1, count / maxSets);
    });

    return { heatIntensity: heat, setsByMuscle: setsMap, totalSets: sumSets };
  }, [analyzedExercises]);

  const topMuscles = useMemo(() => {
    return (Object.entries(setsByMuscle) as [MuscleId, number][])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [setsByMuscle]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!routineName.trim() || draft.length === 0) return;
    const status = await saveRoutine(
      routineName,
      routineFocus.trim() || t.routines.defaultFocus,
      isSignedIn
    );
    if (status === 'error') {
      setSaveFeedback({ text: t.errors.saveRoutineFailed, isError: true });
      setTimeout(() => setSaveFeedback(null), 4000);
      return;
    }
    setRoutineName('');
    setRoutineFocus('');
    setSaveFeedback({
      text:
        status === 'queued'
          ? t.routines.savedOffline
          : isSignedIn
            ? t.routines.savedCloud
            : t.routines.savedLocal,
    });
    setTimeout(() => setSaveFeedback(null), 3500);
  };

  return (
    <section className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-balance">
            {t.routines.title}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
            {t.routines.subtitle}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {starterTemplates.map((tpl) => (
            <button
              key={tpl.name}
              type="button"
              onClick={() => {
                setRoutineName(tpl.name);
                setRoutineFocus(tpl.focus);
                loadTemplateIntoDraft(tpl.items);
              }}
              className="rounded-lg border border-black/10 dark:border-white/10 bg-white dark:bg-[#12161C] px-3 py-2 text-xs font-medium hover:border-[#F95738]/50 transition-colors whitespace-nowrap shrink-0 min-h-[38px]"
            >
              {t.routines.loadPrefix} {tpl.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#12161C] p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold">{t.routines.activeDraft}</h2>
            {draft.length > 0 && (
              <button
                type="button"
                onClick={clearDraft}
                className="text-xs text-slate-500 hover:text-rose-500 transition-colors"
              >
                {t.routines.clearDraft}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs text-slate-500 dark:text-slate-400">{t.routines.routineName}</span>
              <input
                type="text"
                required
                placeholder={t.routines.routineNamePlaceholder}
                value={routineName}
                onChange={(e) => setRoutineName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-black/10 dark:border-white/10 bg-[#F7F8FA] dark:bg-[#0D1117] px-3 py-2 text-sm outline-none focus:border-[#F95738]"
              />
            </label>
            <label className="block">
              <span className="text-xs text-slate-500 dark:text-slate-400">{t.routines.trainingFocus}</span>
              <input
                type="text"
                placeholder={t.routines.trainingFocusPlaceholder}
                value={routineFocus}
                onChange={(e) => setRoutineFocus(e.target.value)}
                className="mt-1 w-full rounded-lg border border-black/10 dark:border-white/10 bg-[#F7F8FA] dark:bg-[#0D1117] px-3 py-2 text-sm outline-none focus:border-[#F95738]"
              />
            </label>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <select
              aria-label={t.routines.addExercise}
              value={quickAddSlug}
              onChange={(e) => setQuickAddSlug(e.target.value)}
              className="flex-1 rounded-lg border border-black/10 dark:border-white/10 bg-[#F7F8FA] dark:bg-[#0D1117] px-3 py-2 text-sm outline-none focus:border-[#F95738]"
            >
              {EXERCISES.map((rawEx) => {
                const ex = getLocalizedExercise(rawEx, language);
                return (
                  <option key={ex.slug} value={ex.slug}>
                    {ex.name} ({t.equipment[ex.equipment]})
                  </option>
                );
              })}
            </select>
            <button
              type="button"
              onClick={() => {
                const chosen = EXERCISE_MAP[quickAddSlug];
                if (chosen) {
                  addExerciseToDraft(chosen.slug, chosen.recommendedReps, chosen.restSeconds);
                }
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-black/10 dark:border-white/10 bg-[#111419] dark:bg-[#F2F4F7] text-white dark:text-[#090B0E] px-4 py-2 text-xs font-medium hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <Plus className="h-3.5 w-3.5" />
              {t.routines.addExercise}
            </button>
          </div>

          {draft.length === 0 ? (
            <div className="rounded-xl border border-dashed border-black/15 dark:border-white/15 px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {t.routines.emptyDraft}
            </div>
          ) : (
            <div className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
              {draft.map((item, idx) => {
                const rawEx = EXERCISE_MAP[item.exerciseSlug];
                if (!rawEx) return null;
                const ex = getLocalizedExercise(rawEx, language);
                return (
                  <div
                    key={item.exerciseSlug}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => openExercise(ex.slug)}
                        className="font-display text-sm font-semibold hover:text-[#F95738] transition-colors text-left"
                      >
                        {String(idx + 1).padStart(2, '0')}. {ex.name}
                      </button>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {ex.primaryMuscles.map((m) => t.muscles[m]).join(', ')} ·{' '}
                        {t.equipment[ex.equipment]}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <label className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <span>{t.routines.sets}</span>
                        <input
                          type="number"
                          min={1}
                          max={12}
                          value={item.targetSets}
                          onChange={(e) =>
                            updateDraftExercise(item.exerciseSlug, {
                              targetSets: Math.min(12, Math.max(1, Math.round(Number(e.target.value) || 1))),
                            })
                          }
                          className="w-14 rounded-md border border-black/10 dark:border-white/10 bg-[#F7F8FA] dark:bg-[#0D1117] px-2 py-1 font-mono tabular-nums text-xs text-[#111419] dark:text-white"
                        />
                      </label>
                      <label className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <span>{t.routines.reps}</span>
                        <input
                          type="text"
                          value={item.targetReps}
                          onChange={(e) =>
                            updateDraftExercise(item.exerciseSlug, { targetReps: e.target.value })
                          }
                          className="w-16 rounded-md border border-black/10 dark:border-white/10 bg-[#F7F8FA] dark:bg-[#0D1117] px-2 py-1 font-mono tabular-nums text-xs text-[#111419] dark:text-white"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => removeExerciseFromDraft(item.exerciseSlug)}
                        aria-label={`${t.routines.removeAriaPrefix} ${ex.name}`}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-black/[0.07] dark:border-white/[0.07]">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {saveFeedback ? (
                <span
                  className={`font-medium ${
                    saveFeedback.isError
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  {saveFeedback.text}
                </span>
              ) : (
                <span>{isSignedIn ? t.routines.syncHintSignedIn : t.routines.syncHintGuest}</span>
              )}
            </div>
            <button
              type="submit"
              disabled={draft.length === 0 || !routineName.trim()}
              className="rounded-lg bg-[#F95738] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#e1492c] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              {t.routines.saveRoutine}
            </button>
          </div>
        </form>

        <div className="lg:col-span-5 rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#12161C] p-5 sm:p-6 space-y-5">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold">{t.routines.volumeTitle}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {draft.length > 0
                  ? t.routines.previewDraft
                  : `${t.routines.previewPrefix} ${routines[0] ? getRoutineDisplay(routines[0]).name : ''}`}
              </p>
            </div>
            <span className="font-mono tabular-nums text-xs font-medium text-[#F95738]">
              {totalSets} {t.routines.totalSets}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col items-center">
              <AnatomicalBodyMap side="front" heatIntensity={heatIntensity} compact showSideToggle={false} />
              <span className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                {t.bodyMap.anteriorShort}
              </span>
            </div>
            <div className="flex flex-col items-center">
              <AnatomicalBodyMap side="back" heatIntensity={heatIntensity} compact showSideToggle={false} />
              <span className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                {t.bodyMap.posteriorShort}
              </span>
            </div>
          </div>

          {topMuscles.length > 0 && (
            <div className="border-t border-black/[0.07] dark:border-white/[0.07] pt-4 space-y-2">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t.routines.effectiveSets}
              </p>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                {topMuscles.map(([muscle, score]) => (
                  <div key={muscle} className="flex items-center justify-between gap-2">
                    <span className="text-slate-700 dark:text-slate-300 truncate">
                      {t.muscles[muscle]}
                    </span>
                    <span className="font-mono tabular-nums font-medium text-[#F95738]">
                      {score.toFixed(1)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="font-display text-xl font-semibold">{t.routines.savedRoutines}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {routines.map((routine) => {
            const setSum = routine.exercises.reduce((acc, item) => acc + item.targetSets, 0);
            const display = getRoutineDisplay(routine);
            return (
              <div
                key={routine.id}
                className="rounded-xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#12161C] p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {display.focus} ·{' '}
                        <span className="font-mono tabular-nums">
                          {routine.exercises.length} {t.routines.drills}
                        </span>{' '}
                        ·{' '}
                        <span className="font-mono tabular-nums">
                          {setSum} {t.routines.setsLabel}
                        </span>
                      </p>
                      <h3 className="mt-1 font-display text-base font-semibold text-[#111419] dark:text-white">
                        {display.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteRoutine(routine.id, isSignedIn)}
                      aria-label={`${t.routines.deleteAriaPrefix} ${display.name}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <ul className="mt-3 divide-y divide-black/[0.05] dark:divide-white/[0.06] text-xs">
                    {routine.exercises.map((exItem) => {
                      const rawEx = EXERCISE_MAP[exItem.exerciseSlug];
                      if (!rawEx) return null;
                      const ex = getLocalizedExercise(rawEx, language);
                      return (
                        <li key={exItem.exerciseSlug} className="py-2 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => openExercise(ex.slug)}
                            className="text-left font-medium text-slate-700 dark:text-slate-200 hover:text-[#F95738] transition-colors truncate"
                          >
                            {ex.name}
                          </button>
                          <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                            {exItem.targetSets} × {exItem.targetReps}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="pt-2 border-t border-black/[0.06] dark:border-white/[0.06] flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setRoutineName(`${display.name} ${t.routines.copySuffix}`);
                      setRoutineFocus(display.focus);
                      loadTemplateIntoDraft(routine.exercises);
                    }}
                    className="text-xs font-medium text-[#F95738] hover:underline"
                  >
                    {t.routines.loadIntoEditor}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
