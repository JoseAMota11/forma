import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DifficultyLevel, EquipmentType, MuscleId } from '../data/exercises';
import type { Language } from '../i18n/translations';
import { authFetch } from '../lib/firebase';

export type MasteryLevel = 'learning' | 'proficient' | 'mastered';
export type AppTab = 'atlas' | 'progressions' | 'routines' | 'log';
export type SaveResult = 'saved' | 'queued' | 'error';

export type SyncErrorKey =
  | 'syncFailed'
  | 'favoriteFailed'
  | 'masteryFailed'
  | 'notesFailed'
  | 'saveRoutineFailed'
  | 'deleteRoutineFailed'
  | 'logWorkoutFailed'
  | 'deleteLogFailed'
  | 'signInFailed'
  | 'signInPopupBlocked';

export interface ExerciseProgressItem {
  exerciseSlug: string;
  masteryLevel: MasteryLevel;
  isFavorite: boolean;
  personalNotes: string;
}

export interface RoutineExerciseItem {
  exerciseSlug: string;
  targetSets: number;
  targetReps: string;
  restSeconds: number;
}

export interface SavedRoutine {
  id: number | string;
  name: string;
  focus: string;
  exercises: RoutineExerciseItem[];
  createdAt?: string;
}

export interface WorkoutLogItem {
  id: number | string;
  exerciseSlug: string;
  weightKg: number;
  reps: number;
  sets: number;
  rpe: number;
  notes: string;
  loggedAt: string;
}

interface PendingUserUpload {
  routines: SavedRoutine[];
  workoutLogs: WorkoutLogItem[];
  progressBySlug: Record<string, ExerciseProgressItem>;
}

function createStarterRoutines(): SavedRoutine[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'starter-upper',
      name: 'Upper Push & Pull Precision',
      focus: 'Upper Body Hypertrophy',
      exercises: [
        { exerciseSlug: 'incline-dumbbell-press', targetSets: 3, targetReps: '8–12', restSeconds: 120 },
        { exerciseSlug: 'strict-pull-up', targetSets: 3, targetReps: '6–10', restSeconds: 150 },
        { exerciseSlug: 'chest-supported-row', targetSets: 3, targetReps: '10–12', restSeconds: 105 },
        { exerciseSlug: 'cable-lateral-raise', targetSets: 3, targetReps: '12–16', restSeconds: 60 },
      ],
      createdAt: now,
    },
    {
      id: 'starter-lower',
      name: 'Posterior Chain & Squat Base',
      focus: 'Lower Body Strength',
      exercises: [
        { exerciseSlug: 'high-bar-back-squat', targetSets: 4, targetReps: '5–8', restSeconds: 180 },
        { exerciseSlug: 'barbell-rdl', targetSets: 3, targetReps: '6–10', restSeconds: 150 },
        { exerciseSlug: 'bulgarian-split-squat', targetSets: 3, targetReps: '8–10', restSeconds: 120 },
        { exerciseSlug: 'standing-calf-raise', targetSets: 3, targetReps: '12–15', restSeconds: 60 },
      ],
      createdAt: now,
    },
  ];
}

function makeLocalId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function isBrowserOffline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

function isNetworkFailure(err: unknown): boolean {
  if (isBrowserOffline()) return true;
  if (err instanceof TypeError) return true;
  if (err instanceof Error && /network|failed to fetch|load failed/i.test(err.message)) {
    return true;
  }
  return false;
}

function routineSignature(r: Pick<SavedRoutine, 'name' | 'focus' | 'exercises'>): string {
  return `${r.name.trim()}::${r.focus.trim()}::${JSON.stringify(r.exercises)}`;
}

function isSameLog(a: WorkoutLogItem, b: WorkoutLogItem): boolean {
  const timeA = new Date(a.loggedAt).getTime();
  const timeB = new Date(b.loggedAt).getTime();
  const closeTime =
    Number.isFinite(timeA) && Number.isFinite(timeB)
      ? Math.abs(timeA - timeB) < 2000
      : a.loggedAt === b.loggedAt;
  return (
    a.exerciseSlug === b.exerciseSlug &&
    Number(a.weightKg) === Number(b.weightKg) &&
    Number(a.reps) === Number(b.reps) &&
    Number(a.sets) === Number(b.sets) &&
    Number(a.rpe) === Number(b.rpe) &&
    (a.notes ?? '').trim() === (b.notes ?? '').trim() &&
    closeTime
  );
}

