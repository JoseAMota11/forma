import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import {
  DIFFICULTY_LIST,
  EQUIPMENT_LIST,
  EXERCISE_MAP,
  EXERCISES,
  MUSCLE_METADATA,
  type MuscleId,
} from '../data/exercises';
import { getLocalizedExercise } from '../i18n/exercisesEs';
import { UI_COPY } from '../i18n/translations';
import { useTrainingStore } from '../store/useTrainingStore';
import { AnatomicalBodyMap, MuscleReadout } from './AnatomicalBodyMap';
import { ExerciseIndex } from './ExerciseIndex';
import { AllEquipmentIcon, EquipmentIcon, RibbonIcon } from './icons';
import { FigureThumb } from './KinematicFigure';
import { PlateHeader, Segmented, buttonClass, cx, fieldClass } from './ui';

function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();
}

const SpotlightPlate: React.FC<{
  slug: string;
  figure: string;
  meta: string;
  title: string;
  description: string;
}> = ({ slug, figure, meta, title, description }) => {
  const openExercise = useTrainingStore((s) => s.openExercise);
  const [active, setActive] = useState(false);
  const exercise = EXERCISE_MAP[slug];

  return (
    <button
      type="button"
      onClick={() => openExercise(slug)}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
      className="group text-left border border-rule-strong bg-sheet p-2 flex flex-col"
    >
      <span className="block border border-rule flex-1">
        <FigureThumb exercise={exercise} playing={active} className="w-full aspect-[16/10]" />
      </span>
      <span className="block px-2 pt-3 pb-2">
        <span className="label-caps">
          {figure} — {meta}
        </span>
        <span className="mt-1 block font-display text-xl font-medium group-hover:text-accent transition-colors">
          {title}
        </span>
        <span className="mt-1 block text-sm text-ink-soft max-w-md">{description}</span>
      </span>
    </button>
  );
};

