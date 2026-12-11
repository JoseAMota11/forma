import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { EXERCISES, PROGRESSION_CHAINS } from '../data/exercises';
import { getLocalizedExercise } from '../i18n/exercisesEs';
import { UI_COPY } from '../i18n/translations';
import { useTrainingStore } from '../store/useTrainingStore';

export const ProgressionsExplorer: React.FC = () => {
  const openExercise = useTrainingStore((s) => s.openExercise);
  const progressBySlug = useTrainingStore((s) => s.progressBySlug);
  const language = useTrainingStore((s) => s.language);
  const t = UI_COPY[language];

  return (
    <section className="space-y-8">
      <div className="max-w-2xl">
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-balance">
          {t.progressions.title}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
          {t.progressions.subtitle}
        </p>
      </div>

      <div className="space-y-8">
        {PROGRESSION_CHAINS.map((chain, chainIndex) => {
          const chainCopy = t.chains[chain.id] ?? chain;
          const steps = EXERCISES.filter((ex) => ex.chainId === chain.id)
            .sort((a, b) => a.chainOrder - b.chainOrder)
            .map((ex) => getLocalizedExercise(ex, language));

          return (
            <div
              key={chain.id}
              className="border-t border-black/[0.08] dark:border-white/[0.08] pt-6 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg sm:text-xl font-semibold text-[#111419] dark:text-white">
                    {String(chainIndex + 1).padStart(2, '0')}. {chainCopy.title}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
                    {chainCopy.description}
                  </p>
                </div>
                <span className="text-xs font-medium text-[#F95738] whitespace-nowrap shrink-0">
                  {chainCopy.patternLabel}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {steps.map((ex, idx) => {
                  const mastery = progressBySlug[ex.slug]?.masteryLevel;
                  const isMastered = mastery === 'mastered';

                  return (
                    <button
                      key={ex.slug}
                      type="button"
                      onClick={() => openExercise(ex.slug)}
                      className="group relative text-left rounded-xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#12161C] p-4 hover:border-[#F95738]/60 transition-colors flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-mono tabular-nums text-[#F95738] font-medium">
                            {t.progressions.level} {idx + 1}
                          </span>
                          <span className="flex items-center gap-1">
                            {isMastered && (
                              <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                            )}
                            <span>{t.difficulty[ex.difficulty]}</span>
                          </span>
                        </div>

                        <h3 className="mt-2 font-display text-base font-semibold text-[#111419] dark:text-white group-hover:text-[#F95738] transition-colors">
                          {ex.name}
                        </h3>
                        <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                          {ex.biomechanicsNote}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.07] flex items-center justify-between gap-2 text-xs">
                        <span className="text-slate-500 dark:text-slate-400 truncate">
                          {t.equipment[ex.equipment]} ·{' '}
                          {ex.primaryMuscles.map((m) => t.muscles[m]).join(', ')}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-[#F95738] group-hover:translate-x-0.5 transition-all shrink-0" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
