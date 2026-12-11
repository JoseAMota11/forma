import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { exerciseProgress, routines, users, workoutLogs } from './schema.ts';

export async function getOrCreateUser(uid: string, email: string, displayName?: string | null) {
  try {
    const result = await db
      .insert(users)
      .values({ uid, email, displayName: displayName ?? null })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email, displayName: displayName ?? null },
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Failed to synchronize user account.', { cause: error });
  }
}

export async function getTrainingStateForUser(userId: number) {
  try {
    const [progressRows, routineRows, logRows] = await Promise.all([
      db.select().from(exerciseProgress).where(eq(exerciseProgress.userId, userId)),
      db.select().from(routines).where(eq(routines.userId, userId)).orderBy(desc(routines.updatedAt)),
      db
        .select()
        .from(workoutLogs)
        .where(eq(workoutLogs.userId, userId))
        .orderBy(desc(workoutLogs.loggedAt))
        .limit(80),
    ]);

    return {
      progress: progressRows,
      routines: routineRows,
      workoutLogs: logRows,
    };
  } catch (error) {
    console.error('Failed to fetch training state:', error);
    throw new Error('Failed to load saved training data.', { cause: error });
  }
}

export async function upsertExerciseProgress(
  userId: number,
  input: {
    exerciseSlug: string;
    masteryLevel?: string;
    isFavorite?: boolean;
    personalNotes?: string;
  }
) {
  try {
    const existing = await db
      .select()
      .from(exerciseProgress)
      .where(
        and(
          eq(exerciseProgress.userId, userId),
          eq(exerciseProgress.exerciseSlug, input.exerciseSlug)
        )
      )
      .limit(1);

    const nextMastery = input.masteryLevel ?? existing[0]?.masteryLevel ?? 'learning';
    const nextFavorite = input.isFavorite ?? existing[0]?.isFavorite ?? false;
    const nextNotes = input.personalNotes ?? existing[0]?.personalNotes ?? '';

    const result = await db
      .insert(exerciseProgress)
      .values({
        userId,
        exerciseSlug: input.exerciseSlug,
        masteryLevel: nextMastery,
        isFavorite: nextFavorite,
        personalNotes: nextNotes,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [exerciseProgress.userId, exerciseProgress.exerciseSlug],
        set: {
          masteryLevel: nextMastery,
          isFavorite: nextFavorite,
          personalNotes: nextNotes,
          updatedAt: new Date(),
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Failed to upsert exercise progress:', error);
    throw new Error('Failed to save exercise progress.', { cause: error });
  }
}

export async function createRoutineForUser(
  userId: number,
  input: { name: string; focus: string; exercisesJson: string }
) {
  try {
    const result = await db
      .insert(routines)
      .values({
        userId,
        name: input.name,
        focus: input.focus,
        exercisesJson: input.exercisesJson,
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Failed to create routine:', error);
    throw new Error('Failed to save routine.', { cause: error });
  }
}

export async function deleteRoutineForUser(userId: number, routineId: number) {
  try {
    await db
      .delete(routines)
      .where(and(eq(routines.id, routineId), eq(routines.userId, userId)));
  } catch (error) {
    console.error('Failed to delete routine:', error);
    throw new Error('Failed to delete routine.', { cause: error });
  }
}

export async function createWorkoutLogForUser(
  userId: number,
  input: {
    exerciseSlug: string;
    weightKg: number;
    reps: number;
    sets: number;
    rpe: number;
    notes: string;
    loggedAt?: Date;
  }
) {
  try {
    const result = await db
      .insert(workoutLogs)
      .values({
        userId,
        exerciseSlug: input.exerciseSlug,
        weightKg: input.weightKg,
        reps: input.reps,
        sets: input.sets,
        rpe: input.rpe,
        notes: input.notes,
        ...(input.loggedAt ? { loggedAt: input.loggedAt } : {}),
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Failed to log workout set:', error);
    throw new Error('Failed to record workout entry.', { cause: error });
  }
}

export async function deleteWorkoutLogForUser(userId: number, logId: number) {
  try {
    await db
      .delete(workoutLogs)
      .where(and(eq(workoutLogs.id, logId), eq(workoutLogs.userId, userId)));
  } catch (error) {
    console.error('Failed to delete workout log:', error);
    throw new Error('Failed to delete workout log.', { cause: error });
  }
}
