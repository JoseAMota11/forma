import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Pause, Play, RotateCcw } from 'lucide-react';
import type { Exercise, MovementPattern } from '../data/exercises';
import { UI_COPY } from '../i18n/translations';
import { useTrainingStore } from '../store/useTrainingStore';

interface BiomechanicsVisualizerProps {
  exercise: Exercise;
}

interface JointPose {
  ankle: [number, number];
  knee: [number, number];
  hip: [number, number];
  shoulder: [number, number];
  elbow: [number, number];
  wrist: [number, number];
  head: [number, number];
  jointAngleDeg: number;
  jointLabel: string;
  barPos: [number, number];
  apparatus: 'barbell' | 'dumbbell' | 'cable-top' | 'cable-front' | 'pullbar' | 'bench' | 'incline-bench' | 'floor';
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function computeDepthFactor(progress: number): number {
  // 0.0–0.16 setup, 0.16–0.54 eccentric to 1, 0.54–0.68 hold at 1, 0.68–1.0 concentric back to 0
  if (progress <= 0.16) return 0;
  if (progress <= 0.54) return easeInOut((progress - 0.16) / 0.38);
  if (progress <= 0.68) return 1;
  return 1 - easeInOut((progress - 0.68) / 0.32);
}

function getPose(pattern: MovementPattern, progress: number): JointPose {
  const d = computeDepthFactor(progress);

  switch (pattern) {
    case 'squat': {
      const ankle: [number, number] = [175, 224];
      const knee: [number, number] = [lerp(178, 212, d), lerp(168, 174, d)];
      const hip: [number, number] = [lerp(172, 144, d), lerp(116, 176, d)];
      const shoulder: [number, number] = [lerp(176, 174, d), lerp(56, 118, d)];
      const elbow: [number, number] = [lerp(168, 162, d), lerp(84, 144, d)];
      const wrist: [number, number] = [lerp(173, 171, d), lerp(58, 120, d)];
      const head: [number, number] = [lerp(180, 184, d), lerp(36, 98, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(176, 62, d)),
        jointLabel: 'Knee angle',
        barPos: [shoulder[0] - 4, shoulder[1] - 4],
        apparatus: 'barbell',
      };
    }

    case 'lunge': {
      const ankle: [number, number] = [202, 224];
      const knee: [number, number] = [lerp(200, 214, d), lerp(168, 174, d)];
      const hip: [number, number] = [lerp(172, 162, d), lerp(118, 172, d)];
      const shoulder: [number, number] = [lerp(178, 180, d), lerp(58, 114, d)];
      const elbow: [number, number] = [lerp(178, 179, d), lerp(96, 152, d)];
      const wrist: [number, number] = [lerp(178, 180, d), lerp(132, 188, d)];
      const head: [number, number] = [lerp(182, 188, d), lerp(38, 94, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(170, 88, d)),
        jointLabel: 'Front knee',
        barPos: wrist,
        apparatus: 'dumbbell',
      };
    }

    case 'hinge': {
      const ankle: [number, number] = [175, 224];
      const knee: [number, number] = [lerp(179, 177, d), lerp(168, 171, d)];
      const hip: [number, number] = [lerp(172, 126, d), lerp(116, 128, d)];
      const shoulder: [number, number] = [lerp(176, 198, d), lerp(56, 108, d)];
      const elbow: [number, number] = [lerp(178, 194, d), lerp(94, 146, d)];
      const wrist: [number, number] = [lerp(182, 190, d), lerp(128, 182, d)];
      const head: [number, number] = [lerp(180, 218, d), lerp(36, 98, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(174, 74, d)),
        jointLabel: 'Hip hinge',
        barPos: wrist,
        apparatus: 'barbell',
      };
    }

    case 'horizontal-push': {
      // Bench press / supine press orientation
      const ankle: [number, number] = [242, 224];
      const knee: [number, number] = [232, 170];
      const hip: [number, number] = [182, 166];
      const shoulder: [number, number] = [118, 162];
      const wrist: [number, number] = [lerp(122, 134, d), lerp(82, 144, d)];
      const elbow: [number, number] = [lerp(120, 128, d), lerp(122, 180, d)];
      const head: [number, number] = [92, 158];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(175, 86, d)),
        jointLabel: 'Elbow flexion',
        barPos: wrist,
        apparatus: 'bench',
      };
    }

