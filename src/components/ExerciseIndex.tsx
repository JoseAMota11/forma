import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { EXERCISES, MUSCLE_METADATA, type Exercise } from '../data/exercises';
import { UI_COPY } from '../i18n/translations';
import { useTrainingStore } from '../store/useTrainingStore';
import { AddToCardIcon, EquipmentIcon, InCardIcon, RibbonIcon } from './icons';
import { FigureThumb } from './KinematicFigure';
import { buttonClass, cx } from './ui';

/** Each exercise keeps its catalogue number however the list is filtered. */
const CATALOGUE_NUMBER = new Map(EXERCISES.map((ex, i) => [ex.slug, String(i + 1).padStart(2, '0')]));

const IndexEntry = React.forwardRef<HTMLLIElement, { exercise: Exercise; isSignedIn: boolean }>(
  function IndexEntry({ exercise: ex, isSignedIn }, ref) {
    const language = useTrainingStore((s) => s.language);
    const openExercise = useTrainingStore((s) => s.openExercise);
    const isFav = useTrainingStore((s) => Boolean(s.progressBySlug[ex.slug]?.isFavorite));
    const toggleFavorite = useTrainingStore((s) => s.toggleFavorite);
    const inDraft = useTrainingStore((s) => s.draftRoutineExercises.some((d) => d.exerciseSlug === ex.slug));
    const addExerciseToDraft = useTrainingStore((s) => s.addExerciseToDraft);
    const t = UI_COPY[language];
    const [active, setActive] = useState(false);

    return (
      <motion.li
        ref={ref}
        layout="position"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onMouseEnter={() => setActive(true)}
        onMouseLeave={() => setActive(false)}
        onFocus={() => setActive(true)}
        onBlur={() => setActive(false)}
        className="group relative flex gap-3 sm:gap-4 py-4 border-b border-rule"
      >
        <span
          aria-hidden="true"
          className="absolute left-0 -bottom-px h-px w-0 bg-accent transition-[width] duration-500 group-hover:w-full group-focus-within:w-full"
        />
        <span className="hidden sm:block w-6 shrink-0 pt-1 font-mono tabular-nums text-xs text-ink-faint">
          {CATALOGUE_NUMBER.get(ex.slug)}
        </span>

        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={() => openExercise(ex.slug)}
          className="shrink-0 self-start w-[84px] h-[76px] sm:w-[120px] sm:h-[106px] border border-rule bg-sheet group-hover:border-rule-strong transition-colors"
        >
          <FigureThumb exercise={ex} playing={active} className="w-full h-full" />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <button type="button" onClick={() => openExercise(ex.slug)} className="text-left min-w-0">
              <h3 className="font-display text-lg sm:text-xl leading-tight font-medium group-hover:text-accent transition-colors">
                {ex.name}
              </h3>
              <p className="mt-0.5 font-display italic text-sm text-ink-faint">
                {ex.primaryMuscles.map((m) => MUSCLE_METADATA[m].latinName).join(', ')}
              </p>
            </button>

            <div className="flex items-center shrink-0 -mt-1.5">
              <button
                type="button"
                onClick={() => toggleFavorite(ex.slug, isSignedIn)}
                aria-label={isFav ? t.card.unsaveAria : t.card.saveAria}
                aria-pressed={isFav}
                className={buttonClass('icon', isFav ? '!text-accent' : undefined)}
              >
                <motion.span key={String(isFav)} initial={{ scale: isFav ? 1.5 : 1 }} animate={{ scale: 1 }}>
                  <RibbonIcon className="h-5 w-5" filled={isFav} />
                </motion.span>
              </button>
              <button
                type="button"
                onClick={() => addExerciseToDraft(ex.slug, ex.recommendedReps, ex.restSeconds)}
                aria-label={`${t.modal.addToRoutine}: ${ex.name}`}
                title={inDraft ? t.card.added : t.modal.addToRoutine}
                className={buttonClass('icon', inDraft ? '!text-ok' : undefined)}
              >
                {inDraft ? <InCardIcon className="h-5 w-5" /> : <AddToCardIcon className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <p className="mt-1.5 hidden sm:block text-sm text-ink-soft line-clamp-1">{ex.tagline}</p>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-soft">
            <span className="inline-flex items-center gap-1.5">
              <EquipmentIcon type={ex.equipment} className="h-4 w-4" />
              {t.equipment[ex.equipment]}
            </span>
            <span className={cx(ex.difficulty === 'Advanced' && 'text-accent')}>{t.difficulty[ex.difficulty]}</span>
            <span>{t.mechanics[ex.mechanics]}</span>
            <span className="font-mono tabular-nums text-ink-faint">
              {ex.tempo} · {ex.recommendedReps} {t.card.reps}
            </span>
          </div>
        </div>
      </motion.li>
    );
  }
);

export const ExerciseIndex: React.FC<{ exercises: Exercise[]; isSignedIn: boolean }> = ({
  exercises,
  isSignedIn,
}) => (
  <ol className="relative border-t border-rule-strong">
    <AnimatePresence initial={false} mode="popLayout">
      {exercises.map((ex) => (
        <IndexEntry key={ex.slug} exercise={ex} isSignedIn={isSignedIn} />
      ))}
    </AnimatePresence>
  </ol>
);
