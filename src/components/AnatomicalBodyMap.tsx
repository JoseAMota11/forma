import React, { useMemo, useState } from 'react';
import { EXERCISES, MUSCLE_METADATA, type MuscleId } from '../data/exercises';
import { UI_COPY } from '../i18n/translations';
import { useTrainingStore } from '../store/useTrainingStore';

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
}) => {
  const [hoveredMuscle, setHoveredMuscle] = useState<MuscleId | null>(null);
  const language = useTrainingStore((s) => s.language);
  const t = UI_COPY[language];

  const exerciseCountByMuscle = useMemo(() => {
    const counts: Partial<Record<MuscleId, number>> = {};
    for (const ex of EXERCISES) {
      const seen = new Set([...ex.primaryMuscles, ...ex.secondaryMuscles]);
      seen.forEach((m) => {
        counts[m] = (counts[m] ?? 0) + 1;
      });
    }
    return counts;
  }, []);

  const regions = side === 'front' ? FRONT_REGIONS : BACK_REGIONS;
  const interactive = Boolean(onToggleMuscle);

  const getRegionStyle = (id: MuscleId) => {
    const isSelected = selectedMuscles.includes(id);
    const isPrimary = primaryMuscles.includes(id);
    const isSecondary = secondaryMuscles.includes(id);
    const isHovered = hoveredMuscle === id;
    const heat = heatIntensity?.[id] ?? 0;

    if (isSelected || isPrimary) {
      return {
        fill: '#F95738',
        fillOpacity: isHovered ? 0.96 : 0.85,
        stroke: '#FF866B',
        strokeWidth: 1.4,
      };
    }

    if (isSecondary) {
      return {
        fill: '#EAB308',
        fillOpacity: isHovered ? 0.88 : 0.68,
        stroke: '#FDE047',
        strokeWidth: 1.2,
      };
    }

    if (heat > 0) {
      const clamped = Math.min(1, heat);
      return {
        fill: '#F95738',
        fillOpacity: 0.22 + clamped * 0.7,
        stroke: '#F95738',
        strokeWidth: 1.1,
      };
    }

    if (isHovered && interactive) {
      return {
        fill: '#F95738',
        fillOpacity: 0.36,
        stroke: '#F95738',
        strokeWidth: 1.3,
      };
    }

    return {
      fill: 'currentColor',
      fillOpacity: 0.14,
      stroke: 'currentColor',
      strokeWidth: 0.85,
    };
  };

  const activeHoverMeta = hoveredMuscle ? MUSCLE_METADATA[hoveredMuscle] : null;

  return (
    <div className="flex flex-col items-center w-full">
      {showSideToggle && onSideChange && (
        <div className="flex items-center gap-1 rounded-lg bg-black/[0.04] dark:bg-white/[0.04] p-1 border border-black/[0.06] dark:border-white/[0.07] mb-3">
          <button
            type="button"
            onClick={() => onSideChange('front')}
            className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
              side === 'front'
                ? 'bg-[#111419] text-white dark:bg-[#F2F4F7] dark:text-[#090B0E]'
                : 'text-slate-600 dark:text-slate-400 hover:text-[#111419] dark:hover:text-white'
            }`}
          >
            {t.bodyMap.anterior}
          </button>
          <button
            type="button"
            onClick={() => onSideChange('back')}
            className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[36px] ${
              side === 'back'
                ? 'bg-[#111419] text-white dark:bg-[#F2F4F7] dark:text-[#090B0E]'
                : 'text-slate-600 dark:text-slate-400 hover:text-[#111419] dark:hover:text-white'
            }`}
          >
            {t.bodyMap.posterior}
          </button>
        </div>
      )}

      <div
        className={`relative w-full flex items-center justify-center ${
          compact ? 'max-w-[180px]' : 'max-w-[265px]'
        }`}
      >
        <svg
          viewBox="0 0 280 550"
          className="w-full h-auto text-slate-600 dark:text-slate-400 select-none"
          role="img"
          aria-label={`Interactive ${side === 'front' ? 'anterior' : 'posterior'} anatomical muscle map`}
        >
          {/* Subtle architectural calibration grid */}
          <g className="stroke-black/[0.04] dark:stroke-white/[0.04]" strokeWidth="1">
            <line x1="140" y1="16" x2="140" y2="534" strokeDasharray="3 4" />
            <line x1="36" y1="128" x2="244" y2="128" strokeDasharray="2 5" />
            <line x1="48" y1="258" x2="232" y2="258" strokeDasharray="2 5" />
            <line x1="68" y1="398" x2="212" y2="398" strokeDasharray="2 5" />
          </g>

          {/* Base Anatomical Silhouette */}
          <g className="fill-slate-300/45 dark:fill-[#1B222C] stroke-slate-400/55 dark:stroke-white/15" strokeWidth="1.2">
            {/* Head & Neck */}
            <ellipse cx="140" cy="42" rx="20" ry="25" />
            <path d="M126 65 L123 84 L157 84 L154 65 Z" />
            {/* Torso & Pelvis */}
            <path d="M122 83 C102 90 80 98 70 112 C62 126 60 156 62 190 L52 248 L44 282 C42 292 48 298 54 294 L64 268 L78 206 L91 160 L98 242 C92 272 90 330 97 394 L95 436 L100 508 L88 524 C86 530 96 534 114 532 L120 510 L125 416 L133 372 L138 292 L142 292 L147 372 L155 416 L160 510 L166 532 C184 534 194 530 192 524 L180 508 L185 436 L183 394 C190 330 188 272 182 242 L189 160 L202 206 L216 268 L226 294 C232 298 238 292 236 282 L228 248 L218 190 C220 156 218 126 210 112 C200 98 178 90 158 83 Z" />
          </g>

          {/* Clickable Muscle Groups */}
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
                className={
                  interactive
                    ? 'cursor-pointer outline-none transition-opacity duration-150 focus-visible:opacity-100'
                    : 'transition-opacity duration-150'
                }
              >
                {region.paths.map((d, idx) => (
                  <path
                    key={idx}
                    d={d}
                    fill={style.fill}
                    fillOpacity={style.fillOpacity}
                    stroke={style.stroke}
                    strokeWidth={style.strokeWidth}
                    strokeLinejoin="round"
                  />
                ))}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Unboxed Clean Architectural Hover / Inspection Readout — Fixed Height */}
      {!compact && (
        <div className="mt-3 h-[52px] w-full border-t border-black/[0.06] dark:border-white/[0.07] pt-2.5 flex items-center justify-between gap-3 text-xs">
          {activeHoverMeta ? (
            <>
              <div className="min-w-0">
                <p className="font-medium text-[#111419] dark:text-[#F2F4F7] truncate leading-tight">
                  {t.muscles[activeHoverMeta.id]}
                </p>
                <p className="mt-0.5 text-slate-500 dark:text-slate-400 italic truncate leading-tight">
                  {activeHoverMeta.latinName}
                </p>
              </div>
              <span className="font-mono tabular-nums text-[#F95738] shrink-0">
                {exerciseCountByMuscle[activeHoverMeta.id] ?? 0} {t.bodyMap.drills}
              </span>
            </>
          ) : (
            <p className="text-slate-500 dark:text-slate-400 truncate">
              {interactive ? t.bodyMap.promptInteractive : t.bodyMap.promptInspect}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
