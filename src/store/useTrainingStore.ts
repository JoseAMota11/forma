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

type ProgressField = 'masteryLevel' | 'isFavorite' | 'personalNotes';
const ALL_PROGRESS_FIELDS: ProgressField[] = ['masteryLevel', 'isFavorite', 'personalNotes'];

interface PendingUserUpload {
  routines: SavedRoutine[];
  workoutLogs: WorkoutLogItem[];
  progressBySlug: Record<string, ExerciseProgressItem>;
  // Which fields of each pending progress item were changed locally (missing = all)
  progressFields?: Record<string, ProgressField[]>;
  // Slugs that came from guest mode: uploaded only if the server has nothing for them
  guestSlugs?: string[];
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

function isLocalId(id: number | string): boolean {
  return String(id).startsWith('local-');
}

function mergeById<T extends { id: number | string }>(...lists: T[][]): T[] {
  const byId = new Map<number | string, T>();
  for (const item of lists.flat()) {
    if (!byId.has(item.id)) byId.set(item.id, item);
  }
  return Array.from(byId.values());
}

function sortLogs(logs: WorkoutLogItem[]): WorkoutLogItem[] {
  return [...logs].sort((a, b) => new Date(b.loggedAt).getTime() - new Date(a.loggedAt).getTime());
}

function withStarterFallback(routines: SavedRoutine[]): SavedRoutine[] {
  const own = routines.filter((r) => !String(r.id).startsWith('starter-'));
  return own.length > 0 ? own : createStarterRoutines();
}

function pickFields(
  item: ExerciseProgressItem,
  fields: ProgressField[]
): Partial<ExerciseProgressItem> {
  return Object.fromEntries(fields.map((f) => [f, item[f]]));
}

function sameFields(a: ExerciseProgressItem, b: ExerciseProgressItem, fields: ProgressField[]) {
  return fields.every((f) => a[f] === b[f]);
}

function unionFields(a: ProgressField[], b: ProgressField[]): ProgressField[] {
  return Array.from(new Set([...a, ...b]));
}

interface UserData {
  progressBySlug: Record<string, ExerciseProgressItem>;
  routines: SavedRoutine[];
  workoutLogs: WorkoutLogItem[];
  pendingProgressSlugs: string[];
  pendingProgressFields: Record<string, ProgressField[]>;
  guestProgressSlugs: string[];
}

function emptyUserData(): UserData {
  return {
    progressBySlug: {},
    routines: createStarterRoutines(),
    workoutLogs: [],
    pendingProgressSlugs: [],
    pendingProgressFields: {},
    guestProgressSlugs: [],
  };
}

/** Everything in `data` that has not reached the server yet. */
function extractPending(data: UserData, existing?: PendingUserUpload): PendingUserUpload | null {
  const routines = mergeById(
    data.routines.filter((r) => isLocalId(r.id)),
    existing?.routines ?? []
  );
  const workoutLogs = mergeById(
    data.workoutLogs.filter((l) => isLocalId(l.id)),
    existing?.workoutLogs ?? []
  );
  const progressBySlug = { ...(existing?.progressBySlug ?? {}) };
  const progressFields = { ...(existing?.progressFields ?? {}) };
  const guestSlugs = new Set(existing?.guestSlugs ?? []);

  for (const slug of data.guestProgressSlugs) {
    if (!data.progressBySlug[slug]) continue;
    progressBySlug[slug] = data.progressBySlug[slug];
    guestSlugs.add(slug);
  }
  for (const slug of data.pendingProgressSlugs) {
    if (!data.progressBySlug[slug]) continue;
    progressBySlug[slug] = data.progressBySlug[slug];
    progressFields[slug] = data.pendingProgressFields[slug] ?? ALL_PROGRESS_FIELDS;
    guestSlugs.delete(slug);
  }

  if (!routines.length && !workoutLogs.length && !Object.keys(progressBySlug).length) {
    return null;
  }
  return { routines, workoutLogs, progressBySlug, progressFields, guestSlugs: [...guestSlugs] };
}

/** Puts a user's stashed (not yet uploaded) items back into their visible data. */
function restorePending(data: UserData, stash: PendingUserUpload): UserData {
  const progressBySlug = { ...data.progressBySlug };
  const pending = new Set(data.pendingProgressSlugs);
  const guest = new Set(data.guestProgressSlugs);
  const fields = { ...data.pendingProgressFields };

  for (const [slug, item] of Object.entries(stash.progressBySlug)) {
    if (stash.guestSlugs?.includes(slug)) {
      if (!progressBySlug[slug]) {
        progressBySlug[slug] = item;
        guest.add(slug);
      }
      continue;
    }
    const changed = stash.progressFields?.[slug] ?? ALL_PROGRESS_FIELDS;
    progressBySlug[slug] = { ...(progressBySlug[slug] ?? item), ...pickFields(item, changed) };
    fields[slug] = unionFields(fields[slug] ?? [], changed);
    pending.add(slug);
    guest.delete(slug);
  }

  return {
    progressBySlug,
    routines: mergeById(stash.routines, data.routines),
    workoutLogs: sortLogs(mergeById(stash.workoutLogs, data.workoutLogs)),
    pendingProgressSlugs: [...pending],
    pendingProgressFields: fields,
    guestProgressSlugs: [...guest],
  };
}

// Bumped whenever the signed-in account changes, so older syncs stop uploading
let sessionId = 0;
// Syncs run one at a time so the same pending item is never uploaded twice
let syncQueue: Promise<void> = Promise.resolve();
let scheduledSync: { session: number; promise: Promise<void> } | null = null;
// Server ids deleted in this tab, so an older server snapshot cannot bring them back
const deletedKeys = new Set<string>();

async function requestJson(url: string, init?: RequestInit) {
  const res = await authFetch(url, init);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function toRoutine(
  r: { id: number; name: string; focus: string; exercisesJson?: string; createdAt?: string },
  exercises?: RoutineExerciseItem[]
): SavedRoutine {
  let parsed: RoutineExerciseItem[] = exercises ?? [];
  if (!exercises) {
    try {
      const raw = JSON.parse(r.exercisesJson ?? '[]');
      if (Array.isArray(raw)) parsed = raw;
    } catch {
      parsed = [];
    }
  }
  return { id: r.id, name: r.name, focus: r.focus, exercises: parsed, createdAt: r.createdAt };
}

function toLog(l: WorkoutLogItem): WorkoutLogItem {
  return {
    id: l.id,
    exerciseSlug: l.exerciseSlug,
    weightKg: Number(l.weightKg),
    reps: Number(l.reps),
    sets: Number(l.sets),
    rpe: Number(l.rpe),
    notes: l.notes ?? '',
    loggedAt: l.loggedAt,
  };
}

function toProgress(row: ExerciseProgressItem): ExerciseProgressItem {
  return {
    exerciseSlug: row.exerciseSlug,
    masteryLevel: row.masteryLevel || 'learning',
    isFavorite: Boolean(row.isFavorite),
    personalNotes: row.personalNotes ?? '',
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
  pendingProgressFields: Record<string, ProgressField[]>;
  guestProgressSlugs: string[];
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
    (set, get) => {
      /** Adds an unsynced item for a user who is no longer the visible one. */
      const stashForUid = (uid: string, extra: Partial<UserData>) =>
        set((state) => {
          const stash = extractPending(
            { ...emptyUserData(), routines: [], ...extra },
            state.pendingByUid[uid]
          );
          return stash ? { pendingByUid: { ...state.pendingByUid, [uid]: stash } } : {};
        });

      const markProgressPending = (slug: string, fields: ProgressField[]) =>
        set((state) => ({
          pendingProgressSlugs: state.pendingProgressSlugs.includes(slug)
            ? state.pendingProgressSlugs
            : [...state.pendingProgressSlugs, slug],
          pendingProgressFields: {
            ...state.pendingProgressFields,
            [slug]: unionFields(state.pendingProgressFields[slug] ?? [], fields),
          },
          guestProgressSlugs: state.guestProgressSlugs.filter((s) => s !== slug),
        }));

      /** Clears the pending mark, unless the item changed again while it was uploading. */
      const commitProgress = (
        uid: string,
        slug: string,
        sent: ExerciseProgressItem,
        fields: ProgressField[]
      ) =>
        set((state) => {
          const patch: Partial<TrainingState> = {};
          const stash = state.pendingByUid[uid];
          if (stash?.progressBySlug[slug] && sameFields(stash.progressBySlug[slug], sent, fields)) {
            const progressBySlug = { ...stash.progressBySlug };
            delete progressBySlug[slug];
            patch.pendingByUid = { ...state.pendingByUid, [uid]: { ...stash, progressBySlug } };
          }
          const current = state.progressBySlug[slug];
          if (state.ownerUid === uid && current && sameFields(current, sent, fields)) {
            const pendingProgressFields = { ...state.pendingProgressFields };
            delete pendingProgressFields[slug];
            patch.pendingProgressFields = pendingProgressFields;
            patch.pendingProgressSlugs = state.pendingProgressSlugs.filter((s) => s !== slug);
            patch.guestProgressSlugs = state.guestProgressSlugs.filter((s) => s !== slug);
          }
          return patch;
        });

      /** Swaps an uploaded local item for its server copy, wherever it currently lives. */
      const commitUpload = async <K extends 'routines' | 'workoutLogs'>(
        uid: string,
        session: number,
        key: K,
        localId: number | string,
        saved: TrainingState[K][number]
      ) => {
        const stash = get().pendingByUid[uid];
        if (stash) {
          set((state) => ({
            pendingByUid: {
              ...state.pendingByUid,
              [uid]: { ...stash, [key]: stash[key].filter((i) => i.id !== localId) },
            },
          }));
        }
        if (get().ownerUid !== uid) return;
        const list = get()[key] as { id: number | string }[];
        if (list.some((i) => i.id === localId)) {
          set({
            [key]: list.map((i) => (i.id === localId ? saved : i)),
          } as unknown as Partial<TrainingState>);
        } else if (session === sessionId) {
          // The user deleted it while it was uploading
          const path = key === 'routines' ? 'routines' : 'workout-logs';
          deletedKeys.add(`${key}:${saved.id}`);
          await requestJson(`/api/${path}/${saved.id}`, { method: 'DELETE' });
        }
      };

      const runSync = async (uid: string, session: number) => {
        const isStale = () => session !== sessionId;
        if (isStale()) return;
        const atStart = get();

        try {
          const data = await requestJson('/api/training-state');
          if (isStale()) return;

          const serverProgress: Record<string, ExerciseProgressItem> = {};
          for (const row of data.progress ?? []) {
            serverProgress[row.exerciseSlug] = toProgress(row);
          }
          const serverRoutines: SavedRoutine[] = (data.routines ?? [])
            .map((r: Parameters<typeof toRoutine>[0]) => toRoutine(r))
            .filter((r: SavedRoutine) => !deletedKeys.has(`routines:${r.id}`));
          const serverLogs: WorkoutLogItem[] = (data.workoutLogs ?? [])
            .map(toLog)
            .filter((l: WorkoutLogItem) => !deletedKeys.has(`workoutLogs:${l.id}`));

          // Merge into the CURRENT state, which may have changed during the request
          set((state) => {
            const progressBySlug = { ...serverProgress };
            const guest = state.guestProgressSlugs.filter(
              (slug) => !serverProgress[slug] && state.progressBySlug[slug]
            );
            for (const [slug, item] of Object.entries(state.progressBySlug)) {
              if (guest.includes(slug)) {
                progressBySlug[slug] = item;
              } else if (state.pendingProgressSlugs.includes(slug)) {
                const fields = state.pendingProgressFields[slug] ?? ALL_PROGRESS_FIELDS;
                progressBySlug[slug] = {
                  ...(serverProgress[slug] ?? item),
                  ...pickFields(item, fields),
                };
              } else if (item !== atStart.progressBySlug[slug]) {
                progressBySlug[slug] = item;
              }
            }

            const addedSince = <T extends { id: number | string }>(now: T[], before: T[]) =>
              now.filter((i) => typeof i.id === 'number' && !before.some((b) => b.id === i.id));

            // Drop local copies the server already has (e.g. the response was lost)
            const signatures = new Set(serverRoutines.map(routineSignature));
            const localRoutines = state.routines.filter(
              (r) => isLocalId(r.id) && !signatures.has(routineSignature(r))
            );
            const localLogs = state.workoutLogs.filter(
              (l) => isLocalId(l.id) && !serverLogs.some((s) => isSameLog(s, l))
            );

            return {
              progressBySlug,
              guestProgressSlugs: guest,
              routines: withStarterFallback(
                mergeById(localRoutines, addedSince(state.routines, atStart.routines), serverRoutines)
              ),
              workoutLogs: sortLogs(
                mergeById(localLogs, addedSince(state.workoutLogs, atStart.workoutLogs), serverLogs)
              ),
            };
          });

          let failed = false;

          for (const slug of [...get().guestProgressSlugs, ...get().pendingProgressSlugs]) {
            if (isStale()) return;
            const item = get().progressBySlug[slug];
            if (!item) continue;
            const fields = get().pendingProgressFields[slug] ?? ALL_PROGRESS_FIELDS;
            try {
              await requestJson('/api/exercise-progress', {
                method: 'POST',
                body: JSON.stringify({ exerciseSlug: slug, ...pickFields(item, fields) }),
              });
              commitProgress(uid, slug, item, fields);
            } catch {
              failed = true;
            }
          }

          for (const local of get().routines.filter((r) => isLocalId(r.id))) {
            if (isStale()) return;
            if (!get().routines.some((r) => r.id === local.id)) continue;
            try {
              const { routine } = await requestJson('/api/routines', {
                method: 'POST',
                body: JSON.stringify({
                  name: local.name,
                  focus: local.focus,
                  exercises: local.exercises,
                }),
              });
              await commitUpload(uid, session, 'routines', local.id, toRoutine(routine, local.exercises));
            } catch {
              failed = true;
            }
          }

          for (const local of get().workoutLogs.filter((l) => isLocalId(l.id))) {
            if (isStale()) return;
            if (!get().workoutLogs.some((l) => l.id === local.id)) continue;
            const { id: _localId, ...entry } = local;
            try {
              const { log } = await requestJson('/api/workout-logs', {
                method: 'POST',
                body: JSON.stringify(entry),
              });
              await commitUpload(uid, session, 'workoutLogs', local.id, toLog(log));
            } catch {
              failed = true;
            }
          }

          if (!isStale()) set({ syncError: failed ? 'syncFailed' : null });
        } catch (err) {
          if (isStale()) return;
          set({ syncError: isBrowserOffline() ? null : 'syncFailed' });
          if (!isNetworkFailure(err)) {
            console.error('Training state sync failed:', err);
          }
        }
      };

      /** Applies a progress change locally and sends it to the server when signed in. */
      const updateProgress = async (
        slug: string,
        change: Partial<Pick<ExerciseProgressItem, ProgressField>>,
        isSignedIn: boolean,
        errorKey: SyncErrorKey
      ): Promise<SaveResult> => {
        const previous = get().progressBySlug[slug];
        const next: ExerciseProgressItem = {
          ...(previous ?? {
            exerciseSlug: slug,
            masteryLevel: 'learning' as MasteryLevel,
            isFavorite: false,
            personalNotes: '',
          }),
          ...change,
        };
        set((state) => ({ progressBySlug: { ...state.progressBySlug, [slug]: next } }));

        const uid = get().ownerUid;
        if (!isSignedIn || !uid) return 'saved';

        // Include earlier changes to this exercise that are still waiting to upload
        const unsent = get().guestProgressSlugs.includes(slug)
          ? ALL_PROGRESS_FIELDS
          : get().pendingProgressSlugs.includes(slug)
            ? (get().pendingProgressFields[slug] ?? ALL_PROGRESS_FIELDS)
            : [];
        const fields = unionFields(unsent, Object.keys(change) as ProgressField[]);

        const queue = (): SaveResult => {
          if (get().ownerUid === uid) {
            markProgressPending(slug, fields);
          } else {
            stashForUid(uid, {
              progressBySlug: { [slug]: next },
              pendingProgressSlugs: [slug],
              pendingProgressFields: { [slug]: fields },
            });
          }
          return 'queued';
        };
        const fail = (): SaveResult => {
          set((state) => {
            if (state.ownerUid !== uid || state.progressBySlug[slug] !== next) {
              return { syncError: errorKey };
            }
            const progressBySlug = { ...state.progressBySlug };
            if (previous) progressBySlug[slug] = previous;
            else delete progressBySlug[slug];
            return { progressBySlug, syncError: errorKey };
          });
          return 'error';
        };

        if (isBrowserOffline()) return queue();
        try {
          const res = await authFetch('/api/exercise-progress', {
            method: 'POST',
            body: JSON.stringify({ exerciseSlug: slug, ...pickFields(next, fields) }),
          });
          if (!res.ok) return fail();
          commitProgress(uid, slug, next, fields);
          set({ syncError: null });
          return 'saved';
        } catch (err) {
          return isNetworkFailure(err) ? queue() : fail();
        }
      };

      return {
      activeTab: 'atlas',
      activeExerciseSlug: null,
      theme: 'light',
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
      pendingProgressFields: {},
      guestProgressSlugs: [],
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

      clearUserDataOnSignOut: () => {
        const uid = get().ownerUid;
        if (uid === null) {
          set({ syncError: null });
          return;
        }
        sessionId += 1;
        set((state) => {
          const pendingByUid = { ...state.pendingByUid };
          const stash = extractPending(state, pendingByUid[uid]);
          if (stash) pendingByUid[uid] = stash;
          else delete pendingByUid[uid];
          return {
            ...emptyUserData(),
            ownerUid: null,
            draftRoutineExercises: [],
            pendingByUid,
            isSyncing: false,
            syncError: null,
          };
        });
      },

      syncFromServer: (uid: string) => {
        const owner = get().ownerUid;
        // Switching accounts without an explicit sign-out: set the old data aside first
        if (owner !== null && owner !== uid) get().clearUserDataOnSignOut();

        // Take ownership right away, so nothing is lost if the request below fails
        set((state) => {
          const pendingByUid = { ...state.pendingByUid };
          let data: UserData = {
            progressBySlug: state.progressBySlug,
            routines: state.routines,
            workoutLogs: state.workoutLogs,
            pendingProgressSlugs: state.pendingProgressSlugs,
            pendingProgressFields: state.pendingProgressFields,
            guestProgressSlugs:
              state.ownerUid === null
                ? Object.keys(state.progressBySlug)
                : state.guestProgressSlugs,
          };
          const stash = pendingByUid[uid];
          if (stash) data = restorePending(data, stash);
          delete pendingByUid[uid];
          return { ...data, ownerUid: uid, pendingByUid };
        });

        if (scheduledSync?.session === sessionId) return scheduledSync.promise;

        const session = sessionId;
        set({ isSyncing: true, syncError: null });
        const promise = syncQueue
          .then(() => runSync(uid, session))
          .finally(() => {
            if (scheduledSync?.promise !== promise) return;
            scheduledSync = null;
            set({ isSyncing: false });
          });
        scheduledSync = { session, promise };
        syncQueue = promise.catch(() => {});
        return promise;
      },

      toggleFavorite: (slug, isSignedIn) =>
        updateProgress(
          slug,
          { isFavorite: !get().progressBySlug[slug]?.isFavorite },
          isSignedIn,
          'favoriteFailed'
        ),

      setMastery: (slug, masteryLevel, isSignedIn) =>
        updateProgress(slug, { masteryLevel }, isSignedIn, 'masteryFailed'),

      savePersonalNotes: (slug, notes, isSignedIn) =>
        updateProgress(slug, { personalNotes: notes.slice(0, 1000) }, isSignedIn, 'notesFailed'),

      saveRoutine: async (name, focus, isSignedIn) => {
        const exercises = get().draftRoutineExercises;
        const cleanName = name.trim();
        if (!cleanName || exercises.length === 0) return 'error';

        const uid = get().ownerUid;

        const saveLocallyPending = () => {
          const localRoutine: SavedRoutine = {
            id: makeLocalId('local-routine'),
            name: cleanName,
            focus,
            exercises,
            createdAt: new Date().toISOString(),
          };
          if (uid && get().ownerUid !== uid) {
            stashForUid(uid, { routines: [localRoutine] });
            return;
          }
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
          if (get().ownerUid !== uid) return 'saved';
          set((state) => ({
            routines: mergeById(
              [saved],
              state.routines.filter((r) => !String(r.id).startsWith('starter-'))
            ),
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
        const uid = get().ownerUid;
        deletedKeys.add(`routines:${id}`);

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
            deletedKeys.delete(`routines:${id}`);
            set((state) => {
              if (state.ownerUid !== uid || state.routines.some((r) => r.id === id)) {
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
        const uid = get().ownerUid;

        const saveLocallyPending = () => {
          const localLog: WorkoutLogItem = {
            ...entry,
            id: makeLocalId('local-log'),
            loggedAt,
          };
          if (uid && get().ownerUid !== uid) {
            stashForUid(uid, { workoutLogs: [localLog] });
            return;
          }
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
          if (get().ownerUid !== uid) return 'saved';
          set((state) => ({
            workoutLogs: mergeById([saved], state.workoutLogs),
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
        const uid = get().ownerUid;
        deletedKeys.add(`workoutLogs:${id}`);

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
            deletedKeys.delete(`workoutLogs:${id}`);
            set((state) => {
              if (state.ownerUid !== uid || state.workoutLogs.some((l) => l.id === id)) {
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
      };
    },
    {
      name: 'kinesis-atlas-store-v1',
      partialize: (state) => ({
        theme: state.theme,
        language: state.language,
        ownerUid: state.ownerUid,
        pendingProgressSlugs: state.pendingProgressSlugs,
        pendingProgressFields: state.pendingProgressFields,
        guestProgressSlugs: state.guestProgressSlugs,
        pendingByUid: state.pendingByUid,
        progressBySlug: state.progressBySlug,
        routines: state.routines,
        workoutLogs: state.workoutLogs,
        draftRoutineExercises: state.draftRoutineExercises,
      }),
    }
  )
);
