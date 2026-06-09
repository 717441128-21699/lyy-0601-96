import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

type ButtonVariant = 'primary' | 'danger' | 'success' | 'warning' | 'ghost' | 'outline';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-primary-600 text-white hover:bg-primary-700 active:bg-primary-800 shadow-lg shadow-primary-600/25',
  danger: 'bg-danger-600 text-white hover:bg-danger-700 active:bg-danger-800 shadow-lg shadow-danger-600/25',
  success: 'bg-success-600 text-white hover:bg-success-700 active:bg-success-800 shadow-lg shadow-success-600/25',
  warning: 'bg-warning-500 text-white hover:bg-warning-600 active:bg-warning-700 shadow-lg shadow-warning-500/25',
  ghost: 'bg-transparent text-primary-600 hover:bg-primary-50 active:bg-primary-100',
  outline: 'bg-transparent border-2 border-primary-600 text-primary-600 hover:bg-primary-50 active:bg-primary-100',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-sm gap-1.5',
  md: 'px-5 py-2.5 text-base gap-2',
  lg: 'px-7 py-3.5 text-lg gap-2.5',
};

const MotionButton = motion.button as unknown as React.ForwardRefExoticComponent<
  ButtonHTMLAttributes<HTMLButtonElement> & {
    whileHover?: object;
    whileTap?: object;
    transition?: object;
    ref?: React.Ref<HTMLButtonElement>;
  }
>;

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading = false, disabled = false, leftIcon, rightIcon, children, ...props }, ref) => {
    const isDisabled = disabled || loading;

    return (
      <MotionButton
        ref={ref}
        whileHover={!isDisabled ? { scale: 1.02, y: -1 } : undefined}
        whileTap={!isDisabled ? { scale: 0.98 } : undefined}
        transition={{ type: 'spring', stiffness: 400, damping: 15 }}
        className={cn(
          'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200',
          'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500',
          variantStyles[variant],
          sizeStyles[size],
          isDisabled && 'opacity-50 cursor-not-allowed',
          className
        )}
        disabled={isDisabled}
        {...props}
      >
        {loading && <Loader2 className="w-5 h-5 animate-spin" />}
        {!loading && leftIcon}
        {children}
        {rightIcon}
      </MotionButton>
    );
  }
);

Button.displayName = 'Button';

export default Button;
