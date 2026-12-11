import React, { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import { EXERCISE_MAP, EXERCISES, type MuscleId } from '../data/exercises';
import { getLocalizedExercise } from '../i18n/exercisesEs';
import { UI_COPY } from '../i18n/translations';
import { useTrainingStore, type RoutineExerciseItem } from '../store/useTrainingStore';
import { AnatomicalBodyMap } from './AnatomicalBodyMap';
import { PlateHeader, buttonClass, cx, fieldClass } from './ui';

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

  const maxScore = topMuscles[0]?.[1] ?? 1;
  const smallField = cx(fieldClass, '!min-h-[32px] font-mono tabular-nums !text-xs text-center');
  const trashButton = buttonClass('icon', 'hover:!text-danger hover:!bg-danger/10');

  return (
    <section className="space-y-10">
      <PlateHeader
        numeral="III"
        plateLabel={t.hero.plate}
        title={t.routines.title}
        subtitle={t.routines.subtitle}
        aside={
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
                className={buttonClass('outline', '!whitespace-normal text-left')}
              >
                {t.routines.loadPrefix} {tpl.name}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* The training card */}
        <form onSubmit={handleSave} className="lg:col-span-7 border border-rule-strong bg-sheet p-4 sm:p-6 space-y-5 min-w-0">
          <div className="flex items-center justify-between gap-3 border-b-[3px] border-double border-rule-strong pb-3">
            <h2 className="font-display text-2xl font-medium">{t.routines.activeDraft}</h2>
            {draft.length > 0 && (
              <button type="button" onClick={clearDraft} className={buttonClass('text')}>
                {t.routines.clearDraft}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="label-caps">{t.routines.routineName}</span>
              <input
                type="text"
                required
                placeholder={t.routines.routineNamePlaceholder}
                value={routineName}
                onChange={(e) => setRoutineName(e.target.value)}
                className={cx(fieldClass, 'font-display !text-lg')}
              />
            </label>
            <label className="block">
              <span className="label-caps">{t.routines.trainingFocus}</span>
              <input
                type="text"
                placeholder={t.routines.trainingFocusPlaceholder}
                value={routineFocus}
                onChange={(e) => setRoutineFocus(e.target.value)}
                className={cx(fieldClass, 'font-display !text-lg')}
              />
            </label>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <select
              aria-label={t.routines.addExercise}
              value={quickAddSlug}
              onChange={(e) => setQuickAddSlug(e.target.value)}
              className={cx(fieldClass, 'flex-1 min-w-0')}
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
              className={buttonClass('ink')}
            >
              <Plus className="h-3.5 w-3.5" />
              {t.routines.addExercise}
            </button>
          </div>

          {draft.length === 0 ? (
            <div className="ruled h-40 flex items-center justify-center px-4 text-center">
              <p className="bg-sheet px-3 font-display italic text-ink-faint">{t.routines.emptyDraft}</p>
            </div>
          ) : (
            <ol className="border-t border-rule">
              {draft.map((item, idx) => {
                const rawEx = EXERCISE_MAP[item.exerciseSlug];
                if (!rawEx) return null;
                const ex = getLocalizedExercise(rawEx, language);
                return (
                  <motion.li
                    key={item.exerciseSlug}
                    layout="position"
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-rule"
                  >
                    <div className="min-w-0 flex gap-3">
                      <span className="font-display italic text-accent w-5 shrink-0">{idx + 1}</span>
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => openExercise(ex.slug)}
                          className="font-display text-base font-medium hover:text-accent transition-colors text-left"
                        >
                          {ex.name}
                        </button>
                        <p className="text-xs text-ink-faint">
                          {ex.primaryMuscles.map((m) => t.muscles[m]).join(', ')} · {t.equipment[ex.equipment]}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto">
                      <label className="flex items-center gap-1.5">
                        <span className="label-caps">{t.routines.sets}</span>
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
                          className={cx(smallField, '!w-12')}
                        />
                      </label>
                      <label className="flex items-center gap-1.5">
                        <span className="label-caps">{t.routines.reps}</span>
                        <input
                          type="text"
                          value={item.targetReps}
                          onChange={(e) => updateDraftExercise(item.exerciseSlug, { targetReps: e.target.value })}
                          className={cx(smallField, '!w-16')}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => removeExerciseFromDraft(item.exerciseSlug)}
                        aria-label={`${t.routines.removeAriaPrefix} ${ex.name}`}
                        className={trashButton}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </motion.li>
                );
              })}
            </ol>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-ink-faint" role="status">
              {saveFeedback ? (
                <span className={`font-semibold ${saveFeedback.isError ? 'text-danger' : 'text-ok'}`}>
                  {saveFeedback.text}
                </span>
              ) : (
                <span>{isSignedIn ? t.routines.syncHintSignedIn : t.routines.syncHintGuest}</span>
              )}
            </div>
            <button type="submit" disabled={draft.length === 0 || !routineName.trim()} className={buttonClass('primary')}>
              {t.routines.saveRoutine}
            </button>
          </div>
        </form>

        {/* Volume chart */}
        <div className="lg:col-span-5 space-y-5 min-w-0">
          <div className="flex items-baseline justify-between gap-3 border-b border-rule-strong pb-3">
            <div>
              <h2 className="font-display text-2xl font-medium">{t.routines.volumeTitle}</h2>
              <p className="text-xs text-ink-faint">
                {draft.length > 0
                  ? t.routines.previewDraft
                  : `${t.routines.previewPrefix} ${routines[0] ? getRoutineDisplay(routines[0]).name : ''}`}
              </p>
            </div>
            <p className="text-right shrink-0">
              <span className="block font-display text-4xl leading-none text-accent tabular-nums">{totalSets}</span>
              <span className="label-caps">{t.routines.totalSets}</span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(['front', 'back'] as const).map((side) => (
              <figure key={side} className="flex flex-col items-center">
                <AnatomicalBodyMap side={side} heatIntensity={heatIntensity} compact showSideToggle={false} />
                <figcaption className="mt-1 font-display italic text-sm text-ink-faint">
                  {side === 'front' ? t.bodyMap.anteriorShort : t.bodyMap.posteriorShort}
                </figcaption>
              </figure>
            ))}
          </div>

          {topMuscles.length > 0 && (
            <div className="border-t border-rule pt-4 space-y-2.5">
              <p className="label-caps">{t.routines.effectiveSets}</p>
              {topMuscles.map(([muscle, score]) => (
                <div key={muscle} className="grid grid-cols-[7.5rem_1fr_2.5rem] items-center gap-3 text-xs">
                  <span className="truncate">{t.muscles[muscle]}</span>
                  <span className="h-2.5 border-b border-rule">
                    <motion.span
                      className="block h-full bg-accent"
                      initial={{ width: 0 }}
                      animate={{ width: `${(score / maxScore) * 100}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </span>
                  <span className="font-mono tabular-nums text-right">{score.toFixed(1)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <div className="plate-rule" aria-hidden="true" />
        <h2 className="font-display text-2xl font-medium">{t.routines.savedRoutines}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-8">
          {routines.map((routine) => {
            const setSum = routine.exercises.reduce((acc, item) => acc + item.targetSets, 0);
            const display = getRoutineDisplay(routine);
            return (
              <article key={routine.id} className="border-t border-rule-strong pt-3 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="label-caps">
                        {display.focus} · {routine.exercises.length} {t.routines.drills} · {setSum}{' '}
                        {t.routines.setsLabel}
                      </p>
                      <h3 className="mt-1.5 font-display text-xl font-medium">{display.name}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteRoutine(routine.id, isSignedIn)}
                      aria-label={`${t.routines.deleteAriaPrefix} ${display.name}`}
                      className={trashButton}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <ul className="mt-2 text-sm">
                    {routine.exercises.map((exItem) => {
                      const rawEx = EXERCISE_MAP[exItem.exerciseSlug];
                      if (!rawEx) return null;
                      const ex = getLocalizedExercise(rawEx, language);
                      return (
                        <li key={exItem.exerciseSlug} className="py-1.5 flex items-baseline gap-2">
                          <button
                            type="button"
                            onClick={() => openExercise(ex.slug)}
                            className="text-left hover:text-accent transition-colors truncate"
                          >
                            {ex.name}
                          </button>
                          {/* Dot leader, as in a printed table of contents */}
                          <span aria-hidden="true" className="flex-1 border-b border-dotted border-rule-strong/50" />
                          <span className="font-mono tabular-nums text-xs text-ink-faint shrink-0">
                            {exItem.targetSets} × {exItem.targetReps}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setRoutineName(`${display.name} ${t.routines.copySuffix}`);
                      setRoutineFocus(display.focus);
                      loadTemplateIntoDraft(routine.exercises);
                    }}
                    className={buttonClass('text')}
                  >
                    {t.routines.loadIntoEditor}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
