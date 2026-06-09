import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Zap, Brain, Users, AlertTriangle } from 'lucide-react';
import Card, { CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import StatCircle from '@/components/ui/StatCircle';
import Badge from '@/components/ui/Badge';
import { usePlayerStore } from '@/store/usePlayerStore';
import type { Teammate, TeammateStatus } from '@/types';

const mockTeammates: Teammate[] = [
  {
    id: 't1',
    name: '李明',
    avatar: '👨‍🎓',
    health: 85,
    maxHealth: 100,
    status: 'normal',
    position: '教室前门',
  },
  {
    id: 't2',
    name: '王芳',
    avatar: '👩‍🎓',
    health: 60,
    maxHealth: 100,
    status: 'injured',
    injury: '腿部擦伤',
    injuryDescription: '在疏散时被掉落的物体划伤',
    position: '走廊拐角',
  },
  {
    id: 't3',
    name: '张伟',
    avatar: '👨‍🏫',
    health: 30,
    maxHealth: 100,
    status: 'unconscious',
    injury: '头部受伤',
    injuryDescription: '被坠落的广告牌击中，已失去意识',
    position: '操场边缘',
  },
];

const statusColorMap: Record<TeammateStatus, { variant: 'success' | 'warning' | 'danger' | 'info'; label: string }> = {
  normal: { variant: 'success', label: '正常' },
  injured: { variant: 'warning', label: '受伤' },
  unconscious: { variant: 'danger', label: '昏迷' },
  rescued: { variant: 'info', label: '已救援' },
};

export default function StatusPanel() {
  const { health, stamina, morale, teammates } = usePlayerStore();

  const displayTeammates = teammates.length > 0 ? teammates : mockTeammates;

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
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-primary-500" />
            <h4 className="font-semibold text-gray-900 dark:text-white">队友状态</h4>
            <Badge variant="info" size="sm">{displayTeammates.length}人</Badge>
          </div>

          <AnimatePresence>
            <div className="space-y-3">
              {displayTeammates.map((teammate, index) => {
                const statusConfig = statusColorMap[teammate.status];
                return (
                  <motion.div
                    key={teammate.id}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: 20, opacity: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-dark-700/50 hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors"
                  >
                    <motion.div
                      whileHover={{ scale: 1.1 }}
                      className="text-3xl"
                    >
                      {teammate.avatar}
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
                        <span className="truncate">{teammate.position}</span>
                      </div>

                      {teammate.injury && (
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
                    </div>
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
