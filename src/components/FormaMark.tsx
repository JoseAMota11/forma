import React from 'react';

interface FormaMarkProps {
  className?: string;
}

export const FormaMark: React.FC<FormaMarkProps> = ({ className = 'h-7 w-7' }) => {
  return (
    <svg
      viewBox="0 0 512 512"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="512" height="512" rx="112" fill="#090B0E" />
      <rect
        x="18"
        y="18"
        width="476"
        height="476"
        rx="96"
        stroke="#FFFFFF"
        strokeOpacity="0.12"
        strokeWidth="12"
      />
      <path d="M144 112H368L334 174H210V368L144 400V112Z" fill="#F95738" />
      <path d="M228 224H334L302 282H228V224Z" fill="#F2F4F7" />
    </svg>
  );
};
