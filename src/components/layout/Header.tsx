import { motion } from 'framer-motion';
import { Clock, Trophy, Shield, Heart, Zap, Home, Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { usePlayerStore } from '@/store/usePlayerStore';
import { useDataStore } from '@/store/useDataStore';
import Button from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';

interface HeaderProps {
  onToggleSidebar?: () => void;
  sidebarOpen?: boolean;
}

export default function Header({ onToggleSidebar, sidebarOpen }: HeaderProps) {
  const navigate = useNavigate();
  const [timeDisplay, setTimeDisplay] = useState('');
  const { score, timeRemaining, scenario, difficulty, className } = useGameStore();
  const { health, stamina, morale } = usePlayerStore();
  const { scenarios } = useDataStore();

  const currentScenario = scenarios.find(s => s.type === scenario);

  useEffect(() => {
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    setTimeDisplay(`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
  }, [timeRemaining]);

  const isLowValue = (value: number) => value < 30;

  const handleBackToLobby = () => {
    navigate('/');
  };

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 100, damping: 20 }}
      className="fixed top-0 left-0 right-0 z-40 bg-white/90 dark:bg-dark-900/90 backdrop-blur-lg border-b border-gray-200 dark:border-dark-700 shadow-lg"
    >
      <div className="px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {onToggleSidebar && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onToggleSidebar}
                className="lg:hidden"
                leftIcon={sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              />
            )}
            <div className="flex items-center gap-3">
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                className="text-3xl"
              >
                {currentScenario?.icon || '🏫'}
              </motion.div>
              <div>
                <h1 className="text-lg font-bold text-gray-900 dark:text-white">
                  {currentScenario?.name || '校园防灾演练'}
                </h1>
                <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                  {className && <span className="px-2 py-0.5 bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 rounded-full">{className}</span>}
                  {difficulty && (
                    <span className={cn(
                      'px-2 py-0.5 rounded-full capitalize',
                      difficulty === 'easy' && 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
                      difficulty === 'normal' && 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400',
                      difficulty === 'hard' && 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
                    )}>
                      {difficulty === 'easy' ? '简单' : difficulty === 'normal' ? '普通' : '困难'}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-500" />
              <div className="text-right">
                <p className="text-xs text-gray-500 dark:text-gray-400">得分</p>
                <motion.p
                  key={score}
                  initial={{ scale: 1.2 }}
                  animate={{ scale: 1 }}
                  className="text-lg font-bold text-gray-900 dark:text-white tabular-nums"
                >
                  {score}
                </motion.p>
              </div>
            </div>

            <div className="h-8 w-px bg-gray-200 dark:bg-dark-700" />

            <div className="flex items-center gap-2">
              <Clock className={cn('w-5 h-5', isLowValue(timeRemaining / 30) ? 'text-red-500 animate-pulse' : 'text-blue-500')} />
              <div className="text-right">
                <p className="text-xs text-gray-500 dark:text-gray-400">剩余时间</p>
                <motion.p
                  key={timeDisplay}
                  initial={{ opacity: 0.5 }}
                  animate={{ opacity: 1 }}
                  className={cn('text-lg font-bold tabular-nums', isLowValue(timeRemaining / 30) ? 'text-red-500' : 'text-gray-900 dark:text-white')}
                >
                  {timeDisplay}
                </motion.p>
              </div>
            </div>

            <div className="h-8 w-px bg-gray-200 dark:bg-dark-700" />

            <div className="flex items-center gap-4">
              <div className="flex flex-col items-center">
                <Heart className={cn('w-4 h-4', isLowValue(health) ? 'text-red-500 animate-pulse' : 'text-red-500')} />
                <span className={cn('text-xs font-semibold tabular-nums', isLowValue(health) && 'text-red-500')}>{health}</span>
              </div>
              <div className="flex flex-col items-center">
                <Zap className={cn('w-4 h-4', isLowValue(stamina) ? 'text-yellow-500 animate-pulse' : 'text-yellow-500')} />
                <span className={cn('text-xs font-semibold tabular-nums', isLowValue(stamina) && 'text-yellow-500')}>{stamina}</span>
              </div>
              <div className="flex flex-col items-center">
                <Shield className={cn('w-4 h-4', isLowValue(morale) ? 'text-blue-500 animate-pulse' : 'text-blue-500')} />
                <span className={cn('text-xs font-semibold tabular-nums', isLowValue(morale) && 'text-blue-500')}>{morale}</span>
              </div>
            </div>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleBackToLobby}
            leftIcon={<Home className="w-4 h-4" />}
            className="hidden sm:inline-flex"
          >
            返回大厅
          </Button>
        </div>

        <div className="md:hidden flex items-center justify-between mt-3 pt-3 border-t border-gray-100 dark:border-dark-700">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <Trophy className="w-4 h-4 text-yellow-500" />
              <span className="text-sm font-bold text-gray-900 dark:text-white">{score}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className={cn('w-4 h-4', isLowValue(timeRemaining / 30) ? 'text-red-500 animate-pulse' : 'text-blue-500')} />
              <span className={cn('text-sm font-bold tabular-nums', isLowValue(timeRemaining / 30) && 'text-red-500')}>{timeDisplay}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-center">
              <Heart className={cn('w-3 h-3', isLowValue(health) ? 'text-red-500 animate-pulse' : 'text-red-500')} />
              <span className={cn('text-xs font-semibold', isLowValue(health) && 'text-red-500')}>{health}</span>
            </div>
            <div className="flex flex-col items-center">
              <Zap className={cn('w-3 h-3', isLowValue(stamina) ? 'text-yellow-500 animate-pulse' : 'text-yellow-500')} />
              <span className={cn('text-xs font-semibold', isLowValue(stamina) && 'text-yellow-500')}>{stamina}</span>
            </div>
            <div className="flex flex-col items-center">
              <Shield className={cn('w-3 h-3', isLowValue(morale) ? 'text-blue-500 animate-pulse' : 'text-blue-500')} />
              <span className={cn('text-xs font-semibold', isLowValue(morale) && 'text-blue-500')}>{morale}</span>
            </div>
          </div>
        </div>
      </div>
    </motion.header>
  );
}
