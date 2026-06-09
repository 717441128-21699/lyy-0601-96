import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface StatCircleProps {
  value: number;
  max?: number;
  label?: string;
  icon?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
  animated?: boolean;
  className?: string;
}

const sizeConfig = {
  sm: { svgSize: 80, strokeWidth: 6, fontSize: 'text-lg', labelSize: 'text-xs' },
  md: { svgSize: 120, strokeWidth: 8, fontSize: 'text-2xl', labelSize: 'text-sm' },
  lg: { svgSize: 160, strokeWidth: 10, fontSize: 'text-3xl', labelSize: 'text-base' },
};

function getColor(percentage: number): string {
  if (percentage >= 70) return '#10b981';
  if (percentage >= 40) return '#f59e0b';
  return '#ef4444';
}

function getGlowColor(percentage: number): string {
  if (percentage >= 70) return 'rgba(16, 185, 129, 0.4)';
  if (percentage >= 40) return 'rgba(245, 158, 11, 0.4)';
  return 'rgba(239, 68, 68, 0.4)';
}

export default function StatCircle({
  value,
  max = 100,
  label,
  icon,
  size = 'md',
  showValue = true,
  animated = true,
  className,
}: StatCircleProps) {
  const [displayValue, setDisplayValue] = useState(0);
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
  const config = sizeConfig[size];
  const radius = (config.svgSize - config.strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (displayValue / 100) * circumference;
  const color = getColor(percentage);
  const glowColor = getGlowColor(percentage);

  useEffect(() => {
    if (animated) {
      const timer = setTimeout(() => setDisplayValue(percentage), 100);
      return () => clearTimeout(timer);
    } else {
      setDisplayValue(percentage);
    }
  }, [percentage, animated]);

  const lowValue = percentage < 30;

  return (
    <div className={cn('flex flex-col items-center', className)}>
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        className="relative"
        style={{ width: config.svgSize, height: config.svgSize }}
      >
        <svg
          width={config.svgSize}
          height={config.svgSize}
          className="-rotate-90"
        >
          <circle
            cx={config.svgSize / 2}
            cy={config.svgSize / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={config.strokeWidth}
            className="text-gray-200 dark:text-dark-700"
          />
          <motion.circle
            cx={config.svgSize / 2}
            cy={config.svgSize / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={config.strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className={cn(lowValue && 'animate-blink-danger')}
            style={{
              filter: `drop-shadow(0 0 8px ${glowColor})`,
            }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {icon && <span className="mb-1">{icon}</span>}
          {showValue && (
            <motion.span
              key={displayValue}
              initial={{ scale: 1.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={cn('font-bold', config.fontSize)}
              style={{ color }}
            >
              {Math.round(displayValue)}
            </motion.span>
          )}
        </div>
      </motion.div>
      {label && (
        <span className={cn('mt-2 font-medium text-gray-600 dark:text-gray-400', config.labelSize)}>
          {label}
        </span>
      )}
    </div>
  );
}