export const AtlasView: React.FC<{ isSignedIn: boolean }> = ({ isSignedIn }) => {
  const language = useTrainingStore((s) => s.language);
  const setActiveTab = useTrainingStore((s) => s.setActiveTab);
  const bodySide = useTrainingStore((s) => s.bodySide);
  const setBodySide = useTrainingStore((s) => s.setBodySide);
  const selectedMuscles = useTrainingStore((s) => s.selectedMuscles);
  const toggleMuscle = useTrainingStore((s) => s.toggleMuscle);
  const clearSelectedMuscles = useTrainingStore((s) => s.clearSelectedMuscles);
  const clearFilters = useTrainingStore((s) => s.clearFilters);
  const equipmentFilter = useTrainingStore((s) => s.equipmentFilter);
  const setEquipmentFilter = useTrainingStore((s) => s.setEquipmentFilter);
  const difficultyFilter = useTrainingStore((s) => s.difficultyFilter);
  const setDifficultyFilter = useTrainingStore((s) => s.setDifficultyFilter);
  const mechanicsFilter = useTrainingStore((s) => s.mechanicsFilter);
  const setMechanicsFilter = useTrainingStore((s) => s.setMechanicsFilter);
  const favoritesOnly = useTrainingStore((s) => s.favoritesOnly);
  const setFavoritesOnly = useTrainingStore((s) => s.setFavoritesOnly);
  const searchQuery = useTrainingStore((s) => s.searchQuery);
  const setSearchQuery = useTrainingStore((s) => s.setSearchQuery);
  const progressBySlug = useTrainingStore((s) => s.progressBySlug);
  const t = UI_COPY[language];

  const [hoveredMuscle, setHoveredMuscle] = useState<MuscleId | null>(null);

  // Search works in both English and Spanish (accent-insensitive) regardless of the UI language
  const filteredExercises = useMemo(() => {
    const q = normalizeSearchText(searchQuery.trim());
    return EXERCISES.filter((rawEx) => {
      if (selectedMuscles.length > 0) {
        const hitsPrimary = rawEx.primaryMuscles.some((m) => selectedMuscles.includes(m));
        const hitsSecondary = rawEx.secondaryMuscles.some((m) => selectedMuscles.includes(m));
        if (!hitsPrimary && !hitsSecondary) return false;
      }
      if (equipmentFilter !== 'All' && rawEx.equipment !== equipmentFilter) return false;
      if (difficultyFilter !== 'All' && rawEx.difficulty !== difficultyFilter) return false;
      if (mechanicsFilter !== 'All' && rawEx.mechanics !== mechanicsFilter) return false;
      if (favoritesOnly && !progressBySlug[rawEx.slug]?.isFavorite) return false;
      if (q) {
        const esEx = getLocalizedExercise(rawEx, 'es');
        const muscleLabels = [...rawEx.primaryMuscles, ...rawEx.secondaryMuscles]
          .map((m) => `${UI_COPY.en.muscles[m]} ${UI_COPY.es.muscles[m]} ${MUSCLE_METADATA[m].latinName}`)
          .join(' ');
        const haystack = normalizeSearchText(
          `${rawEx.name} ${esEx.name} ${rawEx.tagline} ${esEx.tagline} ${rawEx.equipment} ${UI_COPY.es.equipment[rawEx.equipment]} ${muscleLabels}`
        );
        if (!haystack.includes(q)) return false;
      }
      return true;
    }).map((rawEx) => getLocalizedExercise(rawEx, language));
  }, [
    selectedMuscles,
    equipmentFilter,
    difficultyFilter,
    mechanicsFilter,
    favoritesOnly,
    searchQuery,
    progressBySlug,
    language,
  ]);

  const hasActiveFilters =
    selectedMuscles.length > 0 ||
    equipmentFilter !== 'All' ||
    difficultyFilter !== 'All' ||
    mechanicsFilter !== 'All' ||
    favoritesOnly ||
    searchQuery.trim().length > 0;

  const mapProps = {
    selectedMuscles,
    onToggleMuscle: toggleMuscle,
    showReadout: false,
    onHoverMuscle: setHoveredMuscle,
    showSideToggle: false,
  };

  return (
    <div className="space-y-8">
      <PlateHeader numeral="I" plateLabel={t.hero.plate} title={t.hero.title} subtitle={t.hero.subtitle} />

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-x-10 gap-y-6 items-start">
        {/* The body map stays in view while the index scrolls */}
        <aside className="lg:col-span-5 lg:sticky lg:top-20">
          <div className="flex items-baseline justify-between gap-3 mb-3">
            <h2 className="label-caps">{t.bodyMap.title}</h2>
            {selectedMuscles.length > 0 && (
              <button type="button" onClick={clearSelectedMuscles} className={buttonClass('text')}>
                {t.bodyMap.reset} ({selectedMuscles.length})
              </button>
            )}
          </div>

          {/* Wide screens: front and back side by side */}
          <div className="hidden sm:grid grid-cols-2 gap-4 max-w-[520px] mx-auto">
            {(['front', 'back'] as const).map((side) => (
              <figure key={side} className="flex flex-col items-center">
                <div className="w-full max-w-[230px] lg:max-w-[min(230px,28vh)]">
                  <AnatomicalBodyMap side={side} {...mapProps} />
                </div>
                <figcaption className="mt-2 font-display italic text-sm text-ink-faint">
                  {side === 'front' ? t.bodyMap.anterior : t.bodyMap.posterior}
                </figcaption>
              </figure>
            ))}
          </div>

          {/* Phones: one view at a time */}
          <div className="sm:hidden max-w-[210px] mx-auto">
            <AnatomicalBodyMap side={bodySide} onSideChange={setBodySide} {...mapProps} showSideToggle />
          </div>

          <MuscleReadout muscle={hoveredMuscle} />

          {selectedMuscles.length > 0 && (
            <div className="flex flex-wrap gap-1.5" aria-label={t.bodyMap.activeFilter}>
              {selectedMuscles.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => toggleMuscle(m)}
                  className="inline-flex items-center gap-1.5 bg-accent text-accent-ink px-2.5 py-1 text-xs font-semibold rounded-xs"
                >
                  {t.muscles[m]}
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </aside>

        <div className="lg:col-span-7 min-w-0">
          <div className="space-y-3 pb-4">
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-faint"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.filters.searchPlaceholder}
                  aria-label={t.filters.searchPlaceholder}
                  className={cx(fieldClass, '!pl-6')}
                />
              </div>
              <button
                type="button"
                aria-pressed={favoritesOnly}
                onClick={() => setFavoritesOnly(!favoritesOnly)}
                className={buttonClass(favoritesOnly ? 'primary' : 'outline')}
              >
                <RibbonIcon className="h-4 w-4" filled={favoritesOnly} />
                <span className="hidden sm:inline">{t.filters.savedOnly}</span>
                <span className="sr-only sm:hidden">{t.filters.savedOnly}</span>
              </button>
            </div>

            {/* Equipment key */}
            <div className="flex gap-1 overflow-x-auto pb-1">
              {(['All', ...EQUIPMENT_LIST] as const).map((eq) => (
                <button
                  key={eq}
                  type="button"
                  aria-pressed={equipmentFilter === eq}
                  onClick={() => setEquipmentFilter(eq)}
                  className={cx(
                    'flex-1 min-w-[68px] flex flex-col items-center justify-end gap-1 px-1.5 py-2 border-b-[3px] text-[11px] font-medium whitespace-nowrap transition-colors',
                    equipmentFilter === eq
                      ? 'border-accent text-ink bg-ink/[0.05]'
                      : 'border-transparent text-ink-faint hover:text-ink hover:bg-ink/[0.04]'
                  )}
                >
                  {eq === 'All' ? (
                    <AllEquipmentIcon className="h-6 w-6" />
                  ) : (
                    <EquipmentIcon type={eq} className="h-6 w-6" />
                  )}
                  {eq === 'All' ? t.filters.all : t.equipment[eq]}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <Segmented
                className="max-w-full overflow-x-auto"
                value={difficultyFilter}
                onChange={setDifficultyFilter}
                options={(['All', ...DIFFICULTY_LIST] as const).map((d) => ({
                  value: d,
                  label: d === 'All' ? t.filters.allLevels : t.difficulty[d],
                }))}
              />
              <Segmented
                value={mechanicsFilter}
                onChange={setMechanicsFilter}
                options={(['All', 'Compound', 'Isolation'] as const).map((m) => ({
                  value: m,
                  label: m === 'All' ? t.filters.all : t.mechanics[m],
                }))}
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pb-2">
            <p className="label-caps" role="status">
              {t.filters.showing} <span className="text-ink tabular-nums">{filteredExercises.length}</span>{' '}
              {t.filters.of} <span className="tabular-nums">{EXERCISES.length}</span> {t.filters.guidesSuffix}
            </p>
            {hasActiveFilters && (
              <button type="button" onClick={clearFilters} className={buttonClass('text')}>
                {t.filters.clearAll}
              </button>
            )}
          </div>

          {filteredExercises.length === 0 ? (
            <div className="border-y border-rule-strong py-12 text-center space-y-3">
              <p className="font-display text-xl">{t.filters.emptyTitle}</p>
              <p className="text-sm text-ink-soft">{t.filters.emptySubtitle}</p>
              <button type="button" onClick={clearFilters} className={buttonClass('primary')}>
                {t.filters.resetFilters}
              </button>
            </div>
          ) : (
            <ExerciseIndex exercises={filteredExercises} isSignedIn={isSignedIn} />
          )}
        </div>
      </section>

      <section className="space-y-5 pt-4">
        <div className="plate-rule" aria-hidden="true" />
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-medium tracking-tight">{t.spotlights.title}</h2>
            <p className="mt-1 text-sm text-ink-soft">{t.spotlights.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('progressions')}
            className={buttonClass('text', '!hidden sm:!inline-flex')}
          >
            {t.spotlights.viewAll}
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SpotlightPlate
            slug="barbell-rdl"
            figure={`${t.hero.figure} 1`}
            meta={t.spotlights.rdlMeta}
            title={t.spotlights.rdlTitle}
            description={t.spotlights.rdlDesc}
          />
          <SpotlightPlate
            slug="incline-dumbbell-press"
            figure={`${t.hero.figure} 2`}
            meta={t.spotlights.inclineMeta}
            title={t.spotlights.inclineTitle}
            description={t.spotlights.inclineDesc}
          />
        </div>
      </section>
    </div>
  );
};
