import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { EXERCISE_MAP } from './data/exercises';
import { UI_COPY } from './i18n/translations';
import { auth, logOut, signInWithGoogle } from './lib/firebase';
import { useTrainingStore } from './store/useTrainingStore';
import { AtlasView } from './components/AtlasView';
import { DynamicSEO } from './components/DynamicSEO';
import { ExerciseGuideModal } from './components/ExerciseGuideModal';
import { FormaMark } from './components/FormaMark';
import { Masthead, SECTIONS } from './components/Masthead';
import { OfflineIndicator } from './components/PWAControls';
import { ProgressionsExplorer } from './components/ProgressionsExplorer';
import { RoutineBuilder } from './components/RoutineBuilder';
import { WorkoutLogView } from './components/WorkoutLogView';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const activeTab = useTrainingStore((s) => s.activeTab);
  const setActiveTab = useTrainingStore((s) => s.setActiveTab);
  const activeExerciseSlug = useTrainingStore((s) => s.activeExerciseSlug);
  const openExercise = useTrainingStore((s) => s.openExercise);
  const theme = useTrainingStore((s) => s.theme);
  const language = useTrainingStore((s) => s.language);
  const setLanguage = useTrainingStore((s) => s.setLanguage);
  const syncFromServer = useTrainingStore((s) => s.syncFromServer);
  const clearUserDataOnSignOut = useTrainingStore((s) => s.clearUserDataOnSignOut);
  const syncError = useTrainingStore((s) => s.syncError);
  const setSyncError = useTrainingStore((s) => s.setSyncError);
  const clearSyncError = useTrainingStore((s) => s.clearSyncError);

  const t = UI_COPY[language];

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#101820' : '#F2EDE1');
  }, [theme]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        syncFromServer(firebaseUser.uid);
      } else {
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
    clearUserDataOnSignOut();
    await logOut();
  };

  const activeExercise = activeExerciseSlug ? EXERCISE_MAP[activeExerciseSlug] : null;
  const isSignedIn = Boolean(user);

  return (
    <div className="min-h-screen flex flex-col">
      <DynamicSEO />

      <Masthead user={user} authBusy={authBusy} onSignIn={handleSignIn} onSignOut={handleSignOut} />

      {syncError && (
        <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 pt-4">
          <div
            role="alert"
            className="flex items-center justify-between gap-4 border-l-4 border-danger bg-danger/10 px-4 py-2.5 text-xs text-danger"
          >
            <span>{t.errors[syncError]}</span>
            <button type="button" onClick={clearSyncError} aria-label={t.aria.dismissError} className="p-1">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 md:pb-12">
        {/* Changing section reads like turning a page */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0, transitionEnd: { transform: 'none' } }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          {activeTab === 'atlas' && <AtlasView isSignedIn={isSignedIn} />}
          {activeTab === 'progressions' && <ProgressionsExplorer />}
          {activeTab === 'routines' && <RoutineBuilder isSignedIn={isSignedIn} />}
          {activeTab === 'log' && <WorkoutLogView isSignedIn={isSignedIn} />}
        </motion.div>
      </main>

      <footer className="hidden md:block">
        <div className="mx-auto max-w-7xl px-6 lg:px-8 pb-6">
          <div className="plate-rule" aria-hidden="true" />
          <div className="pt-4 flex items-center justify-between gap-4 text-xs text-ink-faint">
            <div className="inline-flex items-center gap-2.5">
              <FormaMark className="h-6 w-6" />
              <span className="font-display italic text-sm">{t.footer.tagline}</span>
            </div>
            <div className="flex items-center gap-6">
              {SECTIONS.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(section.id);
                    window.scrollTo({ top: 0 });
                  }}
                  className="hover:text-ink transition-colors"
                >
                  {t.nav[section.id]}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setLanguage(language === 'en' ? 'es' : 'en')}
                className="font-semibold text-accent hover:underline"
              >
                {language === 'en' ? 'Español' : 'English'}
              </button>
            </div>
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {activeExercise && (
          <ExerciseGuideModal
            key="exercise-guide"
            exercise={activeExercise}
            isSignedIn={isSignedIn}
            onClose={() => openExercise(null)}
          />
        )}
      </AnimatePresence>

      <OfflineIndicator />
    </div>
  );
}
