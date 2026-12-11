import React, { useId, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { EXERCISES, MUSCLE_METADATA, type MuscleId } from '../data/exercises';
import { UI_COPY } from '../i18n/translations';
import { useTrainingStore } from '../store/useTrainingStore';
import { Segmented } from './ui';

interface AnatomicalBodyMapProps {
  side: 'front' | 'back';
  onSideChange?: (side: 'front' | 'back') => void;
  selectedMuscles?: MuscleId[];
  onToggleMuscle?: (muscle: MuscleId) => void;
  primaryMuscles?: MuscleId[];
  secondaryMuscles?: MuscleId[];
  heatIntensity?: Partial<Record<MuscleId, number>>;
  compact?: boolean;
  showSideToggle?: boolean;
  /** Hides the readout under the figure when the parent renders its own. */
  showReadout?: boolean;
  onHoverMuscle?: (muscle: MuscleId | null) => void;
}

interface MuscleRegion {
  id: MuscleId;
  paths: string[];
}

const FRONT_REGIONS: MuscleRegion[] = [
  {
    id: 'traps',
    paths: [
      'M118 82 C110 88 96 95 85 102 L112 106 L124 92 Z',
      'M162 82 C170 88 184 95 195 102 L168 106 L156 92 Z',
    ],
  },
  {
    id: 'front-delts',
    paths: [
      'M85 103 C73 108 67 122 69 138 C76 135 86 128 94 118 C96 112 93 105 85 103 Z',
      'M195 103 C207 108 213 122 211 138 C204 135 194 128 186 118 C184 112 187 105 195 103 Z',
    ],
  },
  {
    id: 'side-delts',
    paths: [
      'M74 112 C64 118 60 132 63 148 L71 144 C70 132 72 121 78 114 Z',
      'M206 112 C216 118 220 132 217 148 L209 144 C210 132 208 121 202 114 Z',
    ],
  },
  {
    id: 'chest',
    paths: [
      'M138 110 C122 108 102 111 94 119 C91 134 96 151 112 156 C125 159 136 154 138 146 Z',
      'M142 110 C158 108 178 111 186 119 C189 134 184 151 168 156 C155 159 144 154 142 146 Z',
    ],
  },
  {
    id: 'biceps',
    paths: [
      'M70 144 C64 162 62 182 67 198 C75 198 83 188 86 172 C88 158 84 146 70 144 Z',
      'M210 144 C216 162 218 182 213 198 C205 198 197 188 194 172 C192 158 196 146 210 144 Z',
    ],
  },
  {
    id: 'forearms',
    paths: [
      'M65 204 C57 224 51 248 48 268 L61 271 C68 250 74 228 77 205 Z',
      'M215 204 C223 224 229 248 232 268 L219 271 C212 250 206 228 203 205 Z',
    ],
  },
  {
    id: 'abs',
    paths: [
      'M121 164 L138 164 L138 184 L122 184 Z',
      'M142 164 L159 164 L158 184 L142 184 Z',
      'M122 188 L138 188 L138 209 L123 209 Z',
      'M142 188 L158 188 L157 209 L142 209 Z',
      'M124 213 L138 213 L138 235 L127 235 Z',
      'M142 213 L156 213 L153 235 L142 235 Z',
      'M128 239 L138 239 L138 260 L132 257 Z',
      'M142 239 L152 239 L148 257 L142 260 Z',
    ],
  },
  {
    id: 'obliques',
    paths: [
      'M99 160 C103 184 105 212 102 238 L120 246 C119 216 118 186 118 162 Z',
      'M181 160 C177 184 175 212 178 238 L160 246 C161 216 162 186 162 162 Z',
    ],
  },
  {
    id: 'quads',
    paths: [
      'M100 264 C90 296 89 342 98 386 C110 392 124 388 131 372 C135 338 135 298 133 272 C121 268 110 264 100 264 Z',
      'M180 264 C190 296 191 342 182 386 C170 392 156 388 149 372 C145 338 145 298 147 272 C159 268 170 264 180 264 Z',
    ],
  },
  {
    id: 'calves',
    paths: [
      'M98 416 C92 442 93 468 101 496 L114 496 C121 470 123 444 119 418 Z',
      'M182 416 C188 442 187 468 179 496 L166 496 C159 470 157 444 161 418 Z',
    ],
  },
];

const BACK_REGIONS: MuscleRegion[] = [
  {
    id: 'traps',
    paths: [
      'M122 80 C108 88 92 96 84 104 L112 118 L140 144 L168 118 L196 104 C188 96 172 88 158 80 L140 84 Z',
    ],
  },
  {
    id: 'rear-delts',
    paths: [
      'M84 105 C71 112 65 126 68 142 C78 139 90 130 98 118 C94 111 89 107 84 105 Z',
      'M196 105 C209 112 215 126 212 142 C202 139 190 130 182 118 C186 111 191 107 196 105 Z',
    ],
  },
  {
    id: 'mid-back',
    paths: [
      'M108 124 L138 148 L138 188 L112 174 Z',
      'M172 124 L142 148 L142 188 L168 174 Z',
    ],
  },
  {
    id: 'lats',
    paths: [
      'M95 136 C91 162 96 192 108 214 L124 204 C118 184 112 162 108 136 Z',
      'M185 136 C189 162 184 192 172 214 L156 204 C162 184 168 162 172 136 Z',
    ],
  },
  {
    id: 'triceps',
    paths: [
      'M68 146 C61 165 61 186 67 202 C77 198 85 186 87 168 C87 156 81 147 68 146 Z',
      'M212 146 C219 165 219 186 213 202 C203 198 195 186 193 168 C193 156 199 147 212 146 Z',
    ],
  },
  {
    id: 'forearms',
    paths: [
      'M65 206 C56 226 51 250 48 269 L61 271 C69 250 75 228 77 207 Z',
      'M215 206 C224 226 229 250 232 269 L219 271 C211 250 205 228 203 207 Z',
    ],
  },
  {
    id: 'lower-back',
    paths: [
      'M114 194 L138 194 L138 242 L117 236 Z',
      'M142 194 L166 194 L163 236 L142 242 Z',
    ],
  },
  {
    id: 'glutes',
    paths: [
      'M100 244 C92 266 93 292 104 308 C118 312 132 306 138 292 L138 248 Z',
      'M180 244 C188 266 187 292 176 308 C162 312 148 306 142 292 L142 248 Z',
    ],
  },
  {
    id: 'hamstrings',
    paths: [
      'M98 312 C92 340 93 370 100 392 C112 394 126 390 132 374 C135 350 135 326 133 310 Z',
      'M182 312 C188 340 187 370 180 392 C168 394 154 390 148 374 C145 350 145 326 147 310 Z',
    ],
  },
  {
    id: 'calves',
    paths: [
      'M98 412 C90 436 92 464 102 496 L116 496 C125 466 126 438 122 412 Z',
      'M182 412 C190 436 188 464 178 496 L164 496 C155 466 154 438 158 412 Z',
    ],
  },
];

// Where each leader line starts, on the left half of the figure.
const LABEL_ANCHORS: Partial<Record<MuscleId, [number, number]>> = {
  traps: [108, 98],
  'front-delts': [80, 118],
  'side-delts': [66, 130],
  'rear-delts': [80, 122],
  chest: [112, 132],
  biceps: [74, 170],
  triceps: [74, 172],
  forearms: [62, 236],
  abs: [128, 198],
  obliques: [108, 204],
  'mid-back': [122, 156],
  lats: [104, 174],
  'lower-back': [124, 216],
  glutes: [114, 276],
  quads: [112, 326],
  hamstrings: [112, 350],
  calves: [106, 454],
};

const SILHOUETTE =
  'M128 66 C128 74 126 80 122 84 C108 92 92 95 80 102 C66 110 61 124 62 142 C60 158 58 176 59 192 C55 204 52 214 51 224 C47 240 45 255 44 268 C40 276 37 284 40 292 C42 299 48 302 52 297 C56 292 60 282 62 272 C68 255 76 232 79 214 C83 200 87 186 89 174 C90 168 91 162 92 157 C95 175 100 195 100 212 C99 226 95 238 93 250 C87 280 87 320 93 358 C96 375 98 388 97 398 C90 420 89 445 95 468 C99 484 101 498 101 508 C98 516 90 520 89 525 C88 531 98 533 108 532 C114 532 118 529 117 523 C116 518 115 514 116 508 C119 482 126 455 124 430 C123 416 123 406 126 396 C132 375 137 340 138 300 L140 294 L142 300 C143 340 148 375 154 396 C157 406 157 416 156 430 C154 455 161 482 164 508 C165 514 164 518 163 523 C162 529 166 532 172 532 C182 533 192 531 191 525 C190 520 182 516 179 508 C179 498 181 484 185 468 C191 445 190 420 183 398 C182 388 184 375 187 358 C193 320 193 280 187 250 C185 238 181 226 180 212 C180 195 185 175 188 157 C189 162 190 168 191 174 C193 186 197 200 201 214 C204 232 212 255 218 272 C220 282 224 292 228 297 C232 302 238 299 240 292 C243 284 240 276 236 268 C235 255 233 240 229 224 C228 214 225 204 221 192 C222 176 220 158 218 142 C219 124 214 110 200 102 C188 95 172 92 158 84 C154 80 152 74 152 66 Z';

export const AnatomicalBodyMap: React.FC<AnatomicalBodyMapProps> = ({
  side,
  onSideChange,
  selectedMuscles = [],
  onToggleMuscle,
  primaryMuscles = [],
  secondaryMuscles = [],
  heatIntensity,
  compact = false,
  showSideToggle = true,
  showReadout = true,
  onHoverMuscle,
}) => {
  const [hoveredMuscle, setHovered] = useState<MuscleId | null>(null);
  const language = useTrainingStore((s) => s.language);
  const t = UI_COPY[language];
  const uid = useId().replace(/:/g, '');

  const setHoveredMuscle = (muscle: MuscleId | null) => {
    setHovered(muscle);
    onHoverMuscle?.(muscle);
  };

  const exerciseCountByMuscle = useMemo(() => countExercisesByMuscle(), []);

  const regions = side === 'front' ? FRONT_REGIONS : BACK_REGIONS;
  const interactive = Boolean(onToggleMuscle);

  /** Solid ink wash plus an engraving hatch on top. */
  const getRegionStyle = (id: MuscleId) => {
    const isHovered = hoveredMuscle === id;
    const heat = Math.min(1, heatIntensity?.[id] ?? 0);

    if (selectedMuscles.includes(id) || primaryMuscles.includes(id)) {
      return { color: 'var(--accent)', wash: isHovered ? 1 : 0.88, hatch: 'dense' };
    }
    if (secondaryMuscles.includes(id)) {
      return { color: 'var(--ochre)', wash: isHovered ? 0.7 : 0.5, hatch: 'cross' };
    }
    if (heat > 0) {
      return { color: 'var(--accent)', wash: 0.12 + heat * 0.78, hatch: heat > 0.5 ? 'dense' : 'fine' };
    }
    if (isHovered && interactive) {
      return { color: 'var(--accent)', wash: 0.34, hatch: 'dense' };
    }
    return { color: 'var(--ink)', wash: 0.03, hatch: 'fine' };
  };

  const activeHoverMeta = hoveredMuscle ? MUSCLE_METADATA[hoveredMuscle] : null;
  const anchor = hoveredMuscle ? LABEL_ANCHORS[hoveredMuscle] : undefined;

  return (
    <div className="flex flex-col items-center w-full">
      {showSideToggle && onSideChange && (
        <Segmented
          className="mb-3"
          value={side}
          onChange={onSideChange}
          options={[
            { value: 'front', label: t.bodyMap.anteriorShort },
            { value: 'back', label: t.bodyMap.posteriorShort },
          ]}
        />
      )}

      <div className={`relative w-full flex items-center justify-center ${compact ? 'max-w-[170px]' : 'max-w-[250px]'}`}>
        <svg
          viewBox="0 0 280 550"
          className="w-full h-auto select-none overflow-visible"
          role={interactive ? 'group' : 'img'}
          aria-label={side === 'front' ? t.bodyMap.mapAnteriorAria : t.bodyMap.mapPosteriorAria}
        >
          <defs>
            <pattern id={`${uid}-fine`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
              <line x1="0" y1="0" x2="0" y2="5" stroke="var(--ink)" strokeWidth="0.7" strokeOpacity="0.32" />
            </pattern>
            <pattern id={`${uid}-dense`} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
              <line x1="0" y1="0" x2="0" y2="4" stroke="var(--paper)" strokeWidth="1" strokeOpacity="0.5" />
            </pattern>
            <pattern id={`${uid}-cross`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <path d="M0 0V6M0 0H6" stroke="var(--ink)" strokeWidth="0.7" strokeOpacity="0.45" />
            </pattern>
          </defs>

          {/* Measuring guides */}
          <g stroke="var(--rule)" strokeWidth="1" aria-hidden="true">
            <line x1="140" y1="0" x2="140" y2="550" strokeDasharray="3 4" />
            {[42, 128, 258, 398, 508].map((y) => (
              <g key={y}>
                <line x1="8" y1={y} x2="24" y2={y} />
                <line x1="256" y1={y} x2="272" y2={y} />
              </g>
            ))}
          </g>

          {/* Silhouette */}
          <g fill="var(--sheet)" stroke="var(--ink)" strokeWidth="1.4" strokeLinejoin="round">
            <ellipse cx="140" cy="42" rx="19" ry="25" />
            <path d={SILHOUETTE} />
          </g>

          {/* Muscle groups */}
          {regions.map((region) => {
            const meta = MUSCLE_METADATA[region.id];
            const style = getRegionStyle(region.id);
            const isSelected = selectedMuscles.includes(region.id);

            return (
              <g
                key={`${side}-${region.id}`}
                role={interactive ? 'button' : undefined}
                tabIndex={interactive ? 0 : undefined}
                aria-label={`${t.muscles[region.id]} (${meta.latinName})`}
                aria-pressed={interactive ? isSelected : undefined}
                onMouseEnter={() => setHoveredMuscle(region.id)}
                onMouseLeave={() => setHoveredMuscle(null)}
                onFocus={() => setHoveredMuscle(region.id)}
                onBlur={() => setHoveredMuscle(null)}
                onClick={() => onToggleMuscle?.(region.id)}
                onKeyDown={(e) => {
                  if (interactive && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onToggleMuscle?.(region.id);
                  }
                }}
                className={interactive ? 'cursor-pointer outline-none [&:focus-visible>path]:stroke-[3px]' : undefined}
              >
                {region.paths.map((d, idx) => (
                  <React.Fragment key={idx}>
                    <path
                      d={d}
                      fill={style.color}
                      fillOpacity={style.wash}
                      stroke="var(--ink)"
                      strokeWidth={0.9}
                      strokeLinejoin="round"
                      style={{ transition: 'fill-opacity 350ms ease, fill 350ms ease' }}
                    />
                    <path d={d} fill={`url(#${uid}-${style.hatch})`} pointerEvents="none" />
                  </React.Fragment>
                ))}
              </g>
            );
          })}

          {/* Leader line with the Latin name */}
          {!compact && anchor && activeHoverMeta && (
            <g key={`${side}-${hoveredMuscle}`} pointerEvents="none" aria-hidden="true">
              <motion.path
                d={`M ${anchor[0]} ${anchor[1]} L 36 ${anchor[1] - 26} L 0 ${anchor[1] - 26}`}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.6"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.3 }}
              />
              <circle cx={anchor[0]} cy={anchor[1]} r="3.5" fill="var(--accent)" />
              <motion.text
                x="0"
                y={anchor[1] - 33}
                fontSize="17"
                fontStyle="italic"
                fontFamily="Fraunces, serif"
                fill="var(--ink)"
                stroke="var(--paper)"
                strokeWidth="5"
                style={{ paintOrder: 'stroke' }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.15 }}
              >
                {activeHoverMeta.latinName}
              </motion.text>
            </g>
          )}
        </svg>
      </div>

      {!compact && showReadout && (
        <MuscleReadout muscle={hoveredMuscle} interactive={interactive} />
      )}
    </div>
  );
};

function countExercisesByMuscle() {
  const counts: Partial<Record<MuscleId, number>> = {};
  for (const ex of EXERCISES) {
    new Set([...ex.primaryMuscles, ...ex.secondaryMuscles]).forEach((m) => {
      counts[m] = (counts[m] ?? 0) + 1;
    });
  }
  return counts;
}

/** Fixed-height caption naming the muscle under the pointer. */
export const MuscleReadout: React.FC<{ muscle: MuscleId | null; interactive?: boolean }> = ({
  muscle,
  interactive = true,
}) => {
  const language = useTrainingStore((s) => s.language);
  const t = UI_COPY[language];
  const counts = useMemo(() => countExercisesByMuscle(), []);

  return (
    <div className="mt-3 h-[52px] w-full border-t border-rule pt-2.5 flex items-center justify-between gap-3 text-xs">
      {muscle ? (
        <>
          <div className="min-w-0">
            <p className="font-semibold truncate leading-tight">{t.muscles[muscle]}</p>
            <p className="mt-0.5 font-display italic text-ink-faint truncate leading-tight">
              {MUSCLE_METADATA[muscle].latinName}
            </p>
          </div>
          <span className="font-mono tabular-nums text-accent shrink-0">
            {counts[muscle] ?? 0} {t.bodyMap.drills}
          </span>
        </>
      ) : (
        <p className="text-ink-faint truncate">
          {interactive ? t.bodyMap.promptInteractive : t.bodyMap.promptInspect}
        </p>
      )}
    </div>
  );
};
