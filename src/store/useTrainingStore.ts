import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DifficultyLevel, EquipmentType, MuscleId } from '../data/exercises';
import type { Language } from '../i18n/translations';
import { authFetch } from '../lib/firebase';

export type MasteryLevel = 'learning' | 'proficient' | 'mastered';
export type AppTab = 'atlas' | 'progressions' | 'routines' | 'log';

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

  // User Training Data (Zustand persisted + Cloud SQL synced when authenticated)
  progressBySlug: Record<string, ExerciseProgressItem>;
  routines: SavedRoutine[];
  workoutLogs: WorkoutLogItem[];
  draftRoutineExercises: RoutineExerciseItem[];

  // Sync status
  isSyncing: boolean;
  syncError: string | null;

  // Filter & UI Actions
  setActiveTab: (tab: AppTab) => void;
  openExercise: (slug: string | null) => void;
  toggleTheme: () => void;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  setBodySide: (side: 'front' | 'back') => void;
  toggleMuscle: (muscle: MuscleId) => void;
  setSingleMuscle: (muscle: MuscleId) => void;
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

  // Persistence Actions (Local + Cloud SQL when signed in)
  syncFromServer: () => Promise<void>;
  toggleFavorite: (slug: string, isSignedIn: boolean) => Promise<void>;
  setMastery: (slug: string, level: MasteryLevel, isSignedIn: boolean) => Promise<void>;
  savePersonalNotes: (slug: string, notes: string, isSignedIn: boolean) => Promise<void>;
  saveRoutine: (name: string, focus: string, isSignedIn: boolean) => Promise<void>;
  deleteRoutine: (id: number | string, isSignedIn: boolean) => Promise<void>;
  addWorkoutLog: (
    entry: Omit<WorkoutLogItem, 'id' | 'loggedAt'>,
    isSignedIn: boolean
  ) => Promise<void>;
  deleteWorkoutLog: (id: number | string, isSignedIn: boolean) => Promise<void>;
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

      progressBySlug: {},
      routines: [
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
          createdAt: new Date().toISOString(),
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
          createdAt: new Date().toISOString(),
        },
      ],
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
        set((state) => ({
          draftRoutineExercises: state.draftRoutineExercises.map((item) =>
            item.exerciseSlug === exerciseSlug ? { ...item, ...patch } : item
          ),
        })),

      clearDraft: () => set({ draftRoutineExercises: [] }),
      loadTemplateIntoDraft: (items) => set({ draftRoutineExercises: items }),

      clearSyncError: () => set({ syncError: null }),

      syncFromServer: async () => {
        set({ isSyncing: true, syncError: null });
        try {
          const res = await authFetch('/api/training-state');
          if (!res.ok) {
            const payload = await res.json().catch(() => ({}));
            throw new Error(payload.error || 'Could not sync saved data.');
          }
          const data = await res.json();

          const progressMap: Record<string, ExerciseProgressItem> = {};
          for (const row of data.progress ?? []) {
            progressMap[row.exerciseSlug] = {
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

          set((state) => ({
            progressBySlug: { ...state.progressBySlug, ...progressMap },
            routines: serverRoutines.length > 0 ? serverRoutines : state.routines,
            workoutLogs: serverLogs,
            isSyncing: false,
          }));
        } catch (err) {
          set({
            isSyncing: false,
            syncError: err instanceof Error ? err.message : 'Unable to sync with cloud storage.',
          });
        }
      },

      toggleFavorite: async (slug, isSignedIn) => {
        const current = get().progressBySlug[slug] ?? {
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

        if (isSignedIn) {
          try {
            const res = await authFetch('/api/exercise-progress', {
              method: 'POST',
              body: JSON.stringify({ exerciseSlug: slug, isFavorite: nextFav }),
            });
            if (!res.ok) throw new Error('Failed to save favorite.');
          } catch (err) {
            set({ syncError: err instanceof Error ? err.message : 'Could not sync favorite.' });
          }
        }
      },

      setMastery: async (slug, masteryLevel, isSignedIn) => {
        const current = get().progressBySlug[slug] ?? {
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

        if (isSignedIn) {
          try {
            const res = await authFetch('/api/exercise-progress', {
              method: 'POST',
              body: JSON.stringify({ exerciseSlug: slug, masteryLevel }),
            });
            if (!res.ok) throw new Error('Failed to save mastery level.');
          } catch (err) {
            set({ syncError: err instanceof Error ? err.message : 'Could not sync mastery.' });
          }
        }
      },

      savePersonalNotes: async (slug, personalNotes, isSignedIn) => {
        const current = get().progressBySlug[slug] ?? {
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

        if (isSignedIn) {
          try {
            const res = await authFetch('/api/exercise-progress', {
              method: 'POST',
              body: JSON.stringify({ exerciseSlug: slug, personalNotes }),
            });
            if (!res.ok) throw new Error('Failed to save form cue notes.');
          } catch (err) {
            set({ syncError: err instanceof Error ? err.message : 'Could not sync notes.' });
          }
        }
      },

      saveRoutine: async (name, focus, isSignedIn) => {
        const exercises = get().draftRoutineExercises;
        if (!name.trim() || exercises.length === 0) return;

        if (isSignedIn) {
          try {
            const res = await authFetch('/api/routines', {
              method: 'POST',
              body: JSON.stringify({ name: name.trim(), focus, exercises }),
            });
            if (!res.ok) {
              const payload = await res.json().catch(() => ({}));
              throw new Error(payload.error || 'Failed to save routine.');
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
          } catch (err) {
            set({ syncError: err instanceof Error ? err.message : 'Failed to save routine.' });
          }
        } else {
          const localRoutine: SavedRoutine = {
            id: `local-${Date.now()}`,
            name: name.trim(),
            focus,
            exercises,
            createdAt: new Date().toISOString(),
          };
          set((state) => ({
            routines: [localRoutine, ...state.routines],
            draftRoutineExercises: [],
          }));
        }
      },

      deleteRoutine: async (id, isSignedIn) => {
        set((state) => ({
          routines: state.routines.filter((r) => r.id !== id),
        }));
        if (isSignedIn && typeof id === 'number') {
          try {
            const res = await authFetch(`/api/routines/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error('Failed to delete routine.');
          } catch (err) {
            set({ syncError: err instanceof Error ? err.message : 'Could not delete routine.' });
          }
        }
      },

      addWorkoutLog: async (entry, isSignedIn) => {
        if (isSignedIn) {
          try {
            const res = await authFetch('/api/workout-logs', {
              method: 'POST',
              body: JSON.stringify(entry),
            });
            if (!res.ok) {
              const payload = await res.json().catch(() => ({}));
              throw new Error(payload.error || 'Failed to save workout log.');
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
          } catch (err) {
            set({ syncError: err instanceof Error ? err.message : 'Failed to log workout set.' });
          }
        } else {
          const localLog: WorkoutLogItem = {
            ...entry,
            id: `local-log-${Date.now()}`,
            loggedAt: new Date().toISOString(),
          };
          set((state) => ({
            workoutLogs: [localLog, ...state.workoutLogs],
          }));
        }
      },

      deleteWorkoutLog: async (id, isSignedIn) => {
        set((state) => ({
          workoutLogs: state.workoutLogs.filter((l) => l.id !== id),
        }));
        if (isSignedIn && typeof id === 'number') {
          try {
            const res = await authFetch(`/api/workout-logs/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error('Failed to delete workout log.');
          } catch (err) {
            set({ syncError: err instanceof Error ? err.message : 'Could not delete workout log.' });
          }
        }
      },
    }),
    {
      name: 'kinesis-atlas-store-v1',
      partialize: (state) => ({
        theme: state.theme,
        language: state.language,
        progressBySlug: state.progressBySlug,
        routines: state.routines,
        workoutLogs: state.workoutLogs,
        draftRoutineExercises: state.draftRoutineExercises,
      }),
    }
  )
);
