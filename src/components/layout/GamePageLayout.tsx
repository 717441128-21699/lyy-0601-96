import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Home } from 'lucide-react';
import GameNavigation from './GameNavigation';
import Button from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { useGameStore } from '@/store/useGameStore';
import { useDataStore } from '@/store/useDataStore';
import { useState, useEffect } from 'react';

interface GamePageLayoutProps {
  children: React.ReactNode;
  title?: string;
  showBackButton?: boolean;
  showHomeButton?: boolean;
  className?: string;
}

export default function GamePageLayout({
  children,
  title,
  showBackButton = true,
  showHomeButton = false,
  className,
}: GamePageLayoutProps) {
  const navigate = useNavigate();
  const { scenario } = useGameStore();
  const { scenarios } = useDataStore();
  const [scenarioIcon, setScenarioIcon] = useState('🏫');
  const [scenarioName, setScenarioName] = useState('校园防灾演练');

  useEffect(() => {
    if (scenario) {
      const currentScenario = scenarios.find((s) => s.type === scenario);
      if (currentScenario) {
        setScenarioIcon(currentScenario.icon);
        setScenarioName(currentScenario.name);
      }
    }
  }, [scenario, scenarios]);

  const handleBack = () => {
    navigate(-1);
  };

  const handleHome = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-950 pb-28">
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 100, damping: 20 }}
        className="sticky top-0 z-40 bg-white/90 dark:bg-dark-900/90 backdrop-blur-lg border-b border-gray-200 dark:border-dark-700 shadow-sm"
      >
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {showBackButton && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleBack}
                  leftIcon={<ArrowLeft className="w-5 h-5" />}
                  className="p-2"
                />
              )}
              <div className="flex items-center gap-2">
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                  className="text-2xl"
                >
                  {scenarioIcon}
                </motion.div>
                <div>
                  <h1 className="text-lg font-bold text-gray-900 dark:text-white">
                    {title || scenarioName}
                  </h1>
                </div>
              </div>
            </div>
            {showHomeButton && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleHome}
                leftIcon={<Home className="w-5 h-5" />}
                className="p-2"
              />
            )}
          </div>
        </div>
      </motion.header>

      <main className="max-w-4xl mx-auto px-4 py-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20, delay: 0.1 }}
          className={cn('space-y-6', className)}
        >
          {children}
        </motion.div>
      </main>

      <GameNavigation />
    </div>
  );
}
