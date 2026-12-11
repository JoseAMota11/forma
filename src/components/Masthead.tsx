import React, { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { LogOut, Moon, SlidersHorizontal, Sun } from 'lucide-react';
import { motion } from 'motion/react';
import { UI_COPY } from '../i18n/translations';
import { useTrainingStore, type AppTab } from '../store/useTrainingStore';
import { FormaMark } from './FormaMark';
import { SECTION_ICONS } from './icons';
import { PWAInstallButton } from './PWAControls';
import { Segmented, buttonClass, cx } from './ui';

export const SECTIONS: { id: AppTab; numeral: string }[] = [
  { id: 'atlas', numeral: 'I' },
  { id: 'progressions', numeral: 'II' },
  { id: 'routines', numeral: 'III' },
  { id: 'log', numeral: 'IV' },
];

/** Closes a popover on outside click or Escape. */
function useDismiss(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, close]);
  return ref;
}

const Preferences: React.FC = () => {
  const theme = useTrainingStore((s) => s.theme);
  const toggleTheme = useTrainingStore((s) => s.toggleTheme);
  const language = useTrainingStore((s) => s.language);
  const setLanguage = useTrainingStore((s) => s.setLanguage);
  const t = UI_COPY[language];

  return (
    <>
      <Segmented
        label={t.language.switchLabel}
        value={language}
        onChange={setLanguage}
        options={[
          { value: 'en', label: t.language.en },
          { value: 'es', label: t.language.es },
        ]}
      />
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={theme === 'dark' ? t.theme.switchToLight : t.theme.switchToDark}
        title={theme === 'dark' ? t.theme.switchToLight : t.theme.switchToDark}
        className={buttonClass('icon')}
      >
        {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>
      <PWAInstallButton />
    </>
  );
};

interface MastheadProps {
  user: User | null;
  authBusy: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

export const Masthead: React.FC<MastheadProps> = ({ user, authBusy, onSignIn, onSignOut }) => {
  const activeTab = useTrainingStore((s) => s.activeTab);
  const setActiveTab = useTrainingStore((s) => s.setActiveTab);
  const language = useTrainingStore((s) => s.language);
  const t = UI_COPY[language];

  const [accountOpen, setAccountOpen] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const closeAccount = React.useCallback(() => setAccountOpen(false), []);
  const closePrefs = React.useCallback(() => setPrefsOpen(false), []);
  const accountRef = useDismiss(accountOpen, closeAccount);
  const prefsRef = useDismiss(prefsOpen, closePrefs);

  useEffect(() => {
    if (!user) setAccountOpen(false);
  }, [user]);

  const popover = 'absolute right-0 mt-2 z-40 border border-rule-strong bg-sheet p-2 shadow-[4px_4px_0_var(--rule)]';

  return (
    <>
      <header className="sticky top-0 z-30 bg-paper border-b border-rule-strong">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setActiveTab('atlas')}
            className="inline-flex items-center gap-2.5 shrink-0 min-h-[44px]"
          >
            <FormaMark className="h-9 w-9" />
            <span className="text-left leading-none">
              <span className="block font-display text-2xl font-semibold tracking-tight">{t.brand}</span>
              <span className="hidden xl:block label-caps mt-0.5 !text-[9px]">{t.brandSubtitle}</span>
            </span>
          </button>

          <nav aria-label={t.aria.primaryNav} className="hidden md:flex self-stretch items-stretch gap-5 lg:gap-8">
            {SECTIONS.map((section) => {
              const active = activeTab === section.id;
              return (
                <button
                  key={section.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setActiveTab(section.id)}
                  className={cx(
                    'relative inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap transition-colors',
                    active ? 'text-ink' : 'text-ink-faint hover:text-ink'
                  )}
                >
                  <span className={cx('hidden lg:inline font-display italic text-xs', active && 'text-accent')}>
                    {section.numeral}.
                  </span>
                  {t.nav[section.id]}
                  {active && (
                    <motion.span
                      layoutId="masthead-underline"
                      className="absolute inset-x-0 -bottom-px h-[3px] bg-accent"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden lg:flex items-center gap-2">
              <Preferences />
            </div>

            <div ref={prefsRef} className="relative lg:hidden">
              <button
                type="button"
                aria-expanded={prefsOpen}
                aria-label={t.aria.preferences}
                onClick={() => setPrefsOpen((o) => !o)}
                className={buttonClass('icon')}
              >
                <SlidersHorizontal className="h-4 w-4" />
              </button>
              {prefsOpen && (
                <div className={cx(popover, 'flex flex-col items-end gap-2 w-max')}>
                  <Preferences />
                </div>
              )}
            </div>

            <div ref={accountRef} className="relative">
              {user ? (
                <>
                  <button
                    type="button"
                    aria-expanded={accountOpen}
                    onClick={() => setAccountOpen((o) => !o)}
                    className={buttonClass('outline')}
                  >
                    <span className="max-w-[100px] truncate">
                      {user.displayName?.split(' ')[0] || user.email?.split('@')[0] || t.auth.account}
                    </span>
                  </button>
                  {accountOpen && (
                    <div className={cx(popover, 'w-56')}>
                      <div className="px-2 py-2 border-b border-rule">
                        <p className="text-xs font-semibold truncate">{user.displayName || t.auth.signedIn}</p>
                        <p className="text-[11px] text-ink-faint truncate">{user.email}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setAccountOpen(false);
                          onSignOut();
                        }}
                        className="mt-1 w-full flex items-center gap-2 px-2 py-2 text-xs font-semibold text-danger hover:bg-danger/10"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        {t.auth.signOut}
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <button type="button" disabled={authBusy} onClick={onSignIn} className={buttonClass('ink')}>
                  {authBusy ? t.auth.signingIn : t.auth.signIn}
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile bottom tab bar */}
      <nav
        aria-label={t.aria.mobileNav}
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-rule-strong bg-paper pb-safe"
      >
        <div className="grid grid-cols-4 h-16">
          {SECTIONS.map((section) => {
            const Icon = SECTION_ICONS[section.id];
            const active = activeTab === section.id;
            return (
              <button
                key={section.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => setActiveTab(section.id)}
                className={cx(
                  'relative flex flex-col items-center justify-center gap-1 transition-colors',
                  active ? 'text-accent' : 'text-ink-faint'
                )}
              >
                {active && (
                  <motion.span layoutId="tabbar-marker" className="absolute top-0 inset-x-5 h-[3px] bg-accent" />
                )}
                <Icon className="h-6 w-6" />
                <span className="text-[11px] font-medium">{t.nav[section.id]}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
