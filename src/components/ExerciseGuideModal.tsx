import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Bookmark, Check, Plus, X } from 'lucide-react';
import {
  EXERCISE_MAP,
  EXERCISES,
  MUSCLE_METADATA,
  type Exercise,
} from '../data/exercises';
import { getLocalizedExercise } from '../i18n/exercisesEs';
import { UI_COPY } from '../i18n/translations';
import { useTrainingStore, type MasteryLevel } from '../store/useTrainingStore';
import { AnatomicalBodyMap } from './AnatomicalBodyMap';
import { BiomechanicsVisualizer } from './BiomechanicsVisualizer';

interface ExerciseGuideModalProps {
  exercise: Exercise;
  isSignedIn: boolean;
  onClose: () => void;
}

export const ExerciseGuideModal: React.FC<ExerciseGuideModalProps> = ({
  exercise: rawExercise,
  isSignedIn,
  onClose,
}) => {
  const [innerTab, setInnerTab] = useState<'form' | 'progressions' | 'log'>('form');
  const language = useTrainingStore((s) => s.language);
  const t = UI_COPY[language];
  const exercise = useMemo(() => getLocalizedExercise(rawExercise, language), [rawExercise, language]);

  const openExercise = useTrainingStore((s) => s.openExercise);
  const progressBySlug = useTrainingStore((s) => s.progressBySlug);
  const toggleFavorite = useTrainingStore((s) => s.toggleFavorite);
  const setMastery = useTrainingStore((s) => s.setMastery);
  const savePersonalNotes = useTrainingStore((s) => s.savePersonalNotes);
  const addExerciseToDraft = useTrainingStore((s) => s.addExerciseToDraft);
  const draftRoutineExercises = useTrainingStore((s) => s.draftRoutineExercises);
  const addWorkoutLog = useTrainingStore((s) => s.addWorkoutLog);
  const workoutLogs = useTrainingStore((s) => s.workoutLogs);

  const progress = progressBySlug[exercise.slug];
  const isFav = Boolean(progress?.isFavorite);
  const mastery: MasteryLevel = progress?.masteryLevel ?? 'learning';
  const inDraft = draftRoutineExercises.some((d) => d.exerciseSlug === exercise.slug);

  const [notesDraft, setNotesDraft] = useState(progress?.personalNotes ?? '');
  const [notesFeedback, setNotesFeedback] = useState<{ text: string; isError?: boolean } | null>(null);

  const [weightKg, setWeightKg] = useState('60');
  const [sets, setSets] = useState('3');
  const [reps, setReps] = useState('8');
  const [rpe, setRpe] = useState('8');
  const [logNotes, setLogNotes] = useState('');
  const [logFeedback, setLogFeedback] = useState<{ text: string; isError?: boolean } | null>(null);

  useEffect(() => {
    setNotesDraft(progress?.personalNotes ?? '');
    setNotesFeedback(null);
    setLogFeedback(null);
  }, [exercise.slug, progress?.personalNotes]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const chainExercises = useMemo(() => {
    return EXERCISES.filter((e) => e.chainId === exercise.chainId)
      .sort((a, b) => a.chainOrder - b.chainOrder)
      .map((e) => getLocalizedExercise(e, language));
  }, [exercise.chainId, language]);

  const recentLogsForExercise = useMemo(
    () => workoutLogs.filter((l) => l.exerciseSlug === exercise.slug).slice(0, 5),
    [workoutLogs, exercise.slug]
  );

  const primarySide: 'front' | 'back' = useMemo(() => {
    const first = exercise.primaryMuscles[0];
    if (!first) return 'front';
    return MUSCLE_METADATA[first].side === 'back' ? 'back' : 'front';
  }, [exercise.primaryMuscles]);

  const [miniSide, setMiniSide] = useState<'front' | 'back'>(primarySide);
  useEffect(() => {
    setMiniSide(primarySide);
  }, [primarySide, exercise.slug]);

  const regression = exercise.regressionSlug
    ? getLocalizedExercise(EXERCISE_MAP[exercise.regressionSlug], language)
    : undefined;
  const progression = exercise.progressionSlug
    ? getLocalizedExercise(EXERCISE_MAP[exercise.progressionSlug], language)
    : undefined;

  const handleQuickLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const status = await addWorkoutLog(
      {
        exerciseSlug: exercise.slug,
        weightKg: Math.max(0, Number(weightKg) || 0),
        sets: Math.max(1, Math.round(Number(sets) || 1)),
        reps: Math.max(1, Math.round(Number(reps) || 1)),
        rpe: Math.min(10, Math.max(1, Number(rpe) || 8)),
        notes: logNotes.trim(),
      },
      isSignedIn
    );
    if (status === 'error') {
      setLogFeedback({ text: t.errors.logWorkoutFailed, isError: true });
      setTimeout(() => setLogFeedback(null), 4000);
      return;
    }
    setLogNotes('');
    setLogFeedback({
      text: status === 'queued' ? t.modal.savedOffline : t.modal.savedToLog,
    });
    setTimeout(() => setLogFeedback(null), 3000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/75 backdrop-blur-xs md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exercise-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-5xl max-h-[92vh] md:max-h-[88vh] flex flex-col rounded-t-3xl md:rounded-2xl border border-black/10 dark:border-white/10 bg-[#F7F8FA] dark:bg-[#0E1217] text-[#111419] dark:text-[#F2F4F7] shadow-2xl overflow-hidden">
        {/* Mobile grab handle */}
        <div className="md:hidden pt-2.5 pb-1 flex justify-center">
          <div className="h-1 w-10 rounded-full bg-slate-400/40" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-black/[0.08] dark:border-white/[0.08] px-5 sm:px-7 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span>{t.equipment[exercise.equipment]}</span>
              <span aria-hidden="true">·</span>
              <span>{t.difficulty[exercise.difficulty]}</span>
              <span aria-hidden="true">·</span>
              <span>{t.mechanics[exercise.mechanics]}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-[#F95738]">
                {t.modal.tempo} {exercise.tempo}
              </span>
            </div>
            <h2
              id="exercise-modal-title"
              className="mt-1 font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#111419] dark:text-white"
            >
              {exercise.name}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => toggleFavorite(exercise.slug, isSignedIn)}
              aria-label={isFav ? t.card.unsaveAria : t.card.saveAria}
              className={`inline-flex items-center justify-center h-10 w-10 rounded-lg border transition-colors ${
                isFav
                  ? 'border-[#F95738]/50 bg-[#F95738]/15 text-[#F95738]'
                  : 'border-black/10 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:text-[#111419] dark:hover:text-white'
              }`}
            >
              <Bookmark className="h-4 w-4" fill={isFav ? 'currentColor' : 'none'} />
            </button>

            <button
              type="button"
              onClick={() =>
                addExerciseToDraft(exercise.slug, exercise.recommendedReps, exercise.restSeconds)
              }
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                inDraft
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                  : 'bg-[#F95738] text-white hover:bg-[#e1492c]'
              }`}
            >
              {inDraft ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              {inDraft ? t.modal.inRoutineDraft : t.modal.addToRoutine}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.modal.closeGuideAria}
              className="inline-flex items-center justify-center h-10 w-10 rounded-lg border border-black/10 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:text-[#111419] dark:hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Two-Zone Content */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            {/* Left Stage: Interactive Kinematic Visualizer + Target Anatomy */}
            <div className="lg:col-span-6 space-y-5">
              <BiomechanicsVisualizer exercise={exercise} />

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center rounded-xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#131820] p-4">
                <div className="sm:col-span-5 flex flex-col items-center">
                  <AnatomicalBodyMap
                    side={miniSide}
                    onSideChange={setMiniSide}
                    primaryMuscles={exercise.primaryMuscles}
                    secondaryMuscles={exercise.secondaryMuscles}
                    compact
                    showSideToggle={false}
                  />
                  <button
                    type="button"
                    onClick={() => setMiniSide((s) => (s === 'front' ? 'back' : 'front'))}
                    className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#F95738] transition-colors"
                  >
                    {miniSide === 'front' ? t.modal.flipToPosterior : t.modal.flipToAnterior}
                  </button>
                </div>

                <div className="sm:col-span-7 space-y-3.5 text-sm">
                  <div>
                    <p className="text-xs font-medium text-[#F95738]">{t.modal.primaryActivation}</p>
                    <p className="mt-0.5 font-medium text-[#111419] dark:text-white">
                      {exercise.primaryMuscles.map((m) => t.muscles[m]).join(', ')}
                    </p>
                  </div>

                  {exercise.secondaryMuscles.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
                        {t.modal.synergistSupport}
                      </p>
                      <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                        {exercise.secondaryMuscles.map((m) => t.muscles[m]).join(', ')}
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-black/[0.06] dark:border-white/[0.07]">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{t.modal.targetReps}</p>
                      <p className="font-mono tabular-nums text-sm font-medium mt-0.5">
                        {exercise.recommendedReps}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{t.modal.restWindow}</p>
                      <p className="font-mono tabular-nums text-sm font-medium mt-0.5">
                        {exercise.restSeconds}s
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Control & Concept Deck */}
            <div className="lg:col-span-6 space-y-5">
              <div className="flex items-center gap-1 rounded-lg bg-black/[0.04] dark:bg-white/[0.04] p-1 border border-black/[0.06] dark:border-white/[0.07]">
                {(
                  [
                    ['form', t.modal.tabs.form],
                    ['progressions', t.modal.tabs.progressions],
                    ['log', t.modal.tabs.log],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setInnerTab(key)}
                    className={`flex-1 px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[38px] ${
                      innerTab === key
                        ? 'bg-white dark:bg-[#1B222D] text-[#111419] dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-[#111419] dark:hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {innerTab === 'form' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="font-display text-base font-semibold">{t.modal.executionSequence}</h3>
                    <ol className="mt-3 space-y-3">
                      {exercise.formSteps.map((step, index) => (
                        <li key={index} className="flex items-start gap-3 text-sm leading-relaxed">
                          <span className="font-mono tabular-nums text-xs font-semibold text-[#F95738] pt-0.5 shrink-0">
                            {String(index + 1).padStart(2, '0')}.
                          </span>
                          <span className="text-slate-700 dark:text-slate-300">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="border-t border-black/[0.07] dark:border-white/[0.07] pt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <h4 className="font-display text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {t.modal.breathingCadence}
                      </h4>
                      <p className="mt-1.5 text-slate-700 dark:text-slate-300 leading-relaxed">
                        {exercise.breathing}
                      </p>
                    </div>
                    <div>
                      <h4 className="font-display text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {t.modal.biomechanicalNote}
                      </h4>
                      <p className="mt-1.5 text-slate-700 dark:text-slate-300 leading-relaxed">
                        {exercise.biomechanicsNote}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-black/[0.07] dark:border-white/[0.07] pt-5">
                    <h3 className="font-display text-base font-semibold">{t.modal.commonFaults}</h3>
                    <div className="mt-3 space-y-3">
                      {exercise.commonMistakes.map((item, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl border border-black/[0.07] dark:border-white/[0.07] bg-white dark:bg-[#131820] p-3.5 text-sm"
                        >
                          <p className="font-medium text-rose-600 dark:text-rose-400">
                            {t.modal.faultPrefix} {item.mistake}
                          </p>
                          <p className="mt-1 text-slate-700 dark:text-slate-300">
                            {t.modal.correctionPrefix} {item.correction}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {innerTab === 'progressions' && (
                <div className="space-y-5">
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {t.modal.progressionsIntro}
                  </p>

                  <div className="space-y-2.5">
                    {chainExercises.map((node, idx) => {
                      const isCurrent = node.slug === exercise.slug;
                      return (
                        <button
                          key={node.slug}
                          type="button"
                          onClick={() => openExercise(node.slug)}
                          className={`w-full text-left rounded-xl border p-4 transition-colors flex items-center justify-between gap-4 ${
                            isCurrent
                              ? 'border-[#F95738]/60 bg-[#F95738]/10'
                              : 'border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#131820] hover:border-[#F95738]/40'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <span className="font-mono tabular-nums text-[#F95738]">
                                {t.modal.step} {idx + 1}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{t.difficulty[node.difficulty]}</span>
                              <span aria-hidden="true">·</span>
                              <span>{t.equipment[node.equipment]}</span>
                            </div>
                            <p className="mt-0.5 font-display text-sm font-semibold text-[#111419] dark:text-white truncate">
                              {node.name}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                              {node.tagline}
                            </p>
                          </div>
                          <span className="text-xs font-medium text-[#F95738] whitespace-nowrap shrink-0">
                            {isCurrent ? t.modal.current : t.modal.inspect}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {regression && (
                      <button
                        type="button"
                        onClick={() => openExercise(regression.slug)}
                        className="flex items-center gap-2.5 rounded-xl border border-black/[0.08] dark:border-white/[0.08] p-3.5 text-left hover:border-[#F95738]/40 transition-colors"
                      >
                        <ArrowLeft className="h-4 w-4 text-slate-400 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {t.modal.easierRegression}
                          </p>
                          <p className="text-sm font-medium truncate">{regression.name}</p>
                        </div>
                      </button>
                    )}
                    {progression && (
                      <button
                        type="button"
                        onClick={() => openExercise(progression.slug)}
                        className="flex items-center justify-between gap-2.5 rounded-xl border border-black/[0.08] dark:border-white/[0.08] p-3.5 text-left hover:border-[#F95738]/40 transition-colors"
                      >
                        <div className="min-w-0">
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {t.modal.nextProgression}
                          </p>
                          <p className="text-sm font-medium truncate">{progression.name}</p>
                        </div>
                        <ArrowRight className="h-4 w-4 text-[#F95738] shrink-0" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {innerTab === 'log' && (
                <div className="space-y-6">
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                      {t.modal.masteryHeading}
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {(['learning', 'proficient', 'mastered'] as const).map((level) => (
                        <button
                          key={level}
                          type="button"
                          onClick={() => setMastery(exercise.slug, level, isSignedIn)}
                          className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors min-h-[40px] ${
                            mastery === level
                              ? 'border-[#F95738] bg-[#F95738]/15 text-[#F95738]'
                              : 'border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#131820] text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {t.mastery[level]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <form
                    onSubmit={handleQuickLogSubmit}
                    className="rounded-xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#131820] p-4 space-y-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-semibold">{t.modal.logWorkingSets}</h3>
                      {logFeedback && (
                        <span
                          className={`text-xs font-medium ${
                            logFeedback.isError
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-emerald-600 dark:text-emerald-400'
                          }`}
                        >
                          {logFeedback.text}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <label className="block">
                        <span className="text-xs text-slate-500 dark:text-slate-400">{t.modal.loadKg}</span>
                        <input
                          type="number"
                          min="0"
                          step="0.5"
                          value={weightKg}
                          onChange={(e) => setWeightKg(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-black/10 dark:border-white/10 bg-[#F7F8FA] dark:bg-[#0D1117] px-2.5 py-2 font-mono tabular-nums text-sm outline-none focus:border-[#F95738]"
                        />
                      </label>
                      <label className="block">
                        <span className="text-xs text-slate-500 dark:text-slate-400">{t.modal.sets}</span>
                        <input
                          type="number"
                          min="1"
                          max="30"
                          value={sets}
                          onChange={(e) => setSets(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-black/10 dark:border-white/10 bg-[#F7F8FA] dark:bg-[#0D1117] px-2.5 py-2 font-mono tabular-nums text-sm outline-none focus:border-[#F95738]"
                        />
                      </label>
                      <label className="block">
                        <span className="text-xs text-slate-500 dark:text-slate-400">{t.modal.reps}</span>
                        <input
                          type="number"
                          min="1"
                          max="200"
                          value={reps}
                          onChange={(e) => setReps(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-black/10 dark:border-white/10 bg-[#F7F8FA] dark:bg-[#0D1117] px-2.5 py-2 font-mono tabular-nums text-sm outline-none focus:border-[#F95738]"
                        />
                      </label>
                      <label className="block">
                        <span className="text-xs text-slate-500 dark:text-slate-400">{t.modal.rpe}</span>
                        <input
                          type="number"
                          min="1"
                          max="10"
                          step="0.5"
                          value={rpe}
                          onChange={(e) => setRpe(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-black/10 dark:border-white/10 bg-[#F7F8FA] dark:bg-[#0D1117] px-2.5 py-2 font-mono tabular-nums text-sm outline-none focus:border-[#F95738]"
                        />
                      </label>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        maxLength={400}
                        placeholder={t.modal.optionalNotePlaceholder}
                        value={logNotes}
                        onChange={(e) => setLogNotes(e.target.value)}
                        className="flex-1 rounded-lg border border-black/10 dark:border-white/10 bg-[#F7F8FA] dark:bg-[#0D1117] px-3 py-2 text-sm outline-none focus:border-[#F95738]"
                      />
                      <button
                        type="submit"
                        className="rounded-lg bg-[#F95738] px-4 py-2 text-xs font-medium text-white hover:bg-[#e1492c] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
                      >
                        {t.modal.recordSet}
                      </button>
                    </div>
                  </form>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="personal-cue-notes" className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {t.modal.personalCues}
                      </label>
                      {notesFeedback && (
                        <span
                          className={`text-xs ${
                            notesFeedback.isError
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-emerald-600 dark:text-emerald-400'
                          }`}
                        >
                          {notesFeedback.text}
                        </span>
                      )}
                    </div>
                    <textarea
                      id="personal-cue-notes"
                      rows={3}
                      maxLength={1000}
                      value={notesDraft}
                      onChange={(e) => setNotesDraft(e.target.value)}
                      placeholder={t.modal.cuesPlaceholder}
                      className="w-full rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#131820] px-3.5 py-2.5 text-sm outline-none focus:border-[#F95738]"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        const status = await savePersonalNotes(exercise.slug, notesDraft, isSignedIn);
                        if (status === 'error') {
                          setNotesFeedback({ text: t.errors.notesFailed, isError: true });
                          setTimeout(() => setNotesFeedback(null), 3500);
                          return;
                        }
                        setNotesFeedback({
                          text: status === 'queued' ? t.modal.savedOffline : t.modal.saved,
                        });
                        setTimeout(() => setNotesFeedback(null), 2500);
                      }}
                      className="rounded-lg border border-black/10 dark:border-white/10 bg-white dark:bg-[#131820] px-4 py-2 text-xs font-medium hover:border-[#F95738]/50 transition-colors min-h-[38px]"
                    >
                      {t.modal.saveCueNotes}
                    </button>
                  </div>

                  {recentLogsForExercise.length > 0 && (
                    <div className="border-t border-black/[0.07] dark:border-white/[0.07] pt-4">
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                        {t.modal.recentEntries}
                      </p>
                      <div className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
                        {recentLogsForExercise.map((item) => (
                          <div key={item.id} className="py-2 flex items-center justify-between gap-3 text-xs">
                            <span className="font-mono tabular-nums font-medium">
                              {item.weightKg} kg × {item.sets}×{item.reps} · RPE {item.rpe}
                            </span>
                            <span className="text-slate-500 dark:text-slate-400">
                              {new Date(item.loggedAt).toLocaleDateString(
                                language === 'es' ? 'es-ES' : 'en-US'
                              )}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
