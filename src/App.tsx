import React, { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Activity,
  ArrowUpRight,
  Bookmark,
  Check,
  Dumbbell,
  GitBranch,
  Globe,
  Layers,
  LogOut,
  Moon,
  Plus,
  Search,
  Sun,
  X,
} from 'lucide-react';
import {
  DIFFICULTY_LIST,
  EQUIPMENT_LIST,
  EXERCISE_MAP,
  EXERCISES,
  MUSCLE_METADATA,
} from './data/exercises';
import { getLocalizedExercise } from './i18n/exercisesEs';
import { UI_COPY } from './i18n/translations';
import { auth, logOut, signInWithGoogle } from './lib/firebase';
import { useTrainingStore, type AppTab } from './store/useTrainingStore';
import { AnatomicalBodyMap } from './components/AnatomicalBodyMap';
import { DynamicSEO } from './components/DynamicSEO';
import { ExerciseGuideModal } from './components/ExerciseGuideModal';
import { FormaMark } from './components/FormaMark';
import { OfflineIndicator, PWAInstallButton } from './components/PWAControls';
import { ProgressionsExplorer } from './components/ProgressionsExplorer';
import { RoutineBuilder } from './components/RoutineBuilder';
import { WorkoutLogView } from './components/WorkoutLogView';

import heroImg from './assets/images/hero_biomechanics_gym_1796940970806.jpg';
import posteriorImg from './assets/images/visual_posterior_chain_1796940969453.jpg';
import upperPushImg from './assets/images/visual_upper_push_1796940972401.jpg';

function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

