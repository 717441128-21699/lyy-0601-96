import { motion } from 'framer-motion';
import { NavLink, useNavigate } from 'react-router-dom';
import { Heart, Backpack, Map, Lightbulb, Brain, Clock, Trophy, Award } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { cn } from '@/lib/utils';

const navItems = [
  { to: '/game/status', label: '状态', icon: Heart },
  { to: '/game/inventory', label: '背包', icon: Backpack },
  { to: '/game/map', label: '地图', icon: Map },
  { to: '/game/event', label: '事件', icon: Lightbulb },
  { to: '/game/quiz', label: '问答', icon: Brain },
];

export default function GameNavigation() {
  const { score, timeRemaining, isCompleted } = useGameStore();
  const navigate = useNavigate();
  const [timeDisplay, setTimeDisplay] = useState('');

  useEffect(() => {
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    setTimeDisplay(`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
  }, [timeRemaining]);

  const isLowValue = (value: number) => value < 30;

  const handleResultClick = () => {
    if (isCompleted) {
      navigate('/result');
    } else {
      navigate('/result?preview=true');
    }
  };

  return (
    <motion.nav
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 100, damping: 20 }}
      className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-dark-900/95 backdrop-blur-lg border-t border-gray-200 dark:border-dark-700 shadow-2xl"
    >
      <div className="max-w-4xl mx-auto px-2">
        <div className="flex items-center justify-between py-2">
          <div className="flex items-center gap-1 md:gap-2 flex-1 justify-around">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'flex flex-col items-center gap-0.5 px-2 md:px-4 py-2 rounded-xl transition-all duration-200',
                      'hover:bg-gray-100 dark:hover:bg-dark-800',
                      isActive
                        ? 'text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20'
                        : 'text-gray-500 dark:text-gray-400'
                    )
                  }
                >
                  {({ isActive }) => (
                    <motion.div
                      initial={false}
                      animate={{
                        scale: isActive ? 1.1 : 1,
                        y: isActive ? -2 : 0,
                      }}
                      className="flex flex-col items-center gap-0.5"
                    >
                      <Icon className={cn('w-5 h-5 md:w-6 md:h-6', isActive && 'text-primary-500')} />
                      <span className="text-xs font-medium">{item.label}</span>
                      {isActive && (
                        <motion.div
                          layoutId="navIndicator"
                          className="w-1 h-1 rounded-full bg-primary-500"
                        />
                      )}
                    </motion.div>
                  )}
                </NavLink>
              );
            })}
            <button
              onClick={handleResultClick}
              className={cn(
                'flex flex-col items-center gap-0.5 px-2 md:px-4 py-2 rounded-xl transition-all duration-200',
                'hover:bg-gray-100 dark:hover:bg-dark-800',
                'text-gray-500 dark:text-gray-400'
              )}
            >
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex flex-col items-center gap-0.5"
              >
                <Award className="w-5 h-5 md:w-6 md:h-6" />
                <span className="text-xs font-medium">成绩</span>
              </motion.div>
            </button>
          </div>

          <div className="hidden md:flex items-center gap-4 pl-4 ml-4 border-l border-gray-200 dark:border-dark-700">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-yellow-500" />
              <motion.span
                key={score}
                initial={{ scale: 1.2 }}
                animate={{ scale: 1 }}
                className="text-sm font-bold text-gray-900 dark:text-white tabular-nums"
              >
                {score}
              </motion.span>
            </div>
            <div className="flex items-center gap-2">
              <Clock
                className={cn(
                  'w-4 h-4',
                  isLowValue(timeRemaining / 30) ? 'text-red-500 animate-pulse' : 'text-blue-500'
                )}
              />
              <motion.span
                key={timeDisplay}
                initial={{ opacity: 0.5 }}
                animate={{ opacity: 1 }}
                className={cn(
                  'text-sm font-bold tabular-nums',
                  isLowValue(timeRemaining / 30) ? 'text-red-500' : 'text-gray-900 dark:text-white'
                )}
              >
                {timeDisplay}
              </motion.span>
            </div>
          </div>
        </div>

        <div className="md:hidden flex items-center justify-around py-1 border-t border-gray-100 dark:border-dark-700">
          <div className="flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5 text-yellow-500" />
            <span className="text-xs font-bold text-gray-900 dark:text-white tabular-nums">{score}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock
              className={cn(
                'w-3.5 h-3.5',
                isLowValue(timeRemaining / 30) ? 'text-red-500 animate-pulse' : 'text-blue-500'
              )}
            />
            <span
              className={cn(
                'text-xs font-bold tabular-nums',
                isLowValue(timeRemaining / 30) ? 'text-red-500' : 'text-gray-900 dark:text-white'
              )}
            >
              {timeDisplay}
            </span>
          </div>
        </div>
      </div>
    </motion.nav>
  );
}
