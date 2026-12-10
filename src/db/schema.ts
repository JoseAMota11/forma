import { relations } from 'drizzle-orm';
import {
  boolean,
  doublePrecision,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const exerciseProgress = pgTable(
  'exercise_progress',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    exerciseSlug: text('exercise_slug').notNull(),
    masteryLevel: text('mastery_level').notNull().default('learning'),
    isFavorite: boolean('is_favorite').notNull().default(false),
    personalNotes: text('personal_notes').notNull().default(''),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('exercise_progress_user_slug_idx').on(table.userId, table.exerciseSlug)]
);

export const routines = pgTable('routines', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  name: text('name').notNull(),
  focus: text('focus').notNull().default('Full Body'),
  exercisesJson: text('exercises_json').notNull().default('[]'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const workoutLogs = pgTable('workout_logs', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  exerciseSlug: text('exercise_slug').notNull(),
  weightKg: doublePrecision('weight_kg').notNull().default(0),
  reps: integer('reps').notNull().default(8),
  sets: integer('sets').notNull().default(3),
  rpe: doublePrecision('rpe').notNull().default(8),
  notes: text('notes').notNull().default(''),
  loggedAt: timestamp('logged_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  exerciseProgress: many(exerciseProgress),
  routines: many(routines),
  workoutLogs: many(workoutLogs),
}));

export const exerciseProgressRelations = relations(exerciseProgress, ({ one }) => ({
  user: one(users, {
    fields: [exerciseProgress.userId],
    references: [users.id],
  }),
}));

export const routinesRelations = relations(routines, ({ one }) => ({
  user: one(users, {
    fields: [routines.userId],
    references: [users.id],
  }),
}));

export const workoutLogsRelations = relations(workoutLogs, ({ one }) => ({
  user: one(users, {
    fields: [workoutLogs.userId],
    references: [users.id],
  }),
}));
