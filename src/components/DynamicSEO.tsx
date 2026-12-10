import { useEffect } from 'react';
import { EXERCISE_MAP } from '../data/exercises';
import { getLocalizedExercise } from '../i18n/exercisesEs';
import { UI_COPY } from '../i18n/translations';
import { useTrainingStore } from '../store/useTrainingStore';

export function DynamicSEO() {
  const activeExerciseSlug = useTrainingStore((s) => s.activeExerciseSlug);
  const activeTab = useTrainingStore((s) => s.activeTab);
  const language = useTrainingStore((s) => s.language);

  useEffect(() => {
    document.documentElement.lang = language;
    const t = UI_COPY[language];

    let title: string = t.seo.baseTitle;
    let description: string = t.seo.baseDesc;
    const rawExercise = activeExerciseSlug ? EXERCISE_MAP[activeExerciseSlug] : null;
    const exercise = rawExercise ? getLocalizedExercise(rawExercise, language) : null;

    if (exercise) {
      const muscles = exercise.primaryMuscles.map((m) => t.muscles[m]).join(', ');
      title = `${exercise.name} — ${t.seo.guideSuffix}`;
      description = `${exercise.tagline} ${t.modal.primaryActivation}: ${muscles}. ${t.modal.tempo} ${exercise.tempo}.`;
    } else if (activeTab === 'progressions') {
      title = t.seo.progressionsTitle;
      description = t.seo.progressionsDesc;
    } else if (activeTab === 'routines') {
      title = t.seo.routinesTitle;
      description = t.seo.routinesDesc;
    } else if (activeTab === 'log') {
      title = t.seo.logTitle;
      description = t.seo.logDesc;
    }

    document.title = title;

    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', content);
    };

    setMeta('meta[name="description"]', description);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', description);
    setMeta('meta[name="twitter:title"]', title);
    setMeta('meta[name="twitter:description"]', description);

    const canonicalHref = window.location.origin + window.location.pathname;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalHref);

    const existingHowTo = document.getElementById('forma-howto-ldjson');
    if (exercise) {
      const howToData = {
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        inLanguage: language,
        name: exercise.name,
        description: exercise.tagline,
        supply: [{ '@type': 'HowToSupply', name: t.equipment[exercise.equipment] }],
        step: exercise.formSteps.map((step, idx) => ({
          '@type': 'HowToStep',
          position: idx + 1,
          text: step,
        })),
      };
      const script = existingHowTo ?? document.createElement('script');
      script.id = 'forma-howto-ldjson';
      script.setAttribute('type', 'application/ld+json');
      script.textContent = JSON.stringify(howToData);
      if (!existingHowTo) {
        document.head.appendChild(script);
      }
    } else if (existingHowTo) {
      existingHowTo.remove();
    }
  }, [activeExerciseSlug, activeTab, language]);

  return null;
}
