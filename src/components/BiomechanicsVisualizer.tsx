import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Pause, Play, RotateCcw } from 'lucide-react';
import type { Exercise } from '../data/exercises';
import { UI_COPY } from '../i18n/translations';
import { getPose } from '../lib/poses';
import { useTrainingStore } from '../store/useTrainingStore';
import { KinematicFigure } from './KinematicFigure';
import { Segmented, buttonClass, cx } from './ui';

interface BiomechanicsVisualizerProps {
  exercise: Exercise;
}

export const BiomechanicsVisualizer: React.FC<BiomechanicsVisualizerProps> = ({ exercise }) => {
  const language = useTrainingStore((s) => s.language);
  const t = UI_COPY[language].visualizer;

  const prefersReducedMotion = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const [isPlaying, setIsPlaying] = useState(!prefersReducedMotion);
  const [speed, setSpeed] = useState<number>(1);
  const [progress, setProgress] = useState<number>(prefersReducedMotion ? 0.56 : 0);
  const [perspective3D, setPerspective3D] = useState<boolean>(true);
  const lastFrameRef = useRef<number | null>(null);

  useEffect(() => {
    setProgress(prefersReducedMotion ? 0.56 : 0);
    setIsPlaying(!prefersReducedMotion);
  }, [exercise.slug, prefersReducedMotion]);

  useEffect(() => {
    if (!isPlaying) {
      lastFrameRef.current = null;
      return;
    }

    let rafId = 0;
    const cycleMs = 3800;

    const tick = (now: number) => {
      if (lastFrameRef.current !== null) {
        const dt = now - lastFrameRef.current;
        setProgress((prev) => (prev + (dt * speed) / cycleMs) % 1);
      }
      lastFrameRef.current = now;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, speed]);

  const pose = getPose(exercise, progress);
  const activePhase =
    exercise.phases.find((p) => progress >= p.range[0] && progress <= p.range[1]) ??
    exercise.phases[0];

  return (
    <figure className="border border-rule-strong bg-sheet">
      <div className="h-11 flex items-center justify-between gap-3 border-b border-rule px-3 text-xs">
        <div className="min-w-0 flex-1 flex items-baseline gap-2 overflow-hidden">
          <span className="font-display italic text-sm truncate">{activePhase.name}</span>
          <span className="font-mono tabular-nums text-accent truncate">{activePhase.angleNote}</span>
        </div>
        <button
          type="button"
          aria-pressed={perspective3D}
          onClick={() => setPerspective3D((v) => !v)}
          className="inline-flex items-center justify-end gap-1.5 min-w-[114px] min-h-[32px] text-xs font-medium text-ink-soft hover:text-accent whitespace-nowrap shrink-0"
        >
          <Box className="h-3.5 w-3.5" aria-hidden="true" />
          {perspective3D ? t.view3D : t.view2D}
        </button>
      </div>

      <div className="relative px-3 py-2">
        {/* Live angle readout */}
        <div className="absolute left-3 top-3 pointer-events-none">
          <p className="label-caps">{t.jointLabels[pose.jointLabel] ?? pose.jointLabel}</p>
          <p className="font-display text-3xl tabular-nums leading-tight">{pose.jointAngleDeg}°</p>
        </div>
        <KinematicFigure
          exercise={exercise}
          progress={progress}
          perspective3D={perspective3D}
          annotated
          title={`${t.stageAriaPrefix} ${exercise.name}`}
          className="w-full h-[220px] sm:h-[250px] select-none"
        />
      </div>

      {/* All phase cues share one grid cell so the height locks to the tallest one */}
      <figcaption className="border-t border-rule px-3 py-3 grid">
        {exercise.phases.map((phase, idx) => {
          const isCurrent = activePhase.name === phase.name;
          return (
            <div
              key={phase.name}
              aria-hidden={!isCurrent}
              className={cx(
                'col-start-1 row-start-1 flex items-start gap-2.5 text-xs leading-relaxed transition-opacity duration-150',
                isCurrent ? 'opacity-100' : 'opacity-0 pointer-events-none select-none'
              )}
            >
              <span className="font-mono tabular-nums text-[11px] font-semibold text-accent pt-px shrink-0">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <p className="text-ink-soft">
                <span className="font-semibold text-ink">{phase.name}:</span> {phase.cue}
              </p>
            </div>
          );
        })}
      </figcaption>

      <div className="border-t border-rule px-3 py-3 space-y-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? t.pauseAria : t.playAria}
            className={buttonClass('icon', '!bg-ink !text-paper hover:!bg-accent')}
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setProgress(0);
            }}
            aria-label={t.resetAria}
            className={buttonClass('icon', 'border border-rule')}
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 label-caps">
              <label htmlFor="phase-scrubber" className="truncate">{t.repCyclePhase}</label>
              <span className="tabular-nums text-ink">{Math.round(progress * 100)}%</span>
            </div>
            <input
              id="phase-scrubber"
              type="range"
              min={0}
              max={100}
              value={Math.round(progress * 100)}
              onChange={(e) => {
                setIsPlaying(false);
                setProgress(Number(e.target.value) / 100);
              }}
              className="scrubber w-full cursor-pointer"
            />
          </div>

          <Segmented
            className="!hidden sm:!inline-flex shrink-0 font-mono"
            value={String(speed)}
            onChange={(v) => setSpeed(Number(v))}
            options={['0.5', '1', '1.5'].map((v) => ({ value: v, label: `${v}×` }))}
          />
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          {exercise.phases.map((phase, idx) => {
            const isCurrent = activePhase.name === phase.name;
            const span = Math.max(0.01, phase.range[1] - phase.range[0]);
            const segmentFill =
              progress >= phase.range[1]
                ? 100
                : progress <= phase.range[0]
                  ? 0
                  : Math.round(((progress - phase.range[0]) / span) * 100);

            return (
              <button
                key={phase.name}
                type="button"
                title={phase.name}
                onClick={() => {
                  setIsPlaying(false);
                  setProgress((phase.range[0] + phase.range[1]) / 2);
                }}
                className={cx(
                  'min-h-[44px] pt-1.5 text-left flex flex-col gap-1 transition-colors',
                  isCurrent ? 'text-ink' : 'text-ink-faint hover:text-ink'
                )}
              >
                <span aria-hidden="true" className="block w-full h-[3px] bg-rule">
                  <span className="block h-full bg-accent" style={{ width: `${segmentFill}%` }} />
                </span>
                <span className="font-mono tabular-nums text-[10px] leading-none">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="text-[11px] font-medium leading-tight truncate w-full">{phase.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </figure>
  );
};
