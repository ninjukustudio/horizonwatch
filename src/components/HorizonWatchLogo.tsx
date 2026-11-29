import React from 'react';

interface HorizonWatchLogoProps {
  className?: string;
  tight?: boolean;
  title?: string;
}

export const HorizonWatchLogo: React.FC<HorizonWatchLogoProps> = ({
  className = 'w-6 h-6',
  tight = true,
  title = 'Horizon Watch Logo',
}) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={tight ? '91 151 330 210' : '0 0 512 512'}
      className={className}
      role="img"
      aria-label={title}
    >
      <g fill="#00C8FF">
        <polygon points="99,159 151,159 166,212 180,189 231,189 276,353 229,353 196,245 182,271 196,323 148,323" />
        <polygon points="280,189 333,189 314,245 326,269 361,159 413,159 356,323 308,323 295,297 282,336 260,253" />
      </g>
    </svg>
  );
};
