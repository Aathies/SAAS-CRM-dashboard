import React from 'react';
import { cn } from '../../lib/utils';

interface SparklineProps {
  data: number[];
  isPositive: boolean;
  className?: string;
  width?: number;
  height?: number;
}

export const Sparkline: React.FC<SparklineProps> = ({
  data,
  isPositive,
  className,
  width = 90,
  height = 36
}) => {
  if (!data || data.length === 0) return null;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min === 0 ? 1 : max - min;

  // Map values to coordinates
  const points = data.map((val, index) => {
    const x = (index / (data.length - 1)) * width;
    // Invert Y coordinate so higher values are higher visually
    const y = height - ((val - min) / range) * (height - 6) - 3;
    return { x, y };
  });

  const pathD = `M ${points.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L ')}`;

  const strokeColor = isPositive
    ? 'stroke-emerald-500 dark:stroke-emerald-400'
    : 'stroke-rose-500 dark:stroke-rose-400';

  return (
    <div className={cn('flex items-center justify-center shrink-0', className)}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {/* Sparkline Path */}
        <path
          d={pathD}
          fill="none"
          className={strokeColor}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Glow effect */}
        <path
          d={pathD}
          fill="none"
          className={cn(strokeColor, 'opacity-15 blur-[1px]')}
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
