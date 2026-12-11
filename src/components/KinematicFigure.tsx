import React, { useEffect, useState } from 'react';
import type { Exercise } from '../data/exercises';
import { computeDepthFactor, getPose, type JointPose } from '../lib/poses';

type Point = [number, number];

interface KinematicFigureProps {
  exercise: Exercise;
  /** Position in the rep cycle, 0 to 1. The default is the bottom of the movement. */
  progress?: number;
  /** Draws the far-side limbs and a floor in perspective. */
  perspective3D?: boolean;
  /** Adds the plumb line, joint pivots and angle arc used in the full-size plate. */
  annotated?: boolean;
  className?: string;
  title?: string;
}

/** The joint whose angle the pose reports, with the two segments that form it. */
function angleJoint(pose: JointPose): [Point, Point, Point] | null {
  const label = pose.jointLabel.toLowerCase();
  if (label.includes('elevation')) return null;
  if (label.includes('knee')) return [pose.hip, pose.knee, pose.ankle];
  if (label.includes('hip') || label.includes('lever')) return [pose.shoulder, pose.hip, pose.knee];
  if (label.includes('shoulder')) return [pose.hip, pose.shoulder, pose.elbow];
  if (label.includes('plantar')) return null;
  return [pose.shoulder, pose.elbow, pose.wrist];
}

function arcPath([a, vertex, b]: [Point, Point, Point], radius: number) {
  const a1 = Math.atan2(a[1] - vertex[1], a[0] - vertex[0]);
  const a2 = Math.atan2(b[1] - vertex[1], b[0] - vertex[0]);
  let delta = a2 - a1;
  while (delta > Math.PI) delta -= 2 * Math.PI;
  while (delta < -Math.PI) delta += 2 * Math.PI;
  const at = (angle: number) =>
    `${vertex[0] + radius * Math.cos(angle)} ${vertex[1] + radius * Math.sin(angle)}`;
  return `M ${at(a1)} A ${radius} ${radius} 0 0 ${delta > 0 ? 1 : 0} ${at(a1 + delta)}`;
}

const line = (...points: Point[]) => points.map((p) => `${p[0]},${p[1]}`).join(' ');

