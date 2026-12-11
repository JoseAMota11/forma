import React from 'react';

interface FormaMarkProps {
  className?: string;
}

/** An "F" built like a skeleton: ink limbs, vermilion joints, inside a specimen circle. */
export const FormaMark: React.FC<FormaMarkProps> = ({ className = 'h-9 w-9' }) => {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
      <circle cx="32" cy="32" r="29" stroke="var(--ink)" strokeWidth="2" />
      <path d="M32 0v7M32 57v7M0 32h7M57 32h7" stroke="var(--ink)" strokeWidth="1.5" />
      <path d="M24 48V17h20M24 31h13" stroke="var(--ink)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <g fill="var(--accent)">
        <circle cx="24" cy="17" r="4" />
        <circle cx="44" cy="17" r="4" />
        <circle cx="24" cy="31" r="4" />
        <circle cx="37" cy="31" r="4" />
        <circle cx="24" cy="48" r="4" />
      </g>
    </svg>
  );
};
