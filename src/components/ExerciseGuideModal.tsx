import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { motion } from 'motion/react';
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
import { AddToCardIcon, EquipmentIcon, InCardIcon, RibbonIcon } from './icons';
import { KinematicFigure } from './KinematicFigure';
import { MasteryStamp } from './MasteryStamp';
import { Segmented, buttonClass, cx, fieldClass } from './ui';

// Remembered so the plate can unfold from whatever was clicked.
let lastPointer: { x: number; y: number } | null = null;
if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', (e) => (lastPointer = { x: e.clientX, y: e.clientY }), true);
}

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
  const [origin] = useState(() =>
    lastPointer
      ? `${(lastPointer.x / window.innerWidth) * 100}% ${(lastPointer.y / window.innerHeight) * 100}%`
      : '50% 50%'
  );
  const [selectedTab, setInnerTab] = useState<'form' | 'progressions' | 'log'>('form');
  const language = useTrainingStore((s) => s.language);
  const t = UI_COPY[language];
  const exercise = useMemo(() => getLocalizedExercise(rawExercise, language), [rawExercise, language]);
  // Exercises outside a progression ladder have no progressions tab
  const innerTab = selectedTab === 'progressions' && !exercise.chainId ? 'form' : selectedTab;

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
      .sort((a, b) => (a.chainOrder ?? 0) - (b.chainOrder ?? 0))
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
    <motion.div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/65 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exercise-modal-title"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        style={{ transformOrigin: origin }}
        initial={{ scale: 0.9, y: 24 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.96, y: 16 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-5xl max-h-[92dvh] md:max-h-[90dvh] flex flex-col border border-rule-strong bg-paper text-ink shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-rule-strong px-4 sm:px-7 py-3 sm:py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 label-caps">
              <span className="inline-flex items-center gap-1.5">
                <EquipmentIcon type={exercise.equipment} className="h-4 w-4" />
                {t.equipment[exercise.equipment]}
              </span>
              <span>{t.difficulty[exercise.difficulty]}</span>
              <span>{t.mechanics[exercise.mechanics]}</span>
              <span className="text-accent tabular-nums">
                {t.modal.tempo} {exercise.tempo}
              </span>
            </div>
            <h2
              id="exercise-modal-title"
              className="mt-1 font-display text-2xl sm:text-3xl font-medium tracking-tight leading-tight"
            >
              {exercise.name}
            </h2>
            <p className="font-display italic text-sm text-ink-faint">
              {exercise.primaryMuscles.map((m) => MUSCLE_METADATA[m].latinName).join(', ')}
            </p>
          </div>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => toggleFavorite(exercise.slug, isSignedIn)}
              aria-label={isFav ? t.card.unsaveAria : t.card.saveAria}
              aria-pressed={isFav}
              className={buttonClass('icon', isFav ? '!text-accent' : undefined)}
            >
              <RibbonIcon className="h-5 w-5" filled={isFav} />
            </button>

            <button
              type="button"
              onClick={() =>
                addExerciseToDraft(exercise.slug, exercise.recommendedReps, exercise.restSeconds)
              }
              className={buttonClass(inDraft ? 'outline' : 'primary', '!hidden sm:!inline-flex')}
            >
              {inDraft ? <InCardIcon className="h-4 w-4" /> : <AddToCardIcon className="h-4 w-4" />}
              {inDraft ? t.modal.inRoutineDraft : t.modal.addToRoutine}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.modal.closeGuideAria}
              className={buttonClass('icon', 'border border-rule')}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 sm:px-7 py-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            {/* Moving figure + target anatomy */}
            <div className="lg:col-span-6 space-y-5 min-w-0">
              <BiomechanicsVisualizer exercise={exercise} />

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center border-y border-rule py-4">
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
                    className={buttonClass('text', 'mt-2')}
                  >
                    {miniSide === 'front' ? t.modal.flipToPosterior : t.modal.flipToAnterior}
                  </button>
                </div>

                <div className="sm:col-span-7 space-y-3.5 text-sm">
                  <div className="border-l-[3px] border-accent pl-3">
                    <p className="label-caps !text-accent">{t.modal.primaryActivation}</p>
                    <p className="mt-1 font-display text-lg leading-snug">
                      {exercise.primaryMuscles.map((m) => t.muscles[m]).join(', ')}
                    </p>
                  </div>

                  {exercise.secondaryMuscles.length > 0 && (
                    <div className="border-l-[3px] border-ochre pl-3">
                      <p className="label-caps !text-ochre">{t.modal.synergistSupport}</p>
                      <p className="mt-1 text-ink-soft">
                        {exercise.secondaryMuscles.map((m) => t.muscles[m]).join(', ')}
                      </p>
                    </div>
                  )}

                  <dl className="grid grid-cols-2 gap-3 pt-3 border-t border-rule">
                    <div>
                      <dt className="label-caps">{t.modal.targetReps}</dt>
                      <dd className="font-display tabular-nums text-2xl mt-1">{exercise.recommendedReps}</dd>
                    </div>
                    <div>
                      <dt className="label-caps">{t.modal.restWindow}</dt>
                      <dd className="font-display tabular-nums text-2xl mt-1">{exercise.restSeconds}s</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>

            {/* Notes column */}
            <div className="lg:col-span-6 space-y-5 min-w-0">
              <div className="flex gap-5 border-b border-rule-strong" role="group">
                {(
                  [
                    ['form', t.modal.tabs.form],
                    ['progressions', t.modal.tabs.progressions],
                    ['log', t.modal.tabs.log],
                  ] as const
                )
                  .filter(([key]) => key !== 'progressions' || exercise.chainId)
                  .map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={innerTab === key}
                    onClick={() => setInnerTab(key)}
                    className={cx(
                      'relative pb-2 min-h-[38px] text-sm font-medium whitespace-nowrap transition-colors',
                      innerTab === key ? 'text-ink' : 'text-ink-faint hover:text-ink'
                    )}
                  >
                    {label}
                    {innerTab === key && (
                      <motion.span layoutId="guide-tab" className="absolute inset-x-0 -bottom-px h-[3px] bg-accent" />
                    )}
                  </button>
                ))}
              </div>

              {innerTab === 'form' && (
                <div className="space-y-7">
                  <div>
                    <h3 className="font-display text-xl font-medium">{t.modal.executionSequence}</h3>
                    {/* Numbered annotations joined by a leader line */}
                    <ol className="mt-4">
                      {exercise.formSteps.map((step, index) => (
                        <motion.li
                          key={`${exercise.slug}-${index}`}
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.15 + index * 0.07 }}
                          className="relative flex items-start gap-3 pb-4 last:pb-0 text-sm leading-relaxed"
                        >
                          {index < exercise.formSteps.length - 1 && (
                            <span aria-hidden="true" className="absolute left-3 top-6 bottom-0 w-px bg-rule-strong" />
                          )}
                          <span className="h-6 w-6 shrink-0 rounded-full border border-rule-strong flex items-center justify-center font-display italic text-xs text-accent">
                            {index + 1}
                          </span>
                          <span className="text-ink-soft pt-px">{step}</span>
                        </motion.li>
                      ))}
                    </ol>
                  </div>

                  <div className="border-t border-rule pt-5 grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
                    <div>
                      <h4 className="label-caps">{t.modal.breathingCadence}</h4>
                      <p className="mt-2 text-ink-soft leading-relaxed">{exercise.breathing}</p>
                    </div>
                    <div>
                      <h4 className="label-caps">{t.modal.biomechanicalNote}</h4>
                      <p className="mt-2 font-display italic text-base text-ink-soft leading-relaxed">
                        {exercise.biomechanicsNote}
                      </p>
                    </div>
                  </div>

                  {/* Errata: the fault struck through, the correction beneath */}
                  <div className="border-t border-rule pt-5">
                    <h3 className="font-display text-xl font-medium">{t.modal.commonFaults}</h3>
                    <dl className="mt-3 divide-y divide-rule text-sm">
                      {exercise.commonMistakes.map((item, idx) => (
                        <div key={idx} className="py-3">
                          <dt className="text-ink-faint line-through decoration-danger decoration-[1.5px]">
                            <span className="sr-only">{t.modal.faultPrefix} </span>
                            {item.mistake}
                          </dt>
                          <dd className="mt-1.5 flex gap-2 text-ink">
                            <span aria-hidden="true" className="text-accent font-semibold">→</span>
                            <span>
                              <span className="sr-only">{t.modal.correctionPrefix} </span>
                              {item.correction}
                            </span>
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              )}

              {innerTab === 'progressions' && exercise.chainId && (
                <div className="space-y-5">
                  <p className="text-sm text-ink-soft leading-relaxed">{t.modal.progressionsIntro}</p>

                  <ol className="border-t border-rule">
                    {chainExercises.map((node, idx) => {
                      const isCurrent = node.slug === exercise.slug;
                      return (
                        <li key={node.slug} className="border-b border-rule">
                          <button
                            type="button"
                            aria-current={isCurrent ? 'step' : undefined}
                            onClick={() => openExercise(node.slug)}
                            className={cx(
                              'w-full text-left py-3 px-2 flex items-center gap-3 transition-colors',
                              isCurrent ? 'bg-accent/10' : 'hover:bg-ink/[0.05]'
                            )}
                          >
                            <KinematicFigure exercise={node} className="w-16 h-14 shrink-0" />
                            <span className="min-w-0 flex-1">
                              <span className="block label-caps">
                                {t.modal.step} {idx + 1} · {t.difficulty[node.difficulty]}
                              </span>
                              <span className="block font-display text-base truncate">{node.name}</span>
                              <span className="block text-xs text-ink-faint truncate">{node.tagline}</span>
                            </span>
                            <span className="text-xs font-semibold text-accent whitespace-nowrap shrink-0">
                              {isCurrent ? t.modal.current : t.modal.inspect}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ol>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {regression && (
                      <button
                        type="button"
                        onClick={() => openExercise(regression.slug)}
                        className="flex items-center gap-2.5 border border-rule p-3 text-left hover:border-rule-strong transition-colors"
                      >
                        <ArrowLeft className="h-4 w-4 text-ink-faint shrink-0" />
                        <span className="min-w-0">
                          <span className="block label-caps">{t.modal.easierRegression}</span>
                          <span className="block text-sm font-medium truncate mt-1">{regression.name}</span>
                        </span>
                      </button>
                    )}
                    {progression && (
                      <button
                        type="button"
                        onClick={() => openExercise(progression.slug)}
                        className="flex items-center justify-between gap-2.5 border border-rule p-3 text-left hover:border-rule-strong transition-colors sm:col-start-2"
                      >
                        <span className="min-w-0">
                          <span className="block label-caps">{t.modal.nextProgression}</span>
                          <span className="block text-sm font-medium truncate mt-1">{progression.name}</span>
                        </span>
                        <ArrowRight className="h-4 w-4 text-accent shrink-0" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {innerTab === 'log' && (
                <div className="space-y-6">
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-2 min-h-[48px]">
                      <p className="label-caps">{t.modal.masteryHeading}</p>
                      {mastery === 'mastered' && <MasteryStamp label={t.mastery.mastered} />}
                    </div>
                    <Segmented
                      className="w-full"
                      value={mastery}
                      onChange={(level) => setMastery(exercise.slug, level, isSignedIn)}
                      options={(['learning', 'proficient', 'mastered'] as const).map((level) => ({
                        value: level,
                        label: t.mastery[level],
                      }))}
                    />
                  </div>

                  <form
                    onSubmit={handleQuickLogSubmit}
                    className="border border-rule-strong bg-sheet p-4 space-y-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-lg font-medium">{t.modal.logWorkingSets}</h3>
                      {logFeedback && (
                        <span
                          role="status"
                          className={`text-xs font-semibold ${logFeedback.isError ? 'text-danger' : 'text-ok'}`}
                        >
                          {logFeedback.text}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <label className="block">
                        <span className="label-caps">{t.modal.loadKg}</span>
                        <input
                          type="number"
                          min="0"
                          step="0.5"
                          value={weightKg}
                          onChange={(e) => setWeightKg(e.target.value)}
                          className={cx(fieldClass, 'font-mono tabular-nums')}
                        />
                      </label>
                      <label className="block">
                        <span className="label-caps">{t.modal.sets}</span>
                        <input
                          type="number"
                          min="1"
                          max="30"
                          value={sets}
                          onChange={(e) => setSets(e.target.value)}
                          className={cx(fieldClass, 'font-mono tabular-nums')}
                        />
                      </label>
                      <label className="block">
                        <span className="label-caps">{t.modal.reps}</span>
                        <input
                          type="number"
                          min="1"
                          max="200"
                          value={reps}
                          onChange={(e) => setReps(e.target.value)}
                          className={cx(fieldClass, 'font-mono tabular-nums')}
                        />
                      </label>
                      <label className="block">
                        <span className="label-caps">{t.modal.rpe}</span>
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

                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        maxLength={400}
                        placeholder={t.modal.optionalNotePlaceholder}
                        value={logNotes}
                        onChange={(e) => setLogNotes(e.target.value)}
                        className={cx(fieldClass, 'flex-1')}
                      />
                      <button
                        type="submit"
                        className={buttonClass('primary')}
                      >
                        {t.modal.recordSet}
                      </button>
                    </div>
                  </form>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="personal-cue-notes" className="label-caps">
                        {t.modal.personalCues}
                      </label>
                      {notesFeedback && (
                        <span
                          role="status"
                          className={`text-xs ${notesFeedback.isError ? 'text-danger' : 'text-ok'}`}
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
                      className="ruled w-full bg-transparent border border-rule px-3 text-sm leading-8 outline-none focus:border-accent"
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
                      className={buttonClass('outline')}
                    >
                      {t.modal.saveCueNotes}
                    </button>
                  </div>

                  {recentLogsForExercise.length > 0 && (
                    <div className="border-t border-rule pt-4">
                      <p className="label-caps mb-2">
                        {t.modal.recentEntries}
                      </p>
                      <div className="divide-y divide-rule">
                        {recentLogsForExercise.map((item) => (
                          <div key={item.id} className="py-2 flex items-center justify-between gap-3 text-xs">
                            <span className="font-mono tabular-nums font-medium">
                              {item.weightKg} kg × {item.sets}×{item.reps} · RPE {item.rpe}
                            </span>
                            <span className="text-ink-faint">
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
      </motion.div>
    </motion.div>
  );
};
