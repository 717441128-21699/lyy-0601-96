import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import { Heart, Zap, Brain, Users, AlertTriangle, UserCheck, ChevronRight, Target } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Card, { CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import StatCircle from '@/components/ui/StatCircle';
import Badge from '@/components/ui/Badge';
import ProgressBar from '@/components/ui/ProgressBar';
import { usePlayerStore } from '@/store/usePlayerStore';
import { useGameStore } from '@/store/useGameStore';
import { cn } from '@/lib/utils';
import type { TeammateStatus } from '@/types';

const roomNameMap: Record<string, string> = {
  classroom: '教室',
  hallway: '走廊',
  staircase: '楼梯间',
  playground: '操场',
  toilet: '卫生间',
  storage: '储藏室',
  office: '办公室',
  laboratory: '实验室',
  gymnasium: '体育馆',
  dormitory: '宿舍',
  canteen: '食堂',
  rooftop: '天台',
};

const statusColorMap: Record<TeammateStatus, { variant: 'success' | 'warning' | 'danger' | 'info'; label: string }> = {
  normal: { variant: 'success', label: '正常' },
  injured: { variant: 'warning', label: '受伤' },
  unconscious: { variant: 'danger', label: '昏迷' },
  rescued: { variant: 'success', label: '已救援' },
};

const AnimatedNumber = ({ value }: { value: number }) => {
  const [displayValue, setDisplayValue] = useState(value);
  const [isAnimating, setIsAnimating] = useState(false);
  const animationRef = useRef<number | null>(null);
  const lastValueRef = useRef(value);

  useEffect(() => {
    if (value !== lastValueRef.current) {
      setIsAnimating(true);
      const startValue = lastValueRef.current;
      const endValue = value;
      const duration = 500;
      const startTime = Date.now();

      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }

      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        const currentValue = Math.round(startValue + (endValue - startValue) * easeProgress);
        setDisplayValue(currentValue);

        if (progress < 1) {
          animationRef.current = requestAnimationFrame(animate);
        } else {
          setIsAnimating(false);
          lastValueRef.current = endValue;
          animationRef.current = null;
        }
      };

      animationRef.current = requestAnimationFrame(animate);
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [value]);

  return (
    <motion.span
      animate={isAnimating ? { scale: [1, 1.3, 1] } : {}}
      transition={{ duration: 0.3 }}
      className="tabular-nums"
    >
      {displayValue}
    </motion.span>
  );
};

export default function StatusPanel() {
  const navigate = useNavigate();
  const { health, stamina, morale, teammates, rescuedTeammateIds } = usePlayerStore();
  const { rescuedTeammateIds: gameRescuedIds, checkAndUnlockBadges } = useGameStore();

  const displayRescuedCount = gameRescuedIds.length > rescuedTeammateIds.length
    ? gameRescuedIds.length
    : rescuedTeammateIds.length;

  const rescueStats = {
    total: teammates.length,
    rescued: displayRescuedCount,
    needRescue: teammates.filter(t => t.status === 'injured' || t.status === 'unconscious').length,
    progress: teammates.length > 0 ? Math.round((displayRescuedCount / teammates.length) * 100) : 0,
  };

  useEffect(() => {
    checkAndUnlockBadges();
  }, [displayRescuedCount, checkAndUnlockBadges]);

  const statIcons = {
    health: <Heart className="w-5 h-5 text-danger-500" />,
    stamina: <Zap className="w-5 h-5 text-warning-500" />,
    morale: <Brain className="w-5 h-5 text-primary-500" />,
  };

  const statLabels = {
    health: '健康',
    stamina: '体力',
    morale: '精神',
  };

  const statValues = {
    health,
    stamina,
    morale,
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Heart className="w-5 h-5 text-danger-500" />
          角色状态
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex justify-around"
        >
          {(['health', 'stamina', 'morale'] as const).map((stat, index) => (
            <motion.div
              key={stat}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: index * 0.15, type: 'spring', stiffness: 200 }}
            >
              <StatCircle
                value={statValues[stat]}
                label={statLabels[stat]}
                icon={statIcons[stat]}
                size="md"
              />
            </motion.div>
          ))}
        </motion.div>

        <div className="border-t border-gray-100 dark:border-dark-700 pt-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-primary-500" />
              <h4 className="font-semibold text-gray-900 dark:text-white">队友状态</h4>
              <Badge variant="info" size="sm">{teammates.length}人</Badge>
            </div>
            <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
              <UserCheck className="w-3 h-3 text-green-500" />
              <span><AnimatedNumber value={rescueStats.rescued} />/{rescueStats.total} 已救援</span>
            </div>
          </div>

          {teammates.length > 0 && (
            <div className="mb-4">
              <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                <span className="flex items-center gap-1">
                  <Target className="w-3 h-3" />
                  救援进度
                </span>
                <span>{rescueStats.progress}%</span>
              </div>
              <ProgressBar
                value={rescueStats.rescued}
                max={rescueStats.total}
                color={rescueStats.progress === 100 ? 'success' : 'primary'}
                size="sm"
              />
              <div className="flex items-center justify-between text-xs mt-1 text-gray-400">
                <span className="text-yellow-500">待救援: {rescueStats.needRescue}</span>
                <span className="text-green-500">已救援: <AnimatedNumber value={rescueStats.rescued} /></span>
              </div>
            </div>
          )}

          <AnimatePresence>
            <div className="space-y-3">
              {teammates.map((teammate, index) => {
                const statusConfig = statusColorMap[teammate.status];
                const isRescued = rescuedTeammateIds.includes(teammate.id) || teammate.status === 'rescued';
                
                return (
                  <motion.div
                    key={teammate.id}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: 20, opacity: 0 }}
                    transition={{ delay: index * 0.1 }}
                    onClick={() => navigate(`/game/teammate/${teammate.id}`)}
                    className={cn(
                      "flex items-center gap-3 p-3 rounded-xl transition-all duration-200 cursor-pointer group",
                      isRescued
                        ? "bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800"
                        : "bg-gray-50 dark:bg-dark-700/50 hover:bg-gray-100 dark:hover:bg-dark-700 border border-transparent hover:border-primary-200 dark:hover:border-primary-800"
                    )}
                  >
                    <motion.div
                      whileHover={{ scale: 1.1 }}
                      className={cn("text-3xl relative", isRescued && "grayscale opacity-70")}
                    >
                      {teammate.avatar}
                      {isRescued && (
                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                          <UserCheck className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </motion.div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-gray-900 dark:text-white truncate">
                          {teammate.name}
                        </span>
                        <Badge
                          variant={statusConfig.variant}
                          size="sm"
                          animation={teammate.status === 'unconscious' ? 'pulse' : 'none'}
                          dot={teammate.status === 'injured' || teammate.status === 'unconscious'}
                        >
                          {statusConfig.label}
                        </Badge>
                      </div>

                      <div className="w-full bg-gray-200 dark:bg-dark-600 rounded-full h-2 mb-1">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${(teammate.health / teammate.maxHealth) * 100}%` }}
                          transition={{ duration: 0.8, delay: index * 0.1 + 0.3 }}
                          className={`h-full rounded-full ${
                            teammate.health >= 70
                              ? 'bg-success-500'
                              : teammate.health >= 40
                              ? 'bg-warning-500'
                              : 'bg-danger-500'
                          }`}
                        />
                      </div>

                      <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                        <span>{teammate.health}/{teammate.maxHealth}</span>
                        <span>·</span>
                        <span className="truncate">{roomNameMap[teammate.position] || teammate.position}</span>
                      </div>

                      {teammate.injury && !isRescued && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          transition={{ delay: 0.5 }}
                          className="flex items-start gap-1 mt-2 text-xs text-warning-600 dark:text-warning-400"
                        >
                          <AlertTriangle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                          <span>{teammate.injuryDescription || teammate.injury}</span>
                        </motion.div>
                      )}

                      {isRescued && (
                        <div className="flex items-center gap-1 mt-2 text-xs text-green-600 dark:text-green-400">
                          <UserCheck className="w-3 h-3" />
                          <span>已成功救援</span>
                          {teammate.rescueTime && (
                            <span className="text-gray-400 ml-1">
                              ({new Date(teammate.rescueTime).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })})
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-primary-500 transition-colors" />
                  </motion.div>
                );
              })}
            </div>
          </AnimatePresence>
        </div>
      </CardContent>
    </Card>
  );
}