function extractPendingForUid(
  routines: SavedRoutine[],
  workoutLogs: WorkoutLogItem[],
  progressBySlug: Record<string, ExerciseProgressItem>,
  pendingProgressSlugs: string[],
  existing?: PendingUserUpload
): PendingUserUpload | null {
  const localRoutines = routines.filter((r) => String(r.id).startsWith('local-'));
  const localLogs = workoutLogs.filter((l) => String(l.id).startsWith('local-'));

  const mergedRoutinesMap = new Map<string | number, SavedRoutine>();
  for (const r of existing?.routines ?? []) mergedRoutinesMap.set(r.id, r);
  for (const r of localRoutines) mergedRoutinesMap.set(r.id, r);

  const mergedLogsMap = new Map<string | number, WorkoutLogItem>();
  for (const l of existing?.workoutLogs ?? []) mergedLogsMap.set(l.id, l);
  for (const l of localLogs) mergedLogsMap.set(l.id, l);

  const mergedProgress: Record<string, ExerciseProgressItem> = {
    ...(existing?.progressBySlug ?? {}),
  };
  for (const slug of pendingProgressSlugs) {
    if (progressBySlug[slug]) {
      mergedProgress[slug] = progressBySlug[slug];
    }
  }

  const nextRoutines = Array.from(mergedRoutinesMap.values());
  const nextLogs = Array.from(mergedLogsMap.values());
  const hasAny =
    nextRoutines.length > 0 || nextLogs.length > 0 || Object.keys(mergedProgress).length > 0;

  if (!hasAny) return null;
  return {
    routines: nextRoutines,
    workoutLogs: nextLogs,
    progressBySlug: mergedProgress,
  };
}

interface TrainingState {
  // Navigation & Theme
  activeTab: AppTab;
  activeExerciseSlug: string | null;
  theme: 'dark' | 'light';
  language: Language;

  // Seamless Filters
  bodySide: 'front' | 'back';
  selectedMuscles: MuscleId[];
  equipmentFilter: EquipmentType | 'All';
  difficultyFilter: DifficultyLevel | 'All';
  mechanicsFilter: 'All' | 'Compound' | 'Isolation';
  favoritesOnly: boolean;
  searchQuery: string;

  // Account Ownership & Pending Offline Uploads
  ownerUid: string | null;
  pendingProgressSlugs: string[];
  pendingByUid: Record<string, PendingUserUpload>;

  // User Training Data (Zustand persisted + Cloud SQL synced when authenticated)
  progressBySlug: Record<string, ExerciseProgressItem>;
  routines: SavedRoutine[];
  workoutLogs: WorkoutLogItem[];
  draftRoutineExercises: RoutineExerciseItem[];

  // Sync status
  isSyncing: boolean;
  syncError: SyncErrorKey | null;

  // Filter & UI Actions
  setActiveTab: (tab: AppTab) => void;
  openExercise: (slug: string | null) => void;
  toggleTheme: () => void;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  setBodySide: (side: 'front' | 'back') => void;
  toggleMuscle: (muscle: MuscleId) => void;
  setSingleMuscle: (muscle: MuscleId) => void;
  clearSelectedMuscles: () => void;
  clearFilters: () => void;
  setEquipmentFilter: (eq: EquipmentType | 'All') => void;
  setDifficultyFilter: (diff: DifficultyLevel | 'All') => void;
  setMechanicsFilter: (mech: 'All' | 'Compound' | 'Isolation') => void;
  setFavoritesOnly: (val: boolean) => void;
  setSearchQuery: (q: string) => void;

  // Routine Draft Actions
  addExerciseToDraft: (slug: string, defaultReps?: string, restSeconds?: number) => void;
  removeExerciseFromDraft: (slug: string) => void;
  updateDraftExercise: (slug: string, patch: Partial<RoutineExerciseItem>) => void;
  clearDraft: () => void;
  loadTemplateIntoDraft: (items: RoutineExerciseItem[]) => void;

  // Persistence & Auth Boundary Actions
  syncFromServer: (uid: string) => Promise<void>;
  clearUserDataOnSignOut: () => void;
  toggleFavorite: (slug: string, isSignedIn: boolean) => Promise<SaveResult>;
  setMastery: (slug: string, level: MasteryLevel, isSignedIn: boolean) => Promise<SaveResult>;
  savePersonalNotes: (slug: string, notes: string, isSignedIn: boolean) => Promise<SaveResult>;
  saveRoutine: (name: string, focus: string, isSignedIn: boolean) => Promise<SaveResult>;
  deleteRoutine: (id: number | string, isSignedIn: boolean) => Promise<boolean>;
  addWorkoutLog: (
    entry: Omit<WorkoutLogItem, 'id' | 'loggedAt'>,
    isSignedIn: boolean
  ) => Promise<SaveResult>;
  deleteWorkoutLog: (id: number | string, isSignedIn: boolean) => Promise<boolean>;
  setSyncError: (err: SyncErrorKey | null) => void;
  clearSyncError: () => void;
}

