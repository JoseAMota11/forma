import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  createRoutineForUser,
  createWorkoutLogForUser,
  deleteRoutineForUser,
  deleteWorkoutLogForUser,
  getOrCreateUser,
  getTrainingStateForUser,
  upsertExerciseProgress,
} from './src/db/queries.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const VALID_MASTERY = new Set(['learning', 'proficient', 'mastered']);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/training-state', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      const name = typeof req.user!.name === 'string' ? req.user!.name : null;
      const user = await getOrCreateUser(uid, email, name);
      const state = await getTrainingStateForUser(user.id);
      res.json(state);
    } catch (error: unknown) {
      console.error('GET /api/training-state failed:', error);
      const message = error instanceof Error ? error.message : 'Failed to load training state';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/exercise-progress', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      const name = typeof req.user!.name === 'string' ? req.user!.name : null;
      const user = await getOrCreateUser(uid, email, name);

      const { exerciseSlug, masteryLevel, isFavorite, personalNotes } = req.body ?? {};
      if (typeof exerciseSlug !== 'string' || !exerciseSlug.trim() || exerciseSlug.length > 100) {
        res.status(400).json({ error: 'Invalid exercise identifier.' });
        return;
      }
      if (masteryLevel !== undefined && (typeof masteryLevel !== 'string' || !VALID_MASTERY.has(masteryLevel))) {
        res.status(400).json({ error: 'Invalid mastery level.' });
        return;
      }
      if (isFavorite !== undefined && typeof isFavorite !== 'boolean') {
        res.status(400).json({ error: 'Invalid favorite value.' });
        return;
      }
      if (personalNotes !== undefined && (typeof personalNotes !== 'string' || personalNotes.length > 1000)) {
        res.status(400).json({ error: 'Personal notes must be under 1000 characters.' });
        return;
      }

      const record = await upsertExerciseProgress(user.id, {
        exerciseSlug: exerciseSlug.trim(),
        masteryLevel,
        isFavorite,
        personalNotes,
      });
      res.json({ progress: record });
    } catch (error: unknown) {
      console.error('POST /api/exercise-progress failed:', error);
      const message = error instanceof Error ? error.message : 'Failed to update progress';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/routines', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      const name = typeof req.user!.name === 'string' ? req.user!.name : null;
      const user = await getOrCreateUser(uid, email, name);

      const { name: routineName, focus, exercises } = req.body ?? {};
      if (typeof routineName !== 'string' || !routineName.trim() || routineName.length > 120) {
        res.status(400).json({ error: 'Routine name is required (max 120 characters).' });
        return;
      }
      const cleanFocus = typeof focus === 'string' && focus.trim() ? focus.trim().slice(0, 60) : 'Custom Split';
      const cleanExercises = Array.isArray(exercises) ? exercises.slice(0, 20) : [];

      const created = await createRoutineForUser(user.id, {
        name: routineName.trim(),
        focus: cleanFocus,
        exercisesJson: JSON.stringify(cleanExercises),
      });
      res.status(201).json({ routine: created });
    } catch (error: unknown) {
      console.error('POST /api/routines failed:', error);
      const message = error instanceof Error ? error.message : 'Failed to create routine';
      res.status(500).json({ error: message });
    }
  });

  app.delete('/api/routines/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      const name = typeof req.user!.name === 'string' ? req.user!.name : null;
      const user = await getOrCreateUser(uid, email, name);

      const routineId = Number(req.params.id);
      if (!Number.isInteger(routineId) || routineId <= 0) {
        res.status(400).json({ error: 'Invalid routine ID.' });
        return;
      }

      await deleteRoutineForUser(user.id, routineId);
      res.json({ deleted: true });
    } catch (error: unknown) {
      console.error('DELETE /api/routines/:id failed:', error);
      const message = error instanceof Error ? error.message : 'Failed to delete routine';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/workout-logs', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      const name = typeof req.user!.name === 'string' ? req.user!.name : null;
      const user = await getOrCreateUser(uid, email, name);

      const { exerciseSlug, weightKg, reps, sets, rpe, notes, loggedAt } = req.body ?? {};
      if (typeof exerciseSlug !== 'string' || !exerciseSlug.trim()) {
        res.status(400).json({ error: 'Exercise is required.' });
        return;
      }

      const numericWeight = Number(weightKg);
      const numericReps = Number(reps);
      const numericSets = Number(sets);
      const numericRpe = Number(rpe);

      if (
        !Number.isFinite(numericWeight) || numericWeight < 0 || numericWeight > 1000 ||
        !Number.isInteger(numericReps) || numericReps < 1 || numericReps > 200 ||
        !Number.isInteger(numericSets) || numericSets < 1 || numericSets > 30 ||
        !Number.isFinite(numericRpe) || numericRpe < 1 || numericRpe > 10
      ) {
        res.status(400).json({ error: 'Invalid workout log metrics.' });
        return;
      }

      let parsedLoggedAt: Date | undefined;
      if (loggedAt !== undefined && loggedAt !== null && loggedAt !== '') {
        if (typeof loggedAt !== 'string' || loggedAt.length > 64) {
          res.status(400).json({ error: 'Invalid loggedAt timestamp.' });
          return;
        }
        const date = new Date(loggedAt);
        const minTimestamp = Date.UTC(2000, 0, 1);
        const maxTimestamp = Date.now() + 24 * 60 * 60 * 1000;
        if (
          Number.isNaN(date.getTime()) ||
          date.getTime() < minTimestamp ||
          date.getTime() > maxTimestamp
        ) {
          res.status(400).json({ error: 'Invalid loggedAt timestamp.' });
          return;
        }
        parsedLoggedAt = date;
      }

      const cleanNotes = typeof notes === 'string' ? notes.trim().slice(0, 400) : '';
      const created = await createWorkoutLogForUser(user.id, {
        exerciseSlug: exerciseSlug.trim(),
        weightKg: numericWeight,
        reps: numericReps,
        sets: numericSets,
        rpe: numericRpe,
        notes: cleanNotes,
        loggedAt: parsedLoggedAt,
      });
      res.status(201).json({ log: created });
    } catch (error: unknown) {
      console.error('POST /api/workout-logs failed:', error);
      const message = error instanceof Error ? error.message : 'Failed to log set';
      res.status(500).json({ error: message });
    }
  });

  app.delete('/api/workout-logs/:id', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      const name = typeof req.user!.name === 'string' ? req.user!.name : null;
      const user = await getOrCreateUser(uid, email, name);

      const logId = Number(req.params.id);
      if (!Number.isInteger(logId) || logId <= 0) {
        res.status(400).json({ error: 'Invalid workout log ID.' });
        return;
      }

      await deleteWorkoutLogForUser(user.id, logId);
      res.json({ deleted: true });
    } catch (error: unknown) {
      console.error('DELETE /api/workout-logs/:id failed:', error);
      const message = error instanceof Error ? error.message : 'Failed to delete workout log';
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: false,
        hmr: false,
        watch: process.env.DISABLE_HMR === 'true' ? null : undefined,
      },
      appType: 'spa',
    });

    // Prevent Vite 8's client script from opening an unreachable WebSocket on port 24678
    // behind the single-port Cloud Run proxy when HMR is disabled.
    app.get('/@vite/client', (_req, res) => {
      res.type('application/javascript').send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptDeps() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url, queryToInject) {
  if (!url.startsWith('.') && !url.startsWith('/')) return url;
  const [pathname, search] = url.split('?');
  return pathname + '?' + queryToInject + (search ? '&' + search : '');
}
export class ErrorOverlay extends HTMLElement {}
`);
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Forma server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