/** Ink drawing of an exercise at one instant of the rep. Pure: no timers, no state. */
export const KinematicFigure = React.memo(function KinematicFigure({
  exercise,
  progress = 0.6,
  perspective3D = false,
  annotated = false,
  className,
  title,
}: KinematicFigureProps) {
  const pose = getPose(exercise, progress);
  // Depth offset for the 3/4 isometric view
  const dx = perspective3D ? -14 : 0;
  const dy = perspective3D ? -7 : 0;
  const tensionAlpha = 0.45 + computeDepthFactor(progress) * 0.55;
  const joint = angleJoint(pose);
  const leg = line(pose.ankle, pose.knee, pose.hip);
  const torso = line(pose.hip, pose.shoulder);
  const arm = line(pose.shoulder, pose.elbow, pose.wrist);

  return (
    <svg
      viewBox={annotated ? '0 -8 340 258' : '36 -10 270 252'}
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {/* Floor */}
      {perspective3D ? (
        <g stroke="var(--rule)" strokeWidth="1" fill="none">
          <polygon points="48,228 298,228 326,246 20,246" />
          <line x1="90" y1="228" x2="72" y2="246" />
          <line x1="145" y1="228" x2="140" y2="246" />
          <line x1="200" y1="228" x2="208" y2="246" />
          <line x1="255" y1="228" x2="274" y2="246" />
          <line x1="34" y1="237" x2="312" y2="237" />
        </g>
      ) : (
        <line x1="44" y1="228" x2="298" y2="228" stroke="var(--rule-strong)" strokeWidth="1.5" />
      )}

      {/* Plumb line through the load */}
      {annotated && (
        <line
          x1={pose.barPos[0]}
          y1="16"
          x2={pose.barPos[0]}
          y2="228"
          stroke="var(--accent)"
          strokeOpacity="0.5"
          strokeDasharray="3 4"
          strokeWidth="1"
        />
      )}

          {/* Support / Station Rendering */}
          {pose.support === 'flat-bench' && (
            <g stroke="var(--ink-faint)" strokeWidth="5" strokeLinecap="round">
              <line x1="96" y1="172" x2="204" y2="172" />
              <line x1="112" y1="174" x2="112" y2="226" strokeWidth="4" />
              <line x1="190" y1="174" x2="190" y2="226" strokeWidth="4" />
            </g>
          )}
          {pose.support === 'incline-bench' && (
            <g stroke="var(--ink-faint)" strokeWidth="5" strokeLinecap="round">
              <line x1="116" y1="126" x2="168" y2="184" />
              <line x1="168" y1="184" x2="206" y2="184" />
              <line x1="142" y1="158" x2="142" y2="226" strokeWidth="4" />
              <line x1="194" y1="186" x2="194" y2="226" strokeWidth="4" />
            </g>
          )}
          {pose.support === 'upright-bench' && (
            <g stroke="var(--ink-faint)" strokeWidth="5" strokeLinecap="round">
              <line x1="146" y1="100" x2="152" y2="180" />
              <line x1="152" y1="180" x2="198" y2="180" />
              <line x1="156" y1="182" x2="156" y2="226" strokeWidth="4" />
              <line x1="192" y1="182" x2="192" y2="226" strokeWidth="4" />
            </g>
          )}
          {pose.support === 'rear-bench' && (
            <g stroke="var(--ink-faint)" strokeWidth="5" strokeLinecap="round">
              <line x1="94" y1="180" x2="136" y2="180" />
              <line x1="102" y1="182" x2="102" y2="226" strokeWidth="4" />
              <line x1="128" y1="182" x2="128" y2="226" strokeWidth="4" />
            </g>
          )}
          {pose.support === 'pullbar' && (
            <g stroke="var(--ink-soft)" strokeWidth="3.5" strokeLinecap="round">
              <line x1="118" y1="28" x2="232" y2="28" />
              <line x1="126" y1="28" x2="126" y2="226" strokeWidth="2" strokeOpacity="0.35" />
              <line x1="224" y1="28" x2="224" y2="226" strokeWidth="2" strokeOpacity="0.35" />
            </g>
          )}
          {pose.support === 'dip-bars' && (
            <g stroke="var(--ink-soft)" strokeWidth="4" strokeLinecap="round">
              {perspective3D && (
                <line
                  x1={142 + dx}
                  y1={132 + dy}
                  x2={212 + dx}
                  y2={132 + dy}
                  strokeOpacity="0.55"
                />
              )}
              <line x1="142" y1="132" x2="212" y2="132" />
              <line x1="150" y1="134" x2="150" y2="226" strokeWidth="3" strokeOpacity="0.55" />
              <line x1="204" y1="134" x2="204" y2="226" strokeWidth="3" strokeOpacity="0.55" />
            </g>
          )}
          {pose.support === 'cable-top-seat' && (
            <g>
              {/* Overhead Pulley Frame & Stack */}
              <g stroke="var(--ink-faint)" strokeWidth="3.5" strokeLinecap="round">
                <line x1="148" y1="22" x2="246" y2="22" />
                <line x1="246" y1="22" x2="246" y2="226" strokeOpacity="0.65" />
                {/* Seat & Knee Pad */}
                <line x1="146" y1="184" x2="196" y2="184" strokeWidth="5" />
                <line x1="170" y1="186" x2="170" y2="226" strokeWidth="4" />
                <line x1="194" y1="168" x2="214" y2="168" stroke="var(--ink-soft)" strokeWidth="4.5" />
              </g>
              <circle cx="184" cy="24" r="5" fill="var(--sheet)" stroke="var(--ink-faint)" strokeWidth="1.8" />
              <line
                x1={pose.cableOrigin?.[0] ?? 184}
                y1={pose.cableOrigin?.[1] ?? 24}
                x2={pose.wrist[0]}
                y2={pose.wrist[1]}
                stroke="var(--ink-faint)"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
            </g>
          )}
          {pose.support === 'cable-row-bench' && (
            <g>
              {/* Low-Row Bench, Footplate & Cable Column */}
              <g stroke="var(--ink-faint)" strokeWidth="4" strokeLinecap="round">
                <line x1="108" y1="182" x2="200" y2="182" strokeWidth="5" />
                <line x1="126" y1="184" x2="126" y2="226" />
                <line x1="188" y1="184" x2="188" y2="226" />
                <line x1="248" y1="164" x2="256" y2="202" stroke="var(--ink-soft)" strokeWidth="4.5" />
                <line x1="296" y1="92" x2="296" y2="226" strokeOpacity="0.7" />
              </g>
              <circle cx="294" cy="152" r="5" fill="var(--sheet)" stroke="var(--ink-faint)" strokeWidth="1.8" />
              <line
                x1={pose.cableOrigin?.[0] ?? 294}
                y1={pose.cableOrigin?.[1] ?? 152}
                x2={pose.wrist[0]}
                y2={pose.wrist[1]}
                stroke="var(--ink-faint)"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
            </g>
          )}
          {pose.support === 'cable-mid' && (
            <g>
              <line
                x1="46"
                y1={Math.min(52, pose.cableOrigin?.[1] ?? 52)}
                x2="46"
                y2="226"
                stroke="var(--ink-faint)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeOpacity="0.7"
              />
              <circle
                cx={pose.cableOrigin?.[0] ?? 52}
                cy={pose.cableOrigin?.[1] ?? 146}
                r="5"
                fill="var(--sheet)"
                stroke="var(--ink-faint)"
                strokeWidth="1.8"
              />
              <line
                x1={pose.cableOrigin?.[0] ?? 52}
                y1={pose.cableOrigin?.[1] ?? 146}
                x2={pose.wrist[0]}
                y2={pose.wrist[1]}
                stroke="var(--ink-faint)"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
            </g>
          )}
          {pose.support === 'calf-machine' && (
            <g>
              {/* Elevated Calf Block */}
              <rect
                x="162"
                y="214"
                width="28"
                height="13"
                rx="2"
                fill="var(--sheet)"
                stroke="var(--ink-soft)"
                strokeWidth="1.8"
              />
              {/* Standing Calf Machine Frame & Pivoting Shoulder Yoke */}
              <g stroke="var(--ink-faint)" strokeWidth="4" strokeLinecap="round">
                <line x1="126" y1="38" x2="126" y2="226" />
                <line x1="126" y1={pose.shoulder[1] - 8} x2={pose.shoulder[0] + 8} y2={pose.shoulder[1] - 8} />
              </g>
              <rect
                x={pose.shoulder[0] - 11}
                y={pose.shoulder[1] - 13}
                width="22"
                height="9"
                rx="3"
                fill="var(--sheet)"
                stroke="var(--accent)"
                strokeWidth="1.8"
              />
            </g>
          )}

          {pose.support === 'low-bar' && (
            <g stroke="var(--ink-soft)" strokeWidth="3.5" strokeLinecap="round">
              <line x1="184" y1="120" x2="244" y2="120" />
              <line x1="240" y1="120" x2="240" y2="226" strokeWidth="2" strokeOpacity="0.45" />
            </g>
          )}
          {pose.support === 'leg-press' && (
            <g stroke="var(--ink-faint)" strokeWidth="5" strokeLinecap="round">
              {/* Reclined pad, seat and rail */}
              <line x1="88" y1="146" x2="136" y2="198" />
              <line x1="136" y1="198" x2="168" y2="198" />
              <line x1="140" y1="200" x2="140" y2="226" strokeWidth="4" />
              <line x1="190" y1="196" x2="272" y2="120" strokeWidth="3" strokeOpacity="0.6" />
              {/* Platform travels with the feet */}
              <line
                x1={pose.ankle[0] - 12}
                y1={pose.ankle[1] - 20}
                x2={pose.ankle[0] + 16}
                y2={pose.ankle[1] + 12}
                stroke="var(--accent)"
              />
            </g>
          )}
          {pose.support === 'leg-extension-machine' && (
            <g stroke="var(--ink-faint)" strokeWidth="5" strokeLinecap="round">
              <line x1="132" y1="104" x2="142" y2="176" />
              <line x1="142" y1="178" x2="196" y2="178" />
              <line x1="164" y1="180" x2="164" y2="226" strokeWidth="4" />
              <line x1={pose.knee[0]} y1="178" x2={pose.ankle[0]} y2={pose.ankle[1]} strokeWidth="3" />
            </g>
          )}
          {pose.support === 'leg-curl-machine' && (
            <g stroke="var(--ink-faint)" strokeWidth="5" strokeLinecap="round">
              <line x1="96" y1="172" x2="212" y2="172" />
              <line x1="112" y1="174" x2="112" y2="226" strokeWidth="4" />
              <line x1="196" y1="174" x2="196" y2="226" strokeWidth="4" />
              <line x1="212" y1="172" x2={pose.ankle[0]} y2={pose.ankle[1]} strokeWidth="3" />
            </g>
          )}
          {pose.support === 'hyper-bench' && (
            <g stroke="var(--ink-faint)" strokeWidth="5" strokeLinecap="round">
              <line x1="156" y1="172" x2="180" y2="160" />
              <line x1="166" y1="170" x2="140" y2="226" strokeWidth="4" />
              <line x1="88" y1="214" x2="116" y2="226" strokeWidth="4" />
              <line x1="104" y1="222" x2="150" y2="206" strokeWidth="3" />
            </g>
          )}
          {pose.support === 'seated-calf-machine' && (
            <g stroke="var(--ink-faint)" strokeWidth="5" strokeLinecap="round">
              <line x1="136" y1="182" x2="182" y2="182" />
              <line x1="152" y1="184" x2="152" y2="226" strokeWidth="4" />
              <rect x="204" y="218" width="28" height="9" rx="2" fill="var(--sheet)" strokeWidth="1.8" />
              <line
                x1={pose.knee[0] - 18}
                y1={pose.knee[1] - 10}
                x2={pose.knee[0] + 4}
                y2={pose.knee[1] - 10}
                stroke="var(--accent)"
              />
            </g>
          )}

          {/* Limbs resting on the leg machines get a roller pad */}
          {(pose.support === 'leg-extension-machine' || pose.support === 'leg-curl-machine') && (
            <circle cx={pose.ankle[0]} cy={pose.ankle[1]} r="10" fill="var(--sheet)" stroke="var(--accent)" strokeWidth="2" />
          )}

          {/* Far-side limbs */}
          {(perspective3D || (pose.rearKnee && pose.rearFoot)) && (
            <g
              stroke="var(--ink-faint)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              opacity="0.38"
            >
              {pose.rearKnee && pose.rearFoot ? (
                <polyline points={line(pose.rearFoot, pose.rearKnee, [pose.hip[0] + dx * 0.4, pose.hip[1] + dy * 0.4])} />
              ) : (
                <polyline points={leg} transform={`translate(${dx} ${dy})`} />
              )}
              {perspective3D && <polyline points={arm} transform={`translate(${dx} ${dy})`} />}
            </g>
          )}

          {/* Body drawn as an engraving: an ink outline with a paper core */}
          <g strokeLinecap="round" strokeLinejoin="round" fill="none">
            <g stroke="var(--ink)">
              <polyline points={leg} strokeWidth="13" />
              <polyline points={torso} strokeWidth="19" />
              <polyline points={arm} strokeWidth="11" />
            </g>
            <g stroke="var(--sheet)">
              <polyline points={leg} strokeWidth="9" />
              <polyline points={torso} strokeWidth="15" />
              <polyline points={arm} strokeWidth="7" />
            </g>
          </g>

          {/* Muscle under tension */}
          <g stroke="var(--accent)" strokeWidth="6" strokeLinecap="round" strokeOpacity={tensionAlpha} fill="none">
            {(exercise.movementPattern === 'squat' || exercise.movementPattern === 'lunge') && (
              <polyline points={line(pose.hip, pose.knee)} />
            )}
            {exercise.movementPattern === 'hinge' && <polyline points={line(pose.shoulder, pose.hip, pose.knee)} />}
            {(exercise.movementPattern === 'horizontal-push' ||
              exercise.movementPattern === 'incline-push' ||
              exercise.movementPattern === 'vertical-push' ||
              exercise.movementPattern === 'curl' ||
              exercise.movementPattern === 'extension') && <polyline points={line(pose.shoulder, pose.elbow)} />}
            {(exercise.movementPattern === 'vertical-pull' ||
              exercise.movementPattern === 'horizontal-pull' ||
              exercise.movementPattern === 'core') && <polyline points={line(pose.shoulder, pose.hip)} />}
            {exercise.movementPattern === 'calf' && <polyline points={line(pose.knee, pose.ankle)} />}
          </g>

          {/* Head */}
          <circle cx={pose.head[0]} cy={pose.head[1]} r="11" fill="var(--sheet)" stroke="var(--ink)" strokeWidth="2" />

          {/* Joint pivots and angle arc */}
          {annotated && (
            <g>
              {joint && <path d={arcPath(joint, 22)} fill="none" stroke="var(--accent)" strokeWidth="1.5" />}
              {[pose.ankle, pose.knee, pose.hip, pose.shoulder, pose.elbow, pose.wrist].map(([x, y], idx) => (
                <circle key={idx} cx={x} cy={y} r="3" fill="var(--sheet)" stroke="var(--ink)" strokeWidth="1.5" />
              ))}
            </g>
          )}

          {/* Load Rendering */}
          {pose.load === 'barbell' && (
            <g>
              {perspective3D && (
                <line
                  x1={pose.barPos[0] + dx * 1.4}
                  y1={pose.barPos[1] + dy * 1.4}
                  x2={pose.barPos[0] - dx * 0.4}
                  y2={pose.barPos[1] - dy * 0.4}
                  stroke="var(--ink-faint)"
                  strokeWidth="3"
                />
              )}
              <circle
                cx={pose.barPos[0]}
                cy={pose.barPos[1]}
                r="13"
                fill="var(--sheet)"
                stroke="var(--accent)"
                strokeWidth="2.2"
              />
              <circle cx={pose.barPos[0]} cy={pose.barPos[1]} r="3" fill="var(--ink)" />
            </g>
          )}

          {pose.load === 'dumbbell' && (
            <g>
              <rect
                x={pose.barPos[0] - 9}
                y={pose.barPos[1] - 5}
                width="18"
                height="10"
                rx="2"
                fill="var(--sheet)"
                stroke="var(--accent)"
                strokeWidth="1.8"
              />
            </g>
          )}

          {pose.load === 'kettlebell' && (
            <g>
              {/* Kettlebell Handle */}
              <path
                d={`M ${pose.barPos[0] - 5} ${pose.barPos[1] + 2} A 5 5 0 0 1 ${pose.barPos[0] + 5} ${pose.barPos[1] + 2}`}
                fill="none"
                stroke="var(--ink)"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              {/* Kettlebell Bell Body */}
              <circle
                cx={pose.barPos[0]}
                cy={pose.barPos[1] + 10}
                r="8.5"
                fill="var(--sheet)"
                stroke="var(--accent)"
                strokeWidth="2"
              />
            </g>
          )}

          {pose.load === 'cable-handle' && (
            <g>
              <rect
                x={pose.wrist[0] - 5}
                y={pose.wrist[1] - 3}
                width="10"
                height="6"
                rx="1.5"
                fill="var(--sheet)"
                stroke="var(--accent)"
                strokeWidth="1.8"
              />
            </g>
          )}

          {pose.load === 'ab-wheel' && (
            <g>
              <circle
                cx={pose.barPos[0]}
                cy={pose.barPos[1]}
                r="12"
                fill="var(--sheet)"
                stroke="var(--accent)"
                strokeWidth="2.2"
              />
              <line
                x1={pose.barPos[0] - 7}
                y1={pose.barPos[1]}
                x2={pose.barPos[0] + 7}
                y2={pose.barPos[1]}
                stroke="var(--ink)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </g>
          )}

          {pose.load === 'dip-belt-plate' && pose.beltPos && (
            <g>
              <line
                x1={pose.hip[0]}
                y1={pose.hip[1] + 4}
                x2={pose.beltPos[0]}
                y2={pose.beltPos[1] - 7}
                stroke="var(--ink-faint)"
                strokeWidth="2"
                strokeDasharray="2 2"
              />
              <circle
                cx={pose.beltPos[0]}
                cy={pose.beltPos[1]}
                r="9"
                fill="var(--sheet)"
                stroke="var(--accent)"
                strokeWidth="2"
              />
              <circle cx={pose.beltPos[0]} cy={pose.beltPos[1]} r="2.2" fill="var(--ink)" />
            </g>
          )}

    </svg>
  );
});

/** Loops the rep cycle while `playing`, otherwise rests on `restAt`. */
export function useRepLoop(playing: boolean, restAt = 0.6) {
  const [progress, setProgress] = useState(restAt);

  useEffect(() => {
    if (!playing || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setProgress(restAt);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      setProgress(((now - start) / 2800) % 1);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, restAt]);

  return progress;
}

/** A small figure that moves only while its row or card is hovered or focused. */
export const FigureThumb: React.FC<{ exercise: Exercise; playing: boolean; className?: string }> = ({
  exercise,
  playing,
  className,
}) => {
  const progress = useRepLoop(playing);
  return <KinematicFigure exercise={exercise} progress={progress} className={className} />;
};