export const useTrainingStore = create<TrainingState>()(
  persist(
    (set, get) => ({
      activeTab: 'atlas',
      activeExerciseSlug: null,
      theme: 'dark',
      language: 'en',

      bodySide: 'front',
      selectedMuscles: [],
      equipmentFilter: 'All',
      difficultyFilter: 'All',
      mechanicsFilter: 'All',
      favoritesOnly: false,
      searchQuery: '',

      ownerUid: null,
      pendingProgressSlugs: [],
      pendingByUid: {},

      progressBySlug: {},
      routines: createStarterRoutines(),
      workoutLogs: [],
      draftRoutineExercises: [],

      isSyncing: false,
      syncError: null,

      setActiveTab: (activeTab) => set({ activeTab }),
      openExercise: (activeExerciseSlug) => set({ activeExerciseSlug }),

      toggleTheme: () =>
        set((state) => {
          const next = state.theme === 'dark' ? 'light' : 'dark';
          if (typeof document !== 'undefined') {
            document.documentElement.classList.toggle('dark', next === 'dark');
            try {
              localStorage.setItem('kinesis-theme', next);
            } catch {
              // ignore storage failures
            }
          }
          return { theme: next };
        }),

      setLanguage: (language) => set({ language }),

      toggleLanguage: () =>
        set((state) => ({ language: state.language === 'en' ? 'es' : 'en' })),

      setBodySide: (bodySide) => set({ bodySide }),

      toggleMuscle: (muscle) =>
        set((state) => {
          const exists = state.selectedMuscles.includes(muscle);
          return {
            selectedMuscles: exists
              ? state.selectedMuscles.filter((m) => m !== muscle)
              : [...state.selectedMuscles, muscle],
          };
        }),

      setSingleMuscle: (muscle) => set({ selectedMuscles: [muscle] }),

      clearSelectedMuscles: () => set({ selectedMuscles: [] }),

      clearFilters: () =>
        set({
          selectedMuscles: [],
          equipmentFilter: 'All',
          difficultyFilter: 'All',
          mechanicsFilter: 'All',
          favoritesOnly: false,
          searchQuery: '',
        }),

      setEquipmentFilter: (equipmentFilter) => set({ equipmentFilter }),
      setDifficultyFilter: (difficultyFilter) => set({ difficultyFilter }),
      setMechanicsFilter: (mechanicsFilter) => set({ mechanicsFilter }),
      setFavoritesOnly: (favoritesOnly) => set({ favoritesOnly }),
      setSearchQuery: (searchQuery) => set({ searchQuery }),

      addExerciseToDraft: (exerciseSlug, defaultReps = '8–12', restSeconds = 120) =>
        set((state) => {
          if (state.draftRoutineExercises.some((item) => item.exerciseSlug === exerciseSlug)) {
            return state;
          }
          return {
            draftRoutineExercises: [
              ...state.draftRoutineExercises,
              { exerciseSlug, targetSets: 3, targetReps: defaultReps, restSeconds },
            ],
          };
        }),

      removeExerciseFromDraft: (exerciseSlug) =>
        set((state) => ({
          draftRoutineExercises: state.draftRoutineExercises.filter(
            (item) => item.exerciseSlug !== exerciseSlug
          ),
        })),

      updateDraftExercise: (exerciseSlug, patch) =>
        set((state) => {
          const normalizedPatch: Partial<RoutineExerciseItem> = {
            ...patch,
            ...(patch.targetSets !== undefined
              ? { targetSets: Math.min(12, Math.max(1, Math.round(patch.targetSets))) }
              : {}),
          };
          return {
            draftRoutineExercises: state.draftRoutineExercises.map((item) =>
              item.exerciseSlug === exerciseSlug ? { ...item, ...normalizedPatch } : item
            ),
          };
        }),

      clearDraft: () => set({ draftRoutineExercises: [] }),
      loadTemplateIntoDraft: (items) => set({ draftRoutineExercises: items }),

      setSyncError: (syncError) => set({ syncError }),
      clearSyncError: () => set({ syncError: null }),

      clearUserDataOnSignOut: () =>
        set((state) => {
          if (state.ownerUid === null) {
            return { syncError: null };
          }
          const nextPendingByUid = { ...state.pendingByUid };
          const stashed = extractPendingForUid(
            state.routines,
            state.workoutLogs,
            state.progressBySlug,
            state.pendingProgressSlugs,
            nextPendingByUid[state.ownerUid]
          );
          if (stashed) {
            nextPendingByUid[state.ownerUid] = stashed;
          } else {
            delete nextPendingByUid[state.ownerUid];
          }

          return {
            ownerUid: null,
            progressBySlug: {},
            routines: createStarterRoutines(),
            workoutLogs: [],
            draftRoutineExercises: [],
            pendingProgressSlugs: [],
            pendingByUid: nextPendingByUid,
            syncError: null,
          };
        }),

      syncFromServer: async (uid: string) => {
        if (get().isSyncing) return;

        // Isolate previous user's cached state before syncing a different account
        const initialState = get();
        let nextPendingByUid = { ...initialState.pendingByUid };
        const wasDifferentUser = initialState.ownerUid !== null && initialState.ownerUid !== uid;
        const wasGuest = initialState.ownerUid === null;

        if (wasDifferentUser && initialState.ownerUid) {
          const prevStashed = extractPendingForUid(
            initialState.routines,
            initialState.workoutLogs,
            initialState.progressBySlug,
            initialState.pendingProgressSlugs,
            nextPendingByUid[initialState.ownerUid]
          );
          if (prevStashed) {
            nextPendingByUid[initialState.ownerUid] = prevStashed;
          } else {
            delete nextPendingByUid[initialState.ownerUid];
          }
        }

        // Gather local items eligible to upload for this uid
        const stashedForUid = nextPendingByUid[uid];
        const localRoutinesMap = new Map<string | number, SavedRoutine>();
        const localLogsMap = new Map<string | number, WorkoutLogItem>();
        const localProgressCandidates: Record<string, ExerciseProgressItem> = {};
        const explicitPendingSlugs = new Set<string>();

        if (stashedForUid) {
          for (const r of stashedForUid.routines) localRoutinesMap.set(r.id, r);
          for (const l of stashedForUid.workoutLogs) localLogsMap.set(l.id, l);
          for (const [slug, item] of Object.entries(stashedForUid.progressBySlug)) {
            localProgressCandidates[slug] = item;
            explicitPendingSlugs.add(slug);
          }
        }

        if (!wasDifferentUser) {
          for (const r of initialState.routines) {
            if (String(r.id).startsWith('local-')) localRoutinesMap.set(r.id, r);
          }
          for (const l of initialState.workoutLogs) {
            if (String(l.id).startsWith('local-')) localLogsMap.set(l.id, l);
          }
          if (wasGuest) {
            for (const [slug, item] of Object.entries(initialState.progressBySlug)) {
              localProgressCandidates[slug] = item;
            }
          } else {
            for (const slug of initialState.pendingProgressSlugs) {
              if (initialState.progressBySlug[slug]) {
                localProgressCandidates[slug] = initialState.progressBySlug[slug];
                explicitPendingSlugs.add(slug);
              }
            }
          }
        }

        // Immediately clear previous user's visible data if switching accounts
        if (wasDifferentUser) {
          set({
            ownerUid: uid,
            progressBySlug: stashedForUid?.progressBySlug ?? {},
            routines:
              stashedForUid && stashedForUid.routines.length > 0
                ? stashedForUid.routines
                : createStarterRoutines(),
            workoutLogs: stashedForUid?.workoutLogs ?? [],
            draftRoutineExercises: [],
            pendingProgressSlugs: Object.keys(stashedForUid?.progressBySlug ?? {}),
            pendingByUid: nextPendingByUid,
            isSyncing: true,
            syncError: null,
          });
        } else {
          set({ isSyncing: true, syncError: null });
        }

        try {
          const res = await authFetch('/api/training-state');
          if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
          }
          const data = await res.json();

          const serverProgressMap: Record<string, ExerciseProgressItem> = {};
          for (const row of data.progress ?? []) {
            serverProgressMap[row.exerciseSlug] = {
              exerciseSlug: row.exerciseSlug,
              masteryLevel: (row.masteryLevel as MasteryLevel) || 'learning',
              isFavorite: Boolean(row.isFavorite),
              personalNotes: row.personalNotes ?? '',
            };
          }

          const serverRoutines: SavedRoutine[] = (data.routines ?? []).map(
            (r: { id: number; name: string; focus: string; exercisesJson: string; createdAt?: string }) => {
              let parsed: RoutineExerciseItem[] = [];
              try {
                const raw = JSON.parse(r.exercisesJson);
                if (Array.isArray(raw)) parsed = raw;
              } catch {
                parsed = [];
              }
              return {
                id: r.id,
                name: r.name,
                focus: r.focus,
                exercises: parsed,
                createdAt: r.createdAt,
              };
            }
          );

          const serverLogs: WorkoutLogItem[] = (data.workoutLogs ?? []).map(
            (l: {
              id: number;
              exerciseSlug: string;
              weightKg: number;
              reps: number;
              sets: number;
              rpe: number;
              notes: string;
              loggedAt: string;
            }) => ({
              id: l.id,
              exerciseSlug: l.exerciseSlug,
              weightKg: Number(l.weightKg),
              reps: Number(l.reps),
              sets: Number(l.sets),
              rpe: Number(l.rpe),
              notes: l.notes ?? '',
              loggedAt: l.loggedAt,
            })
          );

          let hadPartialError = false;

          // 1. Upload progress that only exists locally or was modified offline
          const remainingPendingProgress: Record<string, ExerciseProgressItem> = {};
          const remainingPendingSlugs: string[] = [];

          for (const [slug, item] of Object.entries(localProgressCandidates)) {
            const existsOnServer = Boolean(serverProgressMap[slug]);
            const shouldUpload = explicitPendingSlugs.has(slug) || !existsOnServer;
            if (!shouldUpload) continue;

            try {
              const upRes = await authFetch('/api/exercise-progress', {
                method: 'POST',
                body: JSON.stringify({
                  exerciseSlug: slug,
                  masteryLevel: item.masteryLevel,
                  isFavorite: item.isFavorite,
                  personalNotes: item.personalNotes.slice(0, 1000),
                }),
              });
              if (!upRes.ok) throw new Error(`HTTP ${upRes.status}`);
              const upData = await upRes.json();
              const row = upData.progress;
              if (row) {
                serverProgressMap[slug] = {
                  exerciseSlug: row.exerciseSlug,
                  masteryLevel: (row.masteryLevel as MasteryLevel) || 'learning',
                  isFavorite: Boolean(row.isFavorite),
                  personalNotes: row.personalNotes ?? '',
                };
              } else {
                serverProgressMap[slug] = item;
              }
            } catch {
              hadPartialError = true;
              remainingPendingProgress[slug] = item;
              remainingPendingSlugs.push(slug);
            }
          }

          // 2. Upload local routines (avoiding duplicates already on server)
          const existingRoutineSigs = new Set(serverRoutines.map(routineSignature));
          const uploadedServerRoutines: SavedRoutine[] = [];
          const remainingLocalRoutines: SavedRoutine[] = [];

          for (const localRoutine of localRoutinesMap.values()) {
            const sig = routineSignature(localRoutine);
            if (existingRoutineSigs.has(sig)) continue;

            try {
              const upRes = await authFetch('/api/routines', {
                method: 'POST',
                body: JSON.stringify({
                  name: localRoutine.name,
                  focus: localRoutine.focus,
                  exercises: localRoutine.exercises,
                }),
              });
              if (!upRes.ok) throw new Error(`HTTP ${upRes.status}`);
              const { routine } = await upRes.json();
              const saved: SavedRoutine = {
                id: routine.id,
                name: routine.name,
                focus: routine.focus,
                exercises: localRoutine.exercises,
                createdAt: routine.createdAt,
              };
              uploadedServerRoutines.push(saved);
              existingRoutineSigs.add(sig);
            } catch {
              hadPartialError = true;
              remainingLocalRoutines.push(localRoutine);
            }
          }

          // 3. Upload local workout logs preserving original loggedAt (avoiding duplicates)
          const uploadedServerLogs: WorkoutLogItem[] = [];
          const remainingLocalLogs: WorkoutLogItem[] = [];

          for (const localLog of localLogsMap.values()) {
            const alreadyOnServer =
              serverLogs.some((s) => isSameLog(s, localLog)) ||
              uploadedServerLogs.some((u) => isSameLog(u, localLog));
            if (alreadyOnServer) continue;

            try {
              const upRes = await authFetch('/api/workout-logs', {
                method: 'POST',
                body: JSON.stringify({
                  exerciseSlug: localLog.exerciseSlug,
                  weightKg: localLog.weightKg,
                  reps: localLog.reps,
                  sets: localLog.sets,
                  rpe: localLog.rpe,
                  notes: localLog.notes,
                  loggedAt: localLog.loggedAt,
                }),
              });
              if (!upRes.ok) throw new Error(`HTTP ${upRes.status}`);
              const { log } = await upRes.json();
              uploadedServerLogs.push({
                id: log.id,
                exerciseSlug: log.exerciseSlug,
                weightKg: Number(log.weightKg),
                reps: Number(log.reps),
                sets: Number(log.sets),
                rpe: Number(log.rpe),
                notes: log.notes ?? '',
                loggedAt: log.loggedAt,
              });
            } catch {
              hadPartialError = true;
              remainingLocalLogs.push(localLog);
            }
          }

          // Merge without duplicates
          const routineById = new Map<number | string, SavedRoutine>();
          for (const r of [...remainingLocalRoutines, ...uploadedServerRoutines, ...serverRoutines]) {
            if (!routineById.has(r.id)) routineById.set(r.id, r);
          }
          const mergedRoutines = Array.from(routineById.values());

          const logById = new Map<number | string, WorkoutLogItem>();
          for (const l of [...remainingLocalLogs, ...uploadedServerLogs, ...serverLogs]) {
            if (!logById.has(l.id)) logById.set(l.id, l);
          }
          const mergedLogs = Array.from(logById.values()).sort(
            (a, b) => new Date(b.loggedAt).getTime() - new Date(a.loggedAt).getTime()
          );

          delete nextPendingByUid[uid];

          set({
            ownerUid: uid,
            progressBySlug: { ...serverProgressMap, ...remainingPendingProgress },
            routines: mergedRoutines.length > 0 ? mergedRoutines : createStarterRoutines(),
            workoutLogs: mergedLogs,
            pendingProgressSlugs: remainingPendingSlugs,
            pendingByUid: nextPendingByUid,
            isSyncing: false,
            syncError: hadPartialError ? 'syncFailed' : null,
          });
        } catch (err) {
          set({
            ownerUid: uid,
            pendingByUid: nextPendingByUid,
            isSyncing: false,
            syncError: isBrowserOffline() ? null : 'syncFailed',
          });
          if (!isNetworkFailure(err)) {
            console.error('Training state sync failed:', err);
          }
        }
      },

      toggleFavorite: async (slug, isSignedIn) => {
        const previous = get().progressBySlug[slug];
        const current = previous ?? {
          exerciseSlug: slug,
          masteryLevel: 'learning' as MasteryLevel,
          isFavorite: false,
          personalNotes: '',
        };
        const nextFav = !current.isFavorite;
        set((state) => ({
          progressBySlug: {
            ...state.progressBySlug,
            [slug]: { ...current, isFavorite: nextFav },
          },
        }));

        if (!isSignedIn) return 'saved';

        if (isBrowserOffline()) {
          set((state) => ({
            pendingProgressSlugs: state.pendingProgressSlugs.includes(slug)
              ? state.pendingProgressSlugs
              : [...state.pendingProgressSlugs, slug],
          }));
          return 'queued';
        }

        try {
          const res = await authFetch('/api/exercise-progress', {
            method: 'POST',
            body: JSON.stringify({ exerciseSlug: slug, isFavorite: nextFav }),
          });
          if (!res.ok) {
            set((state) => {
              const nextMap = { ...state.progressBySlug };
              if (previous) nextMap[slug] = previous;
              else delete nextMap[slug];
              return { progressBySlug: nextMap, syncError: 'favoriteFailed' };
            });
            return 'error';
          }
          set((state) => ({
            pendingProgressSlugs: state.pendingProgressSlugs.filter((s) => s !== slug),
            syncError: null,
          }));
          return 'saved';
        } catch (err) {
          if (isNetworkFailure(err)) {
            set((state) => ({
              pendingProgressSlugs: state.pendingProgressSlugs.includes(slug)
                ? state.pendingProgressSlugs
                : [...state.pendingProgressSlugs, slug],
            }));
            return 'queued';
          }
          set((state) => {
            const nextMap = { ...state.progressBySlug };
            if (previous) nextMap[slug] = previous;
            else delete nextMap[slug];
            return { progressBySlug: nextMap, syncError: 'favoriteFailed' };
          });
          return 'error';
        }
      },

      setMastery: async (slug, masteryLevel, isSignedIn) => {
        const previous = get().progressBySlug[slug];
        const current = previous ?? {
          exerciseSlug: slug,
          masteryLevel: 'learning' as MasteryLevel,
          isFavorite: false,
          personalNotes: '',
        };
        set((state) => ({
          progressBySlug: {
            ...state.progressBySlug,
            [slug]: { ...current, masteryLevel },
          },
        }));

        if (!isSignedIn) return 'saved';

        if (isBrowserOffline()) {
          set((state) => ({
            pendingProgressSlugs: state.pendingProgressSlugs.includes(slug)
              ? state.pendingProgressSlugs
              : [...state.pendingProgressSlugs, slug],
          }));
          return 'queued';
        }

        try {
          const res = await authFetch('/api/exercise-progress', {
            method: 'POST',
            body: JSON.stringify({ exerciseSlug: slug, masteryLevel }),
          });
          if (!res.ok) {
            set((state) => {
              const nextMap = { ...state.progressBySlug };
              if (previous) nextMap[slug] = previous;
              else delete nextMap[slug];
              return { progressBySlug: nextMap, syncError: 'masteryFailed' };
            });
            return 'error';
          }
          set((state) => ({
            pendingProgressSlugs: state.pendingProgressSlugs.filter((s) => s !== slug),
            syncError: null,
          }));
          return 'saved';
        } catch (err) {
          if (isNetworkFailure(err)) {
            set((state) => ({
              pendingProgressSlugs: state.pendingProgressSlugs.includes(slug)
                ? state.pendingProgressSlugs
                : [...state.pendingProgressSlugs, slug],
            }));
            return 'queued';
          }
          set((state) => {
            const nextMap = { ...state.progressBySlug };
            if (previous) nextMap[slug] = previous;
            else delete nextMap[slug];
            return { progressBySlug: nextMap, syncError: 'masteryFailed' };
          });
          return 'error';
        }
      },

      savePersonalNotes: async (slug, rawNotes, isSignedIn) => {
        const personalNotes = rawNotes.slice(0, 1000);
        const previous = get().progressBySlug[slug];
        const current = previous ?? {
          exerciseSlug: slug,
          masteryLevel: 'learning' as MasteryLevel,
          isFavorite: false,
          personalNotes: '',
        };
        set((state) => ({
          progressBySlug: {
            ...state.progressBySlug,
            [slug]: { ...current, personalNotes },
          },
        }));

        if (!isSignedIn) return 'saved';

        if (isBrowserOffline()) {
          set((state) => ({
            pendingProgressSlugs: state.pendingProgressSlugs.includes(slug)
              ? state.pendingProgressSlugs
              : [...state.pendingProgressSlugs, slug],
          }));
          return 'queued';
        }

        try {
          const res = await authFetch('/api/exercise-progress', {
            method: 'POST',
            body: JSON.stringify({ exerciseSlug: slug, personalNotes }),
          });
          if (!res.ok) {
            set((state) => {
              const nextMap = { ...state.progressBySlug };
              if (previous) nextMap[slug] = previous;
              else delete nextMap[slug];
              return { progressBySlug: nextMap, syncError: 'notesFailed' };
            });
            return 'error';
          }
          set((state) => ({
            pendingProgressSlugs: state.pendingProgressSlugs.filter((s) => s !== slug),
            syncError: null,
          }));
          return 'saved';
        } catch (err) {
          if (isNetworkFailure(err)) {
            set((state) => ({
              pendingProgressSlugs: state.pendingProgressSlugs.includes(slug)
                ? state.pendingProgressSlugs
                : [...state.pendingProgressSlugs, slug],
            }));
            return 'queued';
          }
          set((state) => {
            const nextMap = { ...state.progressBySlug };
            if (previous) nextMap[slug] = previous;
            else delete nextMap[slug];
            return { progressBySlug: nextMap, syncError: 'notesFailed' };
          });
          return 'error';
        }
      },

      saveRoutine: async (name, focus, isSignedIn) => {
        const exercises = get().draftRoutineExercises;
        const cleanName = name.trim();
        if (!cleanName || exercises.length === 0) return 'error';

        const saveLocallyPending = () => {
          const localRoutine: SavedRoutine = {
            id: makeLocalId('local-routine'),
            name: cleanName,
            focus,
            exercises,
            createdAt: new Date().toISOString(),
          };
          set((state) => ({
            routines: [
              localRoutine,
              ...state.routines.filter((r) => !String(r.id).startsWith('starter-')),
            ],
            draftRoutineExercises: [],
            syncError: null,
          }));
        };

        if (!isSignedIn) {
          const localRoutine: SavedRoutine = {
            id: makeLocalId('local-routine'),
            name: cleanName,
            focus,
            exercises,
            createdAt: new Date().toISOString(),
          };
          set((state) => ({
            routines: [localRoutine, ...state.routines],
            draftRoutineExercises: [],
          }));
          return 'saved';
        }

        if (isBrowserOffline()) {
          saveLocallyPending();
          return 'queued';
        }

        try {
          const res = await authFetch('/api/routines', {
            method: 'POST',
            body: JSON.stringify({ name: cleanName, focus, exercises }),
          });
          if (!res.ok) {
            set({ syncError: 'saveRoutineFailed' });
            return 'error';
          }
          const { routine } = await res.json();
          const saved: SavedRoutine = {
            id: routine.id,
            name: routine.name,
            focus: routine.focus,
            exercises,
            createdAt: routine.createdAt,
          };
          set((state) => ({
            routines: [saved, ...state.routines.filter((r) => !String(r.id).startsWith('starter-'))],
            draftRoutineExercises: [],
            syncError: null,
          }));
          return 'saved';
        } catch (err) {
          if (isNetworkFailure(err)) {
            saveLocallyPending();
            return 'queued';
          }
          set({ syncError: 'saveRoutineFailed' });
          return 'error';
        }
      },

      deleteRoutine: async (id, isSignedIn) => {
        const prevRoutines = get().routines;
        const removedIndex = prevRoutines.findIndex((r) => r.id === id);
        if (removedIndex === -1) return false;
        const removedItem = prevRoutines[removedIndex];

        set((state) => ({
          routines: state.routines.filter((r) => r.id !== id),
        }));

        if (isSignedIn && typeof id === 'number') {
          try {
            const res = await authFetch(`/api/routines/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            set({ syncError: null });
            return true;
          } catch {
            set((state) => {
              if (state.routines.some((r) => r.id === id)) {
                return { syncError: 'deleteRoutineFailed' };
              }
              const restored = [...state.routines];
              restored.splice(Math.min(removedIndex, restored.length), 0, removedItem);
              return { routines: restored, syncError: 'deleteRoutineFailed' };
            });
            return false;
          }
        }
        return true;
      },

      addWorkoutLog: async (entry, isSignedIn) => {
        const loggedAt = new Date().toISOString();

        const saveLocallyPending = () => {
          const localLog: WorkoutLogItem = {
            ...entry,
            id: makeLocalId('local-log'),
            loggedAt,
          };
          set((state) => ({
            workoutLogs: [localLog, ...state.workoutLogs],
            syncError: null,
          }));
        };

        if (!isSignedIn) {
          saveLocallyPending();
          return 'saved';
        }

        if (isBrowserOffline()) {
          saveLocallyPending();
          return 'queued';
        }

        try {
          const res = await authFetch('/api/workout-logs', {
            method: 'POST',
            body: JSON.stringify({ ...entry, loggedAt }),
          });
          if (!res.ok) {
            set({ syncError: 'logWorkoutFailed' });
            return 'error';
          }
          const { log } = await res.json();
          const saved: WorkoutLogItem = {
            id: log.id,
            exerciseSlug: log.exerciseSlug,
            weightKg: Number(log.weightKg),
            reps: Number(log.reps),
            sets: Number(log.sets),
            rpe: Number(log.rpe),
            notes: log.notes ?? '',
            loggedAt: log.loggedAt,
          };
          set((state) => ({
            workoutLogs: [saved, ...state.workoutLogs],
            syncError: null,
          }));
          return 'saved';
        } catch (err) {
          if (isNetworkFailure(err)) {
            saveLocallyPending();
            return 'queued';
          }
          set({ syncError: 'logWorkoutFailed' });
          return 'error';
        }
      },

      deleteWorkoutLog: async (id, isSignedIn) => {
        const prevLogs = get().workoutLogs;
        const removedIndex = prevLogs.findIndex((l) => l.id === id);
        if (removedIndex === -1) return false;
        const removedItem = prevLogs[removedIndex];

        set((state) => ({
          workoutLogs: state.workoutLogs.filter((l) => l.id !== id),
        }));

        if (isSignedIn && typeof id === 'number') {
          try {
            const res = await authFetch(`/api/workout-logs/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            set({ syncError: null });
            return true;
          } catch {
            set((state) => {
              if (state.workoutLogs.some((l) => l.id === id)) {
                return { syncError: 'deleteLogFailed' };
              }
              const restored = [...state.workoutLogs];
              restored.splice(Math.min(removedIndex, restored.length), 0, removedItem);
              return { workoutLogs: restored, syncError: 'deleteLogFailed' };
            });
            return false;
          }
        }
        return true;
      },
    }),
    {
      name: 'kinesis-atlas-store-v1',
      partialize: (state) => ({
        theme: state.theme,
        language: state.language,
        ownerUid: state.ownerUid,
        pendingProgressSlugs: state.pendingProgressSlugs,
        pendingByUid: state.pendingByUid,
        progressBySlug: state.progressBySlug,
        routines: state.routines,
        workoutLogs: state.workoutLogs,
        draftRoutineExercises: state.draftRoutineExercises,
      }),
    }
  )
);