const NAV_ICONS: { id: AppTab; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'atlas', icon: Dumbbell },
  { id: 'progressions', icon: GitBranch },
  { id: 'routines', icon: Layers },
  { id: 'log', icon: Activity },
];

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authMenuOpen, setAuthMenuOpen] = useState(false);
  const [heroImgError, setHeroImgError] = useState(false);
  const [posteriorImgError, setPosteriorImgError] = useState(false);
  const [pushImgError, setPushImgError] = useState(false);
  const atlasRef = useRef<HTMLDivElement | null>(null);
  const accountMenuRef = useRef<HTMLDivElement | null>(null);

  const activeTab = useTrainingStore((s) => s.activeTab);
  const setActiveTab = useTrainingStore((s) => s.setActiveTab);
  const activeExerciseSlug = useTrainingStore((s) => s.activeExerciseSlug);
  const openExercise = useTrainingStore((s) => s.openExercise);
  const theme = useTrainingStore((s) => s.theme);
  const toggleTheme = useTrainingStore((s) => s.toggleTheme);
  const language = useTrainingStore((s) => s.language);
  const setLanguage = useTrainingStore((s) => s.setLanguage);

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
  const toggleFavorite = useTrainingStore((s) => s.toggleFavorite);
  const addExerciseToDraft = useTrainingStore((s) => s.addExerciseToDraft);
  const draftRoutineExercises = useTrainingStore((s) => s.draftRoutineExercises);
  const syncFromServer = useTrainingStore((s) => s.syncFromServer);
  const clearUserDataOnSignOut = useTrainingStore((s) => s.clearUserDataOnSignOut);
  const syncError = useTrainingStore((s) => s.syncError);
  const setSyncError = useTrainingStore((s) => s.setSyncError);
  const clearSyncError = useTrainingStore((s) => s.clearSyncError);

  const t = UI_COPY[language];

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        syncFromServer(firebaseUser.uid);
      } else {
        setAuthMenuOpen(false);
        clearUserDataOnSignOut();
      }
    });
    return unsub;
  }, [syncFromServer, clearUserDataOnSignOut]);

  useEffect(() => {
    if (!user) return;
    const handleOnline = () => {
      syncFromServer(user.uid);
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [user, syncFromServer]);

  useEffect(() => {
    if (!authMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setAuthMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAuthMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [authMenuOpen]);

  const handleSignIn = async () => {
    setAuthBusy(true);
    clearSyncError();
    try {
      await signInWithGoogle();
    } catch (err: unknown) {
      const code = typeof err === 'object' && err !== null && 'code' in err ? String((err as { code?: unknown }).code) : '';
      setSyncError(code === 'auth/popup-blocked' ? 'signInPopupBlocked' : 'signInFailed');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthMenuOpen(false);
    clearUserDataOnSignOut();
    await logOut();
  };

  // Search works seamlessly in both English and Spanish (accent-insensitive) regardless of active UI language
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
          .map(
            (m) =>
              `${UI_COPY.en.muscles[m]} ${UI_COPY.es.muscles[m]} ${MUSCLE_METADATA[m].latinName}`
          )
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

  const activeExercise = activeExerciseSlug ? EXERCISE_MAP[activeExerciseSlug] : null;
  const isSignedIn = Boolean(user);

  const renderLanguageSegmented = (overHero = false) => (
    <div
      role="group"
      aria-label={t.language.switchLabel}
      className={`inline-flex items-center rounded-lg p-1 shrink-0 min-h-[40px] ${
        overHero
          ? 'border border-white/15 bg-black/40 backdrop-blur-xs'
          : 'border border-black/10 dark:border-white/10 bg-white dark:bg-[#141920]'
      }`}
    >
      <Globe
        className={`h-3.5 w-3.5 mx-2 shrink-0 ${
          overHero ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
        }`}
        aria-hidden="true"
      />
      {(['en', 'es'] as const).map((code) => {
        const active = language === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLanguage(code)}
            aria-pressed={active}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[32px] ${
              active
                ? 'bg-[#F95738] text-white'
                : overHero
                  ? 'text-slate-300 hover:text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-[#111419] dark:hover:text-white'
            }`}
          >
            {code === 'en' ? t.language.en : t.language.es}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] dark:bg-[#090B0E] text-[#111419] dark:text-[#F2F4F7]">
      <DynamicSEO />

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-black/[0.08] dark:border-white/[0.08] bg-[#F7F8FA]/90 dark:bg-[#090B0E]/90 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark + Geometric Monogram */}
          <button
            type="button"
            onClick={() => setActiveTab('atlas')}
            className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-[#111419] dark:text-white whitespace-nowrap shrink-0 cursor-pointer hover:opacity-90 transition-opacity min-h-[40px]"
          >
            <FormaMark className="h-7 w-7 shrink-0" />
            <span>{t.brand}</span>
          </button>

          {/* Zone 2: 4 Clean Single-Line Nav Links */}
          <nav
            aria-label={t.aria.primaryNav}
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_ICONS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-[#111419] dark:text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-[#111419] dark:hover:text-white'
                  }`}
                >
                  {t.nav[item.id]}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-[19px] h-[2px] bg-[#F95738]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div ref={accountMenuRef} className="relative shrink-0">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => setAuthMenuOpen((o) => !o)}
                  className="inline-flex items-center gap-2 rounded-lg border border-black/10 dark:border-white/10 bg-white dark:bg-[#141920] px-3.5 py-2 text-xs font-medium text-[#111419] dark:text-white hover:border-[#F95738]/50 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
                >
                  <span className="max-w-[120px] truncate">
                    {user.displayName?.split(' ')[0] || user.email?.split('@')[0] || t.auth.account}
                  </span>
                </button>
                {authMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#141920] p-2 shadow-xl z-40">
                    <div className="px-3 py-2 border-b border-black/[0.06] dark:border-white/[0.07]">
                      <p className="text-xs font-medium text-[#111419] dark:text-white truncate">
                        {user.displayName || t.auth.signedIn}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {user.email}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="mt-1 w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      {t.auth.signOut}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <button
                type="button"
                disabled={authBusy}
                onClick={handleSignIn}
                className="rounded-lg bg-[#F95738] px-4 py-2 text-xs font-medium text-white hover:bg-[#e1492c] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
              >
                {authBusy ? t.auth.signingIn : t.auth.signIn}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Non-intrusive Sync Error Banner */}
      {syncError && (
        <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 pt-4">
          <div
            role="alert"
            className="flex items-center justify-between gap-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-300"
          >
            <span>{t.errors[syncError]}</span>
            <button
              type="button"
              onClick={clearSyncError}
              aria-label={t.aria.dismissError}
              className="p-1 hover:opacity-80"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content Canvas */}
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 md:pb-12">
        {/* Compact Workspace Preferences Bar on non-Atlas views so Language & Theme stay 1-click accessible everywhere */}
        {activeTab !== 'atlas' && (
          <div className="mb-6 flex flex-wrap items-center justify-end gap-2.5">
            {renderLanguageSegmented(false)}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? t.theme.switchToLight : t.theme.switchToDark}
              className="inline-flex items-center gap-2 rounded-lg border border-black/10 dark:border-white/10 bg-white dark:bg-[#141920] px-3.5 py-2 text-xs font-medium text-[#111419] dark:text-[#F2F4F7] hover:border-[#F95738]/50 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.theme.light}
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.theme.dark}
                </>
              )}
            </button>
            <PWAInstallButton />
          </div>
        )}

        {activeTab === 'atlas' && (
          <div className="space-y-10">
            {/* Editorial Athletic Hero Banner + Workspace Utility Controls */}
            <section className="relative overflow-hidden rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-[#10141A] min-h-[260px] sm:min-h-[300px] flex items-end">
              {!heroImgError ? (
                <img
                  src={heroImg}
                  alt={t.hero.imageAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="absolute inset-0 h-full w-full object-cover object-center opacity-70"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#141A23] via-[#0E1218] to-[#1D1210]" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#090B0E]/95 via-[#090B0E]/60 to-[#090B0E]/25" />

              <div className="relative z-10 w-full p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="max-w-2xl">
                  <p className="text-xs font-medium text-[#FF866B]">{t.hero.kicker}</p>
                  <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white text-balance">
                    {t.hero.title}
                  </h1>
                  <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
                    {t.hero.subtitle}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => atlasRef.current?.scrollIntoView({ behavior: 'smooth' })}
                    className="rounded-lg bg-[#F95738] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#e1492c] transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
                  >
                    {t.hero.cta}
                  </button>
                  {renderLanguageSegmented(true)}
                  <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label={theme === 'dark' ? t.theme.switchToLight : t.theme.switchToDark}
                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-black/40 backdrop-blur-xs px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:border-white/35 transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
                  >
                    {theme === 'dark' ? (
                      <>
                        <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                        {t.theme.light}
                      </>
                    ) : (
                      <>
                        <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                        {t.theme.dark}
                      </>
                    )}
                  </button>
                  <PWAInstallButton />
                </div>
              </div>
            </section>

            {/* Primary Two-Zone Interactive Body Map & Exercise Atlas */}
            <section
              ref={atlasRef}
              className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start"
            >
              {/* Left Sticky Anatomical Map Stage */}
              <aside className="lg:col-span-4 lg:sticky lg:top-20 rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#12161C] p-5">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div>
                    <h2 className="font-display text-base font-semibold">{t.bodyMap.title}</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t.bodyMap.subtitle}
                    </p>
                  </div>
                  {selectedMuscles.length > 0 && (
                    <button
                      type="button"
                      onClick={() => clearSelectedMuscles()}
                      className="text-xs font-medium text-[#F95738] hover:underline whitespace-nowrap shrink-0"
                    >
                      {t.bodyMap.reset} ({selectedMuscles.length})
                    </button>
                  )}
                </div>

                <AnatomicalBodyMap
                  side={bodySide}
                  onSideChange={setBodySide}
                  selectedMuscles={selectedMuscles}
                  onToggleMuscle={toggleMuscle}
                />

                {selectedMuscles.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-black/[0.06] dark:border-white/[0.07]">
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
                      {t.bodyMap.activeFilter}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedMuscles.map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => toggleMuscle(m)}
                          className="inline-flex items-center gap-1 rounded-md bg-[#F95738]/15 px-2.5 py-1 text-xs font-medium text-[#F95738] hover:bg-[#F95738]/25 transition-colors"
                        >
                          {t.muscles[m]}
                          <X className="h-3 w-3" aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </aside>

              {/* Right Seamless Filters + Exercise Atlas Grid */}
              <div className="lg:col-span-8 space-y-5">
                <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#12161C] p-4 sm:p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <Search
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={t.filters.searchPlaceholder}
                        className="w-full rounded-lg border border-black/10 dark:border-white/10 bg-[#F7F8FA] dark:bg-[#0D1117] pl-10 pr-4 py-2.5 text-sm outline-none focus:border-[#F95738] min-h-[42px]"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => setFavoritesOnly(!favoritesOnly)}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[42px] ${
                        favoritesOnly
                          ? 'border-[#F95738] bg-[#F95738]/15 text-[#F95738]'
                          : 'border-black/10 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-[#F95738]/40'
                      }`}
                    >
                      <Bookmark
                        className="h-3.5 w-3.5"
                        fill={favoritesOnly ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                      {t.filters.savedOnly}
                    </button>
                  </div>

                  {/* Equipment Segmented Buttons */}
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                      {(['All', ...EQUIPMENT_LIST] as const).map((eq) => (
                        <button
                          key={eq}
                          type="button"
                          onClick={() => setEquipmentFilter(eq)}
                          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[34px] ${
                            equipmentFilter === eq
                              ? 'bg-[#111419] text-white dark:bg-[#F2F4F7] dark:text-[#090B0E]'
                              : 'bg-black/[0.04] dark:bg-white/[0.04] text-slate-600 dark:text-slate-400 hover:text-[#111419] dark:hover:text-white'
                          }`}
                        >
                          {eq === 'All' ? t.filters.all : t.equipment[eq]}
                        </button>
                      ))}
                    </div>

                    {/* Difficulty & Mechanics Row */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {(['All', ...DIFFICULTY_LIST] as const).map((diff) => (
                          <button
                            key={diff}
                            type="button"
                            onClick={() => setDifficultyFilter(diff)}
                            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[32px] ${
                              difficultyFilter === diff
                                ? 'bg-[#F95738] text-white'
                                : 'text-slate-600 dark:text-slate-400 hover:text-[#111419] dark:hover:text-white'
                            }`}
                          >
                            {diff === 'All' ? t.filters.allLevels : t.difficulty[diff]}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-1 rounded-md bg-black/[0.04] dark:bg-white/[0.04] p-0.5">
                        {(['All', 'Compound', 'Isolation'] as const).map((mech) => (
                          <button
                            key={mech}
                            type="button"
                            onClick={() => setMechanicsFilter(mech)}
                            className={`px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                              mechanicsFilter === mech
                                ? 'bg-white dark:bg-[#1B222D] text-[#111419] dark:text-white shadow-xs'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {mech === 'All' ? t.filters.all : t.mechanics[mech]}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Results Header */}
                <div className="flex items-center justify-between gap-3 px-1">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t.filters.showing}{' '}
                    <span className="font-mono tabular-nums font-medium text-[#111419] dark:text-white">
                      {filteredExercises.length}
                    </span>{' '}
                    {t.filters.of}{' '}
                    <span className="font-mono tabular-nums">{EXERCISES.length}</span>{' '}
                    {t.filters.guidesSuffix}
                  </p>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="text-xs font-medium text-[#F95738] hover:underline"
                    >
                      {t.filters.clearAll}
                    </button>
                  )}
                </div>

                {/* Exercise Atlas Cards */}
                {filteredExercises.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-black/15 dark:border-white/15 p-10 text-center space-y-3">
                    <p className="font-display text-base font-semibold">{t.filters.emptyTitle}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {t.filters.emptySubtitle}
                    </p>
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="rounded-lg bg-[#F95738] px-4 py-2 text-xs font-medium text-white hover:bg-[#e1492c] transition-colors"
                    >
                      {t.filters.resetFilters}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredExercises.map((ex) => {
                      const prog = progressBySlug[ex.slug];
                      const isFav = Boolean(prog?.isFavorite);
                      const inDraft = draftRoutineExercises.some((d) => d.exerciseSlug === ex.slug);

                      return (
                        <article
                          key={ex.slug}
                          className="group rounded-xl border border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#12161C] p-5 hover:border-[#F95738]/55 transition-colors flex flex-col justify-between gap-4"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-3">
                              <button
                                type="button"
                                onClick={() => openExercise(ex.slug)}
                                className="text-left flex-1 min-w-0 cursor-pointer"
                              >
                                <h3 className="font-display text-base font-semibold text-[#111419] dark:text-white group-hover:text-[#F95738] transition-colors">
                                  {ex.name}
                                </h3>
                                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                                  <span>{t.equipment[ex.equipment]}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>{t.difficulty[ex.difficulty]}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>{t.mechanics[ex.mechanics]}</span>
                                </div>
                              </button>

                              <button
                                type="button"
                                onClick={() => toggleFavorite(ex.slug, isSignedIn)}
                                aria-label={isFav ? t.card.unsaveAria : t.card.saveAria}
                                className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors shrink-0 ${
                                  isFav
                                    ? 'text-[#F95738] bg-[#F95738]/10'
                                    : 'text-slate-400 hover:text-[#111419] dark:hover:text-white'
                                }`}
                              >
                                <Bookmark className="h-4 w-4" fill={isFav ? 'currentColor' : 'none'} />
                              </button>
                            </div>

                            <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                              {ex.tagline}
                            </p>

                            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                              <span className="text-[#F95738] font-medium">{t.card.primary}</span>{' '}
                              {ex.primaryMuscles.map((m) => t.muscles[m]).join(', ')}
                            </p>
                          </div>

                          <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.07] flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                              <span>{ex.tempo}</span>
                              <span aria-hidden="true">/</span>
                              <span>
                                {ex.recommendedReps} {t.card.reps}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  addExerciseToDraft(ex.slug, ex.recommendedReps, ex.restSeconds)
                                }
                                aria-label={`${t.modal.addToRoutine}: ${ex.name}`}
                                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                                  inDraft
                                    ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10'
                                    : 'text-slate-600 dark:text-slate-300 hover:text-[#F95738]'
                                }`}
                              >
                                {inDraft ? (
                                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                ) : (
                                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                )}
                                {inDraft ? t.card.added : t.card.routine}
                              </button>

                              <button
                                type="button"
                                onClick={() => openExercise(ex.slug)}
                                className="inline-flex items-center gap-1 text-xs font-medium text-[#F95738] hover:underline whitespace-nowrap shrink-0"
                              >
                                {t.card.formGuide}
                                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

            {/* Editorial Biomechanics Spotlight Pair */}
            <section className="pt-4 border-t border-black/[0.08] dark:border-white/[0.08] space-y-5">
              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight">
                    {t.spotlights.title}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    {t.spotlights.subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('progressions')}
                  className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-[#F95738] hover:underline whitespace-nowrap shrink-0"
                >
                  {t.spotlights.viewAll}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                <button
                  type="button"
                  onClick={() => openExercise('barbell-rdl')}
                  className="group relative overflow-hidden rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-[#0F1318] aspect-[4/3] text-left flex items-end cursor-pointer"
                >
                  {!posteriorImgError ? (
                    <img
                      src={posteriorImg}
                      alt={t.spotlights.rdlTitle}
                      referrerPolicy="no-referrer"
                      onError={() => setPosteriorImgError(true)}
                      className="absolute inset-0 h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-[#1A2029] to-[#0C0F14]" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                  <div className="relative z-10 p-6">
                    <p className="text-xs text-[#FF866B]">{t.spotlights.rdlMeta}</p>
                    <h3 className="mt-1 font-display text-xl font-semibold text-white">
                      {t.spotlights.rdlTitle}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-300 max-w-md">
                      {t.spotlights.rdlDesc}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => openExercise('incline-dumbbell-press')}
                  className="group relative overflow-hidden rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-[#0F1318] aspect-[4/3] text-left flex items-end cursor-pointer"
                >
                  {!pushImgError ? (
                    <img
                      src={upperPushImg}
                      alt={t.spotlights.inclineTitle}
                      referrerPolicy="no-referrer"
                      onError={() => setPushImgError(true)}
                      className="absolute inset-0 h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-[#1A2029] to-[#0C0F14]" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                  <div className="relative z-10 p-6">
                    <p className="text-xs text-[#FF866B]">{t.spotlights.inclineMeta}</p>
                    <h3 className="mt-1 font-display text-xl font-semibold text-white">
                      {t.spotlights.inclineTitle}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-300 max-w-md">
                      {t.spotlights.inclineDesc}
                    </p>
                  </div>
                </button>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'progressions' && <ProgressionsExplorer />}
        {activeTab === 'routines' && <RoutineBuilder isSignedIn={isSignedIn} />}
        {activeTab === 'log' && <WorkoutLogView isSignedIn={isSignedIn} />}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="hidden md:block border-t border-black/[0.07] dark:border-white/[0.07]">
        <div className="mx-auto max-w-7xl px-6 lg:px-8 py-6 flex items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="inline-flex items-center gap-2.5">
            <FormaMark className="h-5 w-5 shrink-0" />
            <span>{t.footer.tagline}</span>
          </div>
          <div className="flex items-center gap-6">
            {NAV_ICONS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className="hover:text-[#111419] dark:hover:text-white transition-colors"
              >
                {t.nav[item.id]}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'es' : 'en')}
              className="font-medium text-[#F95738] hover:underline"
            >
              {language === 'en' ? 'Español' : 'English'}
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Tab Bar */}
      <nav
        aria-label={t.aria.mobileNav}
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-black/[0.08] dark:border-white/[0.08] bg-[#F7F8FA]/95 dark:bg-[#090B0E]/95 backdrop-blur-md pb-safe"
      >
        <div className="grid grid-cols-4 h-16 items-center">
          {NAV_ICONS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center min-h-[44px] gap-1 transition-colors ${
                  active ? 'text-[#F95738]' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span className="text-[11px] font-medium tracking-tight">{t.nav[item.id]}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Active Exercise Precision Form Guide Modal */}
      {activeExercise && (
        <ExerciseGuideModal
          exercise={activeExercise}
          isSignedIn={isSignedIn}
          onClose={() => openExercise(null)}
        />
      )}

      <OfflineIndicator />
    </div>
  );
}