    case 'incline-push': {
      const ankle: [number, number] = [240, 224];
      const knee: [number, number] = [224, 178];
      const hip: [number, number] = [174, 176];
      const shoulder: [number, number] = [128, 134];
      const wrist: [number, number] = [lerp(132, 142, d), lerp(64, 118, d)];
      const elbow: [number, number] = [lerp(130, 120, d), lerp(98, 152, d)];
      const head: [number, number] = [110, 118];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(174, 88, d)),
        jointLabel: 'Press angle',
        barPos: wrist,
        apparatus: 'incline-bench',
      };
    }

    case 'vertical-push': {
      const ankle: [number, number] = [175, 224];
      const knee: [number, number] = [176, 168];
      const hip: [number, number] = [174, 116];
      const shoulder: [number, number] = [174, 62];
      // Start at shoulder -> press overhead at peak d=1
      const wrist: [number, number] = [lerp(182, 176, d), lerp(64, 16, d)];
      const elbow: [number, number] = [lerp(188, 176, d), lerp(94, 40, d)];
      const head: [number, number] = [lerp(176, 180, d), 42];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(82, 178, d)),
        jointLabel: 'Shoulder flexion',
        barPos: wrist,
        apparatus: 'barbell',
      };
    }

    case 'vertical-pull': {
      // Pull-up / pulldown hanging elevation
      const wrist: [number, number] = [175, 32];
      const shiftY = lerp(0, -48, d);
      const shoulder: [number, number] = [175, 96 + shiftY];
      const elbow: [number, number] = [lerp(175, 198, d), lerp(64, 82, d)];
      const head: [number, number] = [180, 76 + shiftY];
      const hip: [number, number] = [172, 154 + shiftY];
      const knee: [number, number] = [176, 196 + shiftY];
      const ankle: [number, number] = [166, 228 + shiftY];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(175, 58, d)),
        jointLabel: 'Lat pull angle',
        barPos: wrist,
        apparatus: 'pullbar',
      };
    }

    case 'horizontal-pull': {
      const ankle: [number, number] = [160, 224];
      const knee: [number, number] = [166, 170];
      const hip: [number, number] = [146, 122];
      const shoulder: [number, number] = [198, 92];
      const elbow: [number, number] = [lerp(202, 164, d), lerp(130, 88, d)];
      const wrist: [number, number] = [lerp(206, 182, d), lerp(168, 120, d)];
      const head: [number, number] = [218, 78];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(174, 84, d)),
        jointLabel: 'Row retraction',
        barPos: wrist,
        apparatus: 'barbell',
      };
    }

    case 'curl': {
      const ankle: [number, number] = [194, 224];
      const knee: [number, number] = [192, 174];
      const hip: [number, number] = [160, 172];
      const shoulder: [number, number] = [132, 118];
      const elbow: [number, number] = [132, 158];
      const wrist: [number, number] = [lerp(136, 166, d), lerp(196, 134, d)];
      const head: [number, number] = [120, 96];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(172, 46, d)),
        jointLabel: 'Elbow curl',
        barPos: wrist,
        apparatus: 'incline-bench',
      };
    }

    case 'extension': {
      const ankle: [number, number] = [168, 224];
      const knee: [number, number] = [174, 170];
      const hip: [number, number] = [168, 118];
      const shoulder: [number, number] = [180, 64];
      const elbow: [number, number] = [188, 36];
      const wrist: [number, number] = [lerp(160, 222, d), lerp(52, 22, d)];
      const head: [number, number] = [190, 48];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(54, 176, d)),
        jointLabel: 'Triceps extension',
        barPos: wrist,
        apparatus: 'cable-front',
      };
    }

    case 'calf': {
      const lift = lerp(0, -18, d);
      const ankle: [number, number] = [175, 218 + lift];
      const knee: [number, number] = [175, 164 + lift];
      const hip: [number, number] = [174, 112 + lift];
      const shoulder: [number, number] = [174, 56 + lift];
      const elbow: [number, number] = [174, 92 + lift];
      const wrist: [number, number] = [174, 126 + lift];
      const head: [number, number] = [176, 34 + lift];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(72, 134, d)),
        jointLabel: 'Plantarflexion',
        barPos: [shoulder[0], shoulder[1] - 6],
        apparatus: 'barbell',
      };
    }

    case 'core':
    default: {
      // Hollow dead-bug / rollout reach on floor
      const shoulder: [number, number] = [118, 206];
      const hip: [number, number] = [178, 206];
      const head: [number, number] = [94, 202];
      const knee: [number, number] = [lerp(184, 222, d), lerp(164, 198, d)];
      const ankle: [number, number] = [lerp(222, 260, d), lerp(162, 200, d)];
      const elbow: [number, number] = [lerp(118, 86, d), lerp(168, 190, d)];
      const wrist: [number, number] = [lerp(118, 56, d), lerp(136, 186, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(92, 168, d)),
        jointLabel: 'Lever extension',
        barPos: wrist,
        apparatus: 'floor',
      };
    }
  }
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

  const pose = getPose(exercise.movementPattern, progress);
  const activePhase =
    exercise.phases.find((p) => progress >= p.range[0] && progress <= p.range[1]) ??
    exercise.phases[0];

  // Depth offset for 3/4 Isometric 3D view
  const dx = perspective3D ? -14 : 0;
  const dy = perspective3D ? -7 : 0;
  const tensionAlpha = 0.35 + computeDepthFactor(progress) * 0.6;

  return (
    <div className="rounded-xl border border-black/[0.08] dark:border-white/[0.08] bg-[#0D1117] text-[#F2F4F7] overflow-hidden">
      {/* Stage Top Bar — Fixed Single-Line Height */}
      <div className="h-11 flex items-center justify-between gap-3 border-b border-white/[0.07] px-4 text-xs">
        <div className="min-w-0 flex-1 flex items-center gap-2 overflow-hidden">
          <span className="font-medium text-white truncate">{activePhase.name}</span>
          <span className="text-slate-600 shrink-0" aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-[#F95738] truncate">
            {activePhase.angleNote}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setPerspective3D((v) => !v)}
          className={`inline-flex items-center justify-center gap-1.5 min-w-[114px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            perspective3D
              ? 'bg-[#F95738]/20 text-[#FF866B]'
              : 'bg-white/[0.06] text-slate-300 hover:text-white'
          }`}
        >
          <Box className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {perspective3D ? t.view3D : t.view2D}
        </button>
      </div>

      {/* Kinematic Stage Canvas */}
      <div className="relative px-3 py-2">
        <svg
          viewBox="0 0 340 250"
          className="w-full h-[220px] sm:h-[250px] select-none"
          role="img"
          aria-label={`Animated biomechanics demonstration for ${exercise.name}`}
        >
          {/* Perspective Floor Grid */}
          {perspective3D ? (
            <g className="stroke-white/[0.07]" strokeWidth="1">
              <polygon points="48,228 298,228 326,246 20,246" fill="rgba(255,255,255,0.02)" />
              <line x1="90" y1="228" x2="72" y2="246" />
              <line x1="145" y1="228" x2="140" y2="246" />
              <line x1="200" y1="228" x2="208" y2="246" />
              <line x1="255" y1="228" x2="274" y2="246" />
              <line x1="34" y1="237" x2="312" y2="237" />
            </g>
          ) : (
            <line x1="24" y1="228" x2="316" y2="228" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" />
          )}

          {/* Reference Vertical Load Line */}
          <line
            x1={pose.barPos[0]}
            y1="16"
            x2={pose.barPos[0]}
            y2="228"
            stroke="#F95738"
            strokeOpacity="0.22"
            strokeDasharray="3 4"
            strokeWidth="1"
          />

          {/* Apparatus Rendering */}
          {pose.apparatus === 'bench' && (
            <g stroke="#475569" strokeWidth="5" strokeLinecap="round">
              <line x1="96" y1="172" x2="204" y2="172" />
              <line x1="112" y1="174" x2="112" y2="226" strokeWidth="4" />
              <line x1="190" y1="174" x2="190" y2="226" strokeWidth="4" />
            </g>
          )}
          {pose.apparatus === 'incline-bench' && (
            <g stroke="#475569" strokeWidth="5" strokeLinecap="round">
              <line x1="116" y1="126" x2="168" y2="184" />
              <line x1="168" y1="184" x2="206" y2="184" />
              <line x1="142" y1="158" x2="142" y2="226" strokeWidth="4" />
              <line x1="194" y1="186" x2="194" y2="226" strokeWidth="4" />
            </g>
          )}
          {pose.apparatus === 'pullbar' && (
            <g stroke="#64748B" strokeWidth="3.5" strokeLinecap="round">
              <line x1="118" y1="28" x2="232" y2="28" />
              <line x1="126" y1="28" x2="126" y2="226" strokeWidth="2" strokeOpacity="0.35" />
              <line x1="224" y1="28" x2="224" y2="226" strokeWidth="2" strokeOpacity="0.35" />
            </g>
          )}
          {pose.apparatus === 'cable-front' && (
            <line
              x1="46"
              y1="146"
              x2={pose.wrist[0]}
              y2={pose.wrist[1]}
              stroke="#94A3B8"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
          )}

          {/* Far-Side Limb Pair (3D Isometric Depth Layer) */}
          {perspective3D && (
            <g
              stroke="#334155"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              opacity="0.72"
            >
              <polyline
                points={`${pose.ankle[0] + dx},${pose.ankle[1] + dy} ${pose.knee[0] + dx},${pose.knee[1] + dy} ${pose.hip[0] + dx},${pose.hip[1] + dy}`}
              />
              <polyline
                points={`${pose.shoulder[0] + dx},${pose.shoulder[1] + dy} ${pose.elbow[0] + dx},${pose.elbow[1] + dy} ${pose.wrist[0] + dx},${pose.wrist[1] + dy}`}
              />
            </g>
          )}

          {/* Primary Articulated Skeleton */}
          <g stroke="#CBD5E1" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none">
            {/* Leg */}
            <polyline
              points={`${pose.ankle[0]},${pose.ankle[1]} ${pose.knee[0]},${pose.knee[1]} ${pose.hip[0]},${pose.hip[1]}`}
            />
            {/* Spine / Torso */}
            <line
              x1={pose.hip[0]}
              y1={pose.hip[1]}
              x2={pose.shoulder[0]}
              y2={pose.shoulder[1]}
              strokeWidth="11"
              stroke="#E2E8F0"
            />
            {/* Arm */}
            <polyline
              points={`${pose.shoulder[0]},${pose.shoulder[1]} ${pose.elbow[0]},${pose.elbow[1]} ${pose.wrist[0]},${pose.wrist[1]}`}
            />
          </g>

          {/* Active Biomechanical Tension Overlay */}
          <g
            stroke="#F95738"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeOpacity={tensionAlpha}
            fill="none"
          >
            {(exercise.movementPattern === 'squat' || exercise.movementPattern === 'lunge') && (
              <line x1={pose.hip[0] + 3} y1={pose.hip[1]} x2={pose.knee[0] + 3} y2={pose.knee[1]} />
            )}
            {exercise.movementPattern === 'hinge' && (
              <polyline
                points={`${pose.shoulder[0] - 4},${pose.shoulder[1]} ${pose.hip[0] - 4},${pose.hip[1]} ${pose.knee[0] - 4},${pose.knee[1]}`}
              />
            )}
            {(exercise.movementPattern === 'horizontal-push' ||
              exercise.movementPattern === 'incline-push' ||
              exercise.movementPattern === 'vertical-push') && (
              <polyline
                points={`${pose.shoulder[0]},${pose.shoulder[1] - 4} ${pose.elbow[0]},${pose.elbow[1] - 3}`}
              />
            )}
            {(exercise.movementPattern === 'vertical-pull' ||
              exercise.movementPattern === 'horizontal-pull') && (
              <line x1={pose.shoulder[0] - 4} y1={pose.shoulder[1]} x2={pose.hip[0] - 4} y2={pose.hip[1]} />
            )}
            {(exercise.movementPattern === 'curl' || exercise.movementPattern === 'extension') && (
              <line x1={pose.shoulder[0] + 3} y1={pose.shoulder[1]} x2={pose.elbow[0] + 3} y2={pose.elbow[1]} />
            )}
            {exercise.movementPattern === 'core' && (
              <line x1={pose.shoulder[0]} y1={pose.shoulder[1] - 5} x2={pose.hip[0]} y2={pose.hip[1] - 5} />
            )}
            {exercise.movementPattern === 'calf' && (
              <line x1={pose.knee[0] - 4} y1={pose.knee[1]} x2={pose.ankle[0] - 4} y2={pose.ankle[1]} />
            )}
          </g>

          {/* Head */}
          <circle cx={pose.head[0]} cy={pose.head[1]} r="11" fill="#E2E8F0" />

          {/* Joint Pivot Markers */}
          {[pose.ankle, pose.knee, pose.hip, pose.shoulder, pose.elbow, pose.wrist].map(
            ([x, y], idx) => (
              <circle
                key={idx}
                cx={x}
                cy={y}
                r="3.2"
                fill="#0D1117"
                stroke="#F95738"
                strokeWidth="1.8"
              />
            )
          )}

          {/* Barbell / Plate Visual */}
          {(pose.apparatus === 'barbell' || pose.apparatus === 'bench') && (
            <g>
              {perspective3D && (
                <line
                  x1={pose.barPos[0] + dx * 1.4}
                  y1={pose.barPos[1] + dy * 1.4}
                  x2={pose.barPos[0] - dx * 0.4}
                  y2={pose.barPos[1] - dy * 0.4}
                  stroke="#94A3B8"
                  strokeWidth="3"
                />
              )}
              <circle
                cx={pose.barPos[0]}
                cy={pose.barPos[1]}
                r="13"
                fill="#161C24"
                stroke="#F95738"
                strokeWidth="2.2"
              />
              <circle cx={pose.barPos[0]} cy={pose.barPos[1]} r="3" fill="#CBD5E1" />
            </g>
          )}

          {/* Dumbbell Visual */}
          {(pose.apparatus === 'dumbbell' || pose.apparatus === 'incline-bench') && (
            <g>
              <rect
                x={pose.barPos[0] - 9}
                y={pose.barPos[1] - 5}
                width="18"
                height="10"
                rx="2"
                fill="#1E293B"
                stroke="#F95738"
                strokeWidth="1.8"
              />
            </g>
          )}

          {/* Live Telemetry Angle Readout */}
          <g transform="translate(14, 18)">
            <text
              x="0"
              y="10"
              fill="#94A3B8"
              fontSize="10"
              fontFamily="DM Sans, sans-serif"
            >
              {t.jointLabels[pose.jointLabel] ?? pose.jointLabel}
            </text>
            <text
              x="0"
              y="28"
              fill="#F2F4F7"
              fontSize="16"
              fontWeight="600"
              fontFamily="JetBrains Mono, monospace"
            >
              {pose.jointAngleDeg}°
            </text>
          </g>
        </svg>
      </div>

      {/* Zero-Jump Coaching Cue Slot: all phases share one CSS grid cell so height locks to tallest cue */}
      <div className="border-t border-white/[0.06] bg-[#10151C] px-4 py-3 grid">
        {exercise.phases.map((phase, idx) => {
          const isCurrent = activePhase.name === phase.name;
          return (
            <div
              key={phase.name}
              aria-hidden={!isCurrent}
              className={`col-start-1 row-start-1 flex items-start gap-2.5 text-xs leading-relaxed transition-opacity duration-150 ${
                isCurrent ? 'opacity-100' : 'opacity-0 pointer-events-none select-none'
              }`}
            >
              <span className="font-mono tabular-nums text-[11px] font-semibold text-[#F95738] pt-px shrink-0">
                0{idx + 1}
              </span>
              <p className="text-slate-300">
                <span className="font-medium text-white">{phase.name}:</span> {phase.cue}
              </p>
            </div>
          );
        })}
      </div>

      {/* Interactive Playback & Scrubber Controls */}
      <div className="border-t border-white/[0.07] bg-[#12171F] px-4 py-3 space-y-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? t.pauseAria : t.playAria}
            className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F95738] text-white hover:bg-[#e1492c] transition-colors shrink-0"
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
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-slate-300 hover:text-white hover:border-white/25 transition-colors shrink-0"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
              <label htmlFor="phase-scrubber">{t.repCyclePhase}</label>
              <span className="font-mono tabular-nums text-slate-200">
                {Math.round(progress * 100)}%
              </span>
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
              className="w-full accent-[#F95738] cursor-pointer h-1.5 bg-white/15 rounded-lg"
            />
          </div>

          <div className="hidden sm:flex items-center gap-1 rounded-md bg-white/[0.05] p-0.5 shrink-0">
            {[0.5, 1, 1.5].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpeed(s)}
                className={`px-2 py-1 text-[11px] font-mono tabular-nums rounded transition-colors ${
                  speed === s
                    ? 'bg-white text-[#090B0E] font-medium'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {s}×
              </button>
            ))}
          </div>
        </div>

        {/* Uniform-Height 4-Segment Phase Timeline */}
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
                className={`relative overflow-hidden h-11 px-2 pt-2 pb-1.5 rounded-md text-left transition-colors flex flex-col justify-between ${
                  isCurrent
                    ? 'bg-[#F95738]/15 text-white border border-[#F95738]/40'
                    : 'bg-white/[0.04] text-slate-400 border border-transparent hover:text-slate-200 hover:bg-white/[0.06]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-0 right-0 h-[2px] bg-white/[0.07]"
                >
                  <span
                    className="block h-full bg-[#F95738]"
                    style={{ width: `${segmentFill}%` }}
                  />
                </span>
                <span
                  className={`font-mono tabular-nums text-[10px] leading-none ${
                    isCurrent ? 'text-[#FF866B]' : 'text-slate-500'
                  }`}
                >
                  0{idx + 1}
                </span>
                <span className="text-[11px] font-medium leading-none truncate w-full">
                  {phase.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
