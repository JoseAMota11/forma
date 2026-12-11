import React from 'react';

export function cx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(' ');
}

type ButtonVariant = 'primary' | 'ink' | 'outline' | 'text' | 'icon';

const BUTTON_BASE =
  'inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 text-xs font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed';

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-accent-ink px-4 min-h-[40px] rounded-xs hover:bg-ink hover:text-paper',
  ink: 'bg-ink text-paper px-4 min-h-[40px] rounded-xs hover:bg-accent hover:text-accent-ink',
  outline: 'border border-rule-strong text-ink px-3.5 min-h-[40px] rounded-xs hover:bg-ink hover:text-paper',
  text: 'text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent',
  icon: 'h-10 w-10 rounded-full text-ink-faint hover:text-ink hover:bg-ink/[0.07]',
};

export function buttonClass(variant: ButtonVariant = 'primary', extra?: string) {
  return cx(BUTTON_BASE, BUTTON_VARIANTS[variant], extra);
}

/** Inputs are written on a line, like filling in a printed form. */
export const fieldClass =
  'w-full bg-transparent border-0 border-b border-rule-strong rounded-none px-1 min-h-[40px] text-sm text-ink placeholder:text-ink-faint/80 outline-none focus:border-accent focus:shadow-[0_1px_0_var(--accent)] [&>option]:bg-sheet [&>option]:text-ink';

interface SegmentedProps<T extends string> {
  value: T;
  options: { value: T; label: React.ReactNode }[];
  onChange: (value: T) => void;
  label?: string;
  className?: string;
}

/** A row of choices where the active one is inked in. */
export function Segmented<T extends string>({ value, options, onChange, label, className }: SegmentedProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cx('inline-flex items-stretch border border-rule-strong rounded-xs divide-x divide-rule', className)}
    >
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          aria-pressed={value === opt.value}
          onClick={() => onChange(opt.value)}
          className={cx(
            'flex-1 px-2.5 min-h-[32px] text-xs font-medium whitespace-nowrap transition-colors',
            value === opt.value ? 'bg-ink text-paper' : 'text-ink-soft hover:bg-ink/[0.07]'
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

interface PlateHeaderProps {
  numeral: string;
  plateLabel: string;
  title: string;
  subtitle?: string;
  aside?: React.ReactNode;
}

/** The heading that opens every section, as in a numbered atlas plate. */
export const PlateHeader: React.FC<PlateHeaderProps> = ({ numeral, plateLabel, title, subtitle, aside }) => (
  <header>
    <div className="plate-rule" aria-hidden="true" />
    <div className="grid lg:grid-cols-12 lg:items-end gap-x-10 gap-y-3 pt-3 pb-4 border-b border-rule">
      <div className="lg:col-span-7">
        <p className="label-caps">
          {plateLabel} {numeral}
        </p>
        <h1 className="mt-1.5 font-display text-[1.75rem] sm:text-4xl leading-[1.08] font-medium tracking-tight text-balance">
          {title}
        </h1>
      </div>
      <div className="lg:col-span-5 space-y-3">
        {subtitle && <p className="text-sm text-ink-soft leading-relaxed">{subtitle}</p>}
        {aside}
      </div>
    </div>
  </header>
);
