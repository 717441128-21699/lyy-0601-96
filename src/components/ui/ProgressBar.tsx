import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface ProgressBarProps {
  value: number;
  max?: number;
  showLabel?: boolean;
  gradient?: string;
  size?: 'sm' | 'md' | 'lg';
  color?: 'primary' | 'success' | 'warning' | 'danger';
  className?: string;
}

const sizeStyles = {
  sm: 'h-2',
  md: 'h-3',
  lg: 'h-4',
};

const colorGradients: Record<string, string> = {
  primary: 'from-primary-500 to-primary-600',
  success: 'from-success-500 to-success-600',
  warning: 'from-warning-500 to-warning-600',
  danger: 'from-danger-500 to-danger-600',
};

export default function ProgressBar({
  value,
  max = 100,
  showLabel = false,
  gradient,
  size = 'md',
  color = 'primary',
  className,
}: ProgressBarProps) {
  const [displayValue, setDisplayValue] = useState(0);
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  useEffect(() => {
    const timer = setTimeout(() => setDisplayValue(percentage), 50);
    return () => clearTimeout(timer);
  }, [percentage]);

  return (
    <div className={cn('w-full', className)}>
      {showLabel && (
        <div className="flex justify-between mb-1.5 text-sm">
          <span className="font-medium text-gray-700 dark:text-gray-300">{value} / {max}</span>
          <span className="font-bold text-gray-900 dark:text-white">{Math.round(percentage)}%</span>
        </div>
      )}
      <div className={cn('w-full bg-gray-200 dark:bg-dark-700 rounded-full overflow-hidden', sizeStyles[size])}>
        <motion.div
          initial={{ width: '0%' }}
          animate={{ width: `${displayValue}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className={cn(
            'h-full rounded-full bg-gradient-to-r',
            gradient || colorGradients[color]
          )}
          style={{
            boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.3)',
          }}
        />
      </div>
    </div>
  );
}
