// Forma's own icon set: 24px grid, ink strokes, filled "joint" dots.
// Utility glyphs (close, search, trash, play) still come from lucide-react.
import React from 'react';
import type { EquipmentType } from '../data/exercises';
import type { AppTab } from '../store/useTrainingStore';

export type IconProps = { className?: string };

const Svg: React.FC<IconProps & { children: React.ReactNode; fill?: string }> = ({
  className,
  children,
  fill = 'none',
}) => (
  <svg
    viewBox="0 0 24 24"
    fill={fill}
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
  >
    {children}
  </svg>
);

const Dot: React.FC<{ cx: number; cy: number; r?: number }> = ({ cx, cy, r = 1.5 }) => (
  <circle cx={cx} cy={cy} r={r} fill="currentColor" stroke="none" />
);

/* ---------- Sections ---------- */

/** A standing figure with a leader line, as on an anatomy plate. */
export const AtlasIcon: React.FC<IconProps> = ({ className }) => (
  <Svg className={className}>
    <circle cx="9" cy="4.5" r="2.2" />
    <path d="M4 10.5c1.5-1.4 3.2-2 5-2s3.500.6 5 2M9 8.500v7M9 15.500 6.500 22M9 15.500 11.500 22" />
    <path d="M11 11.500l4.500 3H21" />
    <Dot cx={11} cy={11.5} />
  </Svg>
);

/** Joints climbing a ladder. */
export const ProgressionsIcon: React.FC<IconProps> = ({ className }) => (
  <Svg className={className}>
    <path d="M3 21h5v-5h5v-5h5V6h3" />
    <Dot cx={5.5} cy={17.5} />
    <Dot cx={10.5} cy={12.5} />
    <Dot cx={15.5} cy={7.5} />
    <circle cx="20" cy="2.8" r="1.8" />
  </Svg>
);

/** A ruled training card. */
export const RoutinesIcon: React.FC<IconProps> = ({ className }) => (
  <Svg className={className}>
    <path d="M5 3h14v18H5zM9 3v18" />
    <path d="M12 8h4M12 12h4M12 16h4" />
    <Dot cx={7} cy={8} r={0.9} />
    <Dot cx={7} cy={12} r={0.9} />
    <Dot cx={7} cy={16} r={0.9} />
  </Svg>
);

/** An open logbook. */
export const LogIcon: React.FC<IconProps> = ({ className }) => (
  <Svg className={className}>
    <path d="M12 6.500C10 4.800 6.800 4.500 3 5v14c3.800-.5 7 0 9 1.500 2-1.500 5.200-2 9-1.500V5c-3.800-.5-7-.2-9 1.500zM12 6.500v14" />
    <path d="M5.500 14l2-3 1.500 2 1-1.500M14.500 10h4M14.500 13.500h4" />
  </Svg>
);

export const SECTION_ICONS: Record<AppTab, React.FC<IconProps>> = {
  atlas: AtlasIcon,
  progressions: ProgressionsIcon,
  routines: RoutinesIcon,
  log: LogIcon,
};

/* ---------- Equipment ---------- */

const Barbell: React.FC<IconProps> = ({ className }) => (
  <Svg className={className}>
    <path d="M1.500 12h21M6 5.500v13M9 8v8M18 5.500v13M15 8v8" />
  </Svg>
);

const Dumbbell: React.FC<IconProps> = ({ className }) => (
  <Svg className={className}>
    <path d="M8.500 12h7M4 8h4.500v8H4zM15.500 8H20v8h-4.500zM2 10.500v3M22 10.500v3" />
  </Svg>
);

const Cable: React.FC<IconProps> = ({ className }) => (
  <Svg className={className}>
    <path d="M4 22V2h10" />
    <circle cx="14" cy="5.5" r="3" />
    <path d="M17 5.500V15M13.500 18.500 17 15l3.500 3.500z" />
    <Dot cx={14} cy={5.5} r={1} />
  </Svg>
);

const Bodyweight: React.FC<IconProps> = ({ className }) => (
  <Svg className={className}>
    <circle cx="12" cy="4.5" r="2.2" />
    <path d="M4 6.500l4 4h8l4-4M12 10.500v5M12 15.500 8 22M12 15.500l4 6.500" />
  </Svg>
);

const Machine: React.FC<IconProps> = ({ className }) => (
  <Svg className={className}>
    <path d="M3 22V3h18v19M3 7h18M12 7v5M8 12h8v8H8zM8 14.700h8M8 17.300h8" />
  </Svg>
);

const Kettlebell: React.FC<IconProps> = ({ className }) => (
  <Svg className={className}>
    <path d="M8.500 10.500 7.500 6.500C7.500 4 9.500 3 12 3s4.500 1 4.500 3.500l-1 4" />
    <path d="M8.500 10.500C6.500 11.800 5.500 13.700 5.500 16c0 2 .8 3.800 2 5h9c1.200-1.200 2-3 2-5 0-2.3-1-4.2-3-5.500-2-1-5-1-7 0z" />
  </Svg>
);

const EQUIPMENT_ICONS: Record<EquipmentType, React.FC<IconProps>> = {
  Barbell,
  Dumbbell,
  Cable,
  Bodyweight,
  Machine,
  Kettlebell,
};

export const EquipmentIcon: React.FC<IconProps & { type: EquipmentType }> = ({ type, className }) => {
  const Icon = EQUIPMENT_ICONS[type];
  return <Icon className={className} />;
};

export const AllEquipmentIcon: React.FC<IconProps> = ({ className }) => (
  <Svg className={className}>
    <path d="M4 4h6.500v6.500H4zM13.500 4H20v6.500h-6.500zM4 13.500h6.500V20H4zM13.500 13.500H20V20h-6.500z" />
  </Svg>
);

/* ---------- Actions ---------- */

/** A ribbon bookmark. */
export const RibbonIcon: React.FC<IconProps & { filled?: boolean }> = ({ className, filled }) => (
  <Svg className={className} fill={filled ? 'currentColor' : 'none'}>
    <path d="M6.500 2.500h11V21L12 16.500 6.500 21z" />
  </Svg>
);

export const AddToCardIcon: React.FC<IconProps> = ({ className }) => (
  <Svg className={className}>
    <path d="M13 21H5V3h14v9M8.500 8h7M8.500 12h4M18 15v7M14.500 18.500h7" />
  </Svg>
);

export const InCardIcon: React.FC<IconProps> = ({ className }) => (
  <Svg className={className}>
    <path d="M13 21H5V3h14v9M8.500 8h7M8.500 12h4M14.500 18.500l2.500 2.500 5-5.500" />
  </Svg>
);
