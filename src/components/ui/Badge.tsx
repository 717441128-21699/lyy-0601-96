import { type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

type BadgeVariant = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info';
type BadgeSize = 'sm' | 'md' | 'lg';
type BadgeAnimation = 'none' | 'pulse' | 'bounce' | 'glow';

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  animation?: BadgeAnimation;
  dot?: boolean;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  primary: 'bg-primary-100 text-primary-700 dark:bg-primary-900/50 dark:text-primary-300',
  secondary: 'bg-gray-100 text-gray-700 dark:bg-dark-700 dark:text-gray-300',
  success: 'bg-success-100 text-success-700 dark:bg-success-900/50 dark:text-success-300',
  warning: 'bg-warning-100 text-warning-700 dark:bg-warning-900/50 dark:text-warning-300',
  danger: 'bg-danger-100 text-danger-700 dark:bg-danger-900/50 dark:text-danger-300',
  info: 'bg-sky-100 text-sky-700 dark:bg-sky-900/50 dark:text-sky-300',
};

const sizeStyles: Record<BadgeSize, string> = {
  sm: 'px-2 py-0.5 text-xs gap-1',
  md: 'px-2.5 py-1 text-sm gap-1.5',
  lg: 'px-3 py-1.5 text-base gap-2',
};

const animationStyles: Record<BadgeAnimation, string> = {
  none: '',
  pulse: 'animate-pulse-slow',
  bounce: 'animate-bounce',
  glow: 'animate-glow',
};

const dotColors: Record<BadgeVariant, string> = {
  primary: 'bg-primary-500',
  secondary: 'bg-gray-500',
  success: 'bg-success-500',
  warning: 'bg-warning-500',
  danger: 'bg-danger-500',
  info: 'bg-sky-500',
};

export default function Badge({
  children,
  variant = 'primary',
  size = 'md',
  animation = 'none',
  dot = false,
  className,
}: BadgeProps) {
  const MotionTag = animation !== 'none' ? motion.span : 'span';

  return (
    <MotionTag
      initial={animation !== 'none' ? { scale: 0 } : undefined}
      animate={animation !== 'none' ? { scale: 1 } : undefined}
      transition={animation !== 'none' ? { type: 'spring', stiffness: 500, damping: 20 } : undefined}
      className={cn(
        'inline-flex items-center font-medium rounded-full',
        variantStyles[variant],
        sizeStyles[size],
        animationStyles[animation],
        className
      )}
    >
      {dot && (
        <span
          className={cn(
            'w-2 h-2 rounded-full',
            animation === 'pulse' && 'animate-ping',
            dotColors[variant]
          )}
        />
      )}
      {children}
    </MotionTag>
  );
}
