import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Button from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { ReactNode } from 'react';

interface GamePageLayoutProps {
  children: ReactNode;
  title: string;
  showBackButton?: boolean;
  className?: string;
}

export default function GamePageLayout({
  children,
  title,
  showBackButton = true,
  className,
}: GamePageLayoutProps) {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate('/game');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-950">
      <div className="sticky top-0 z-30 bg-white/90 dark:bg-dark-900/90 backdrop-blur-lg border-b border-gray-200 dark:border-dark-700">
        <div className="max-w-6xl mx-auto px-4 py-3">
          <div className="flex items-center gap-4">
            {showBackButton && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleBack}
                leftIcon={<ArrowLeft className="w-5 h-5" />}
              >
                返回
              </Button>
            )}
            <motion.h1
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-xl font-bold text-gray-900 dark:text-white"
            >
              {title}
            </motion.h1>
          </div>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-4 py-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          className={cn(className)}
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
