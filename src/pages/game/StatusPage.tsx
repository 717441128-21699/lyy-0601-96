import { motion } from 'framer-motion';
import { Heart, Zap, Shield, Users, MapPin, Package, LifeBuoy } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import GamePageLayout from './GamePageLayout';
import Card, { CardHeader, CardContent, CardTitle } from '@/components/ui/Card';
import StatCircle from '@/components/ui/StatCircle';
import ProgressBar from '@/components/ui/ProgressBar';
import { usePlayerStore } from '@/store/usePlayerStore';
import { useGameStore } from '@/store/useGameStore';
import { cn } from '@/lib/utils';
import type { Teammate } from '@/types';

export default function StatusPage() {
  const navigate = useNavigate();
  const { health, stamina, morale, teammates } = usePlayerStore();
  const { exploredRooms, totalItemsCollected, rescuedTeammates } = useGameStore();

  const getStatusColor = (value: number) => {
    if (value >= 70) return 'success';
    if (value >= 40) return 'warning';
    return 'danger';
  };

  const handleTeammateClick = (teammate: Teammate) => {
    if (teammate.status !== 'normal' && teammate.status !== 'rescued') {
      navigate(`/game/teammate/${teammate.id}`);
    }
  };

  const stats = [
    { icon: <MapPin className="w-5 h-5" />, label: '已探索房间', value: exploredRooms.length, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    { icon: <Package className="w-5 h-5" />, label: '已收集物资', value: totalItemsCollected, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20' },
    { icon: <LifeBuoy className="w-5 h-5" />, label: '已救援队友', value: rescuedTeammates, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-900/20' },
  ];

  return (
    <GamePageLayout title="角色状态" className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-red-500" />
            角色属性
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-6 mb-6">
            <StatCircle
              value={health}
              label="健康"
              icon={<Heart className="w-5 h-5 text-red-500" />}
              size="lg"
            />
            <StatCircle
              value={stamina}
              label="体力"
              icon={<Zap className="w-5 h-5 text-yellow-500" />}
              size="lg"
            />
            <StatCircle
              value={morale}
              label="精神"
              icon={<Shield className="w-5 h-5 text-blue-500" />}
              size="lg"
            />
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600 dark:text-gray-400">健康值</span>
                <span className="font-semibold text-gray-900 dark:text-white">{health}/100</span>
              </div>
              <ProgressBar value={health} color={getStatusColor(health)} />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600 dark:text-gray-400">体力值</span>
                <span className="font-semibold text-gray-900 dark:text-white">{stamina}/100</span>
              </div>
              <ProgressBar value={stamina} color={getStatusColor(stamina)} />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600 dark:text-gray-400">精神值</span>
                <span className="font-semibold text-gray-900 dark:text-white">{morale}/100</span>
              </div>
              <ProgressBar value={morale} color={getStatusColor(morale)} />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5 text-primary-500" />
            队友列表
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {teammates.map((teammate, index) => (
              <motion.div
                key={teammate.id}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => handleTeammateClick(teammate)}
                className={cn(
                  'flex items-center gap-4 p-4 rounded-xl border transition-all',
                  'bg-gray-50 dark:bg-dark-800 border-gray-200 dark:border-dark-700',
                  teammate.status !== 'normal' && teammate.status !== 'rescued' && 'cursor-pointer hover:border-primary-400 dark:hover:border-primary-600 hover:shadow-md'
                )}
              >
                <div className="text-4xl">{teammate.avatar}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <p className="font-semibold text-gray-900 dark:text-white">{teammate.name}</p>
                    <span className={cn(
                      'px-2 py-0.5 text-xs rounded-full font-medium',
                      teammate.status === 'normal' && 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
                      teammate.status === 'injured' && 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400',
                      teammate.status === 'unconscious' && 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
                      teammate.status === 'rescued' && 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
                    )}>
                      {teammate.status === 'normal' ? '正常' : teammate.status === 'injured' ? '受伤' : teammate.status === 'unconscious' ? '昏迷' : '已获救'}
                    </span>
                  </div>
                  <ProgressBar
                    value={teammate.health}
                    max={teammate.maxHealth}
                    size="sm"
                    color={teammate.health < 30 ? 'danger' : 'success'}
                  />
                  {teammate.injury && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                      伤情：{teammate.injury}
                    </p>
                  )}
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                    位置：{teammate.position}
                  </p>
                </div>
                {teammate.status !== 'normal' && teammate.status !== 'rescued' && (
                  <div className="text-primary-500 text-sm font-medium">
                    点击救治 →
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>游戏统计</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: index * 0.1 }}
                className={cn('p-4 rounded-xl text-center', stat.bg)}
              >
                <div className={cn('inline-flex p-2 rounded-lg mb-2', stat.color)}>
                  {stat.icon}
                </div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </GamePageLayout>
  );
}
