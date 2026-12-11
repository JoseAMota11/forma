import React, { useState } from 'react';
import { motion } from 'motion/react';
import { EXERCISES, PROGRESSION_CHAINS, type Exercise } from '../data/exercises';
import { getLocalizedExercise } from '../i18n/exercisesEs';
import { UI_COPY } from '../i18n/translations';
import { useTrainingStore } from '../store/useTrainingStore';
import { FigureThumb } from './KinematicFigure';
import { MasteryStamp } from './MasteryStamp';
import { PlateHeader } from './ui';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

const Stage: React.FC<{ exercise: Exercise; level: number; last: boolean }> = ({ exercise: ex, level, last }) => {
  const openExercise = useTrainingStore((s) => s.openExercise);
  const isMastered = useTrainingStore((s) => s.progressBySlug[ex.slug]?.masteryLevel === 'mastered');
  const language = useTrainingStore((s) => s.language);
  const t = UI_COPY[language];
  const [active, setActive] = useState(false);

  return (
    <li className="relative flex md:block">
      {/* The line of descent: vertical on phones, horizontal on wider screens */}
      {!last && (
        <motion.span
          aria-hidden="true"
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: level * 0.18 }}
          className="absolute bg-rule-strong left-[11px] top-6 bottom-0 w-px md:left-6 md:-right-4 md:top-[11px] md:bottom-auto md:w-auto md:h-px origin-top-left"
        />
      )}
      <span
        aria-hidden="true"
        className={`relative z-10 h-6 w-6 shrink-0 rounded-full border flex items-center justify-center font-display italic text-xs ${
          isMastered ? 'bg-accent border-accent text-accent-ink' : 'bg-paper border-rule-strong'
        }`}
      >
        {level + 1}
      </span>

      <button
        type="button"
        onClick={() => openExercise(ex.slug)}
        onMouseEnter={() => setActive(true)}
        onMouseLeave={() => setActive(false)}
        onFocus={() => setActive(true)}
        onBlur={() => setActive(false)}
        className="group relative flex-1 text-left ml-3 md:ml-0 md:mt-3 pb-6 md:pb-0 w-full min-w-0"
      >
        <span className="block border border-rule bg-sheet group-hover:border-rule-strong transition-colors">
          <FigureThumb exercise={ex} playing={active} className="w-full aspect-[4/3]" />
        </span>
        {isMastered && <MasteryStamp label={t.mastery.mastered} className="absolute right-2 top-2 bg-sheet" />}
        <span className="mt-2 block label-caps">
          {t.progressions.level} {level + 1} · {t.difficulty[ex.difficulty]}
        </span>
        <h3 className="mt-1 font-display text-lg leading-tight font-medium group-hover:text-accent transition-colors">
          {ex.name}
        </h3>
        <span className="mt-1 block text-xs text-ink-soft leading-relaxed line-clamp-2">{ex.biomechanicsNote}</span>
        <span className="mt-1.5 block text-xs text-ink-faint">
          {t.equipment[ex.equipment]} · {ex.primaryMuscles.map((m) => t.muscles[m]).join(', ')}
        </span>
      </button>
    </li>
  );
};

export const ProgressionsExplorer: React.FC = () => {
  const language = useTrainingStore((s) => s.language);
  const t = UI_COPY[language];

  return (
    <section className="space-y-10">
      <PlateHeader
        numeral="II"
        plateLabel={t.hero.plate}
        title={t.progressions.title}
        subtitle={t.progressions.subtitle}
      />

      <div className="space-y-12">
        {PROGRESSION_CHAINS.map((chain, chainIndex) => {
          const chainCopy = t.chains[chain.id] ?? chain;
          const steps = EXERCISES.filter((ex) => ex.chainId === chain.id)
            .sort((a, b) => (a.chainOrder ?? 0) - (b.chainOrder ?? 0))
            .map((ex) => getLocalizedExercise(ex, language));

          return (
            <div key={chain.id} className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-rule pb-3">
                <div>
                  <h2 className="font-display text-2xl font-medium">
                    <span className="italic text-accent mr-2">{ROMAN[chainIndex]}.</span>
                    {chainCopy.title}
                  </h2>
                  <p className="mt-1 text-sm text-ink-soft max-w-2xl">{chainCopy.description}</p>
                </div>
                <span className="label-caps whitespace-nowrap shrink-0">{chainCopy.patternLabel}</span>
              </div>

              <ol className="grid grid-cols-1 md:grid-cols-none md:grid-flow-col md:auto-cols-fr md:gap-4">
                {steps.map((ex, idx) => (
                  <Stage key={ex.slug} exercise={ex} level={idx} last={idx === steps.length - 1} />
                ))}
              </ol>
            </div>
          );
        })}
      </div>
    </section>
  );
};
