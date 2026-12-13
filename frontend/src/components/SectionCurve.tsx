import React from 'react';

interface SectionCurveProps {
  fillClassName?: string;
  className?: string;
}

export function SectionCurve({
  fillClassName = 'fill-white dark:fill-slate-900',
  className = '',
}: SectionCurveProps) {
  return (
    <div className={`w-full overflow-hidden leading-none pointer-events-none select-none ${className}`}>
      <svg
        viewBox="0 0 1440 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        className="w-full h-10 sm:h-14 md:h-16 block"
      >
        <path
          d="M0,24 C380,88 1060,88 1440,16 L1440,96 L0,96 Z"
          className={fillClassName}
        />
      </svg>
    </div>
  );
}

