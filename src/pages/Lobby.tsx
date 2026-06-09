import { motion } from 'framer-motion';
import { Play, Clock, Users, Trophy, School, RotateCcw, ChevronRight, Shield, AlertTriangle, Droplets, Flame, Mountain } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '@/components/ui/Button';
import Card, { CardHeader, CardContent, CardTitle, CardDescription } from '@/components/ui/Card';
import { useGameStore } from '@/store/useGameStore';
import { useDataStore } from '@/store/useDataStore';
import { usePlayerStore } from '@/store/usePlayerStore';
import { cn } from '@/lib/utils';
import type { ScenarioType, Difficulty } from '@/types';

interface ScenarioCard {
  id: ScenarioType;
  name: string;
  description: string;
  icon: string;
  gradient: string;
  difficulty: 'easy' | 'normal' | 'hard';
  estimatedDuration: number;
  accentIcon: React.ReactNode;
}

const scenarioCards: ScenarioCard[] = [
  {
    id: 'earthquake',
    name: '地震逃生',
    description: '上课时突发地震，你需要冷静应对，选择正确的逃生路线，收集必要的物资，最终安全撤离到操场。',
    icon: '🌋',
    gradient: 'from-orange-400 to-red-500',
    difficulty: 'normal',
    estimatedDuration: 15,
    accentIcon: <Mountain className="w-6 h-6" />,
  },
  {
    id: 'rainstorm',
    name: '暴雨防灾',
    description: '特大暴雨来袭，城市内涝严重，你需要在学校中找到安全的避难场所，收集应急物资，等待救援。',
    icon: '🌧️',
    gradient: 'from-blue-400 to-cyan-500',
    difficulty: 'easy',
    estimatedDuration: 15,
    accentIcon: <Droplets className="w-6 h-6" />,
  },
  {
    id: 'fire',
    name: '火灾逃生',
    description: '学校突发火灾，浓烟弥漫，你需要保持冷静，用正确的方法逃离火场，找到安全出口。',
    icon: '🔥',
    gradient: 'from-red-400 to-orange-500',
    difficulty: 'hard',
    estimatedDuration: 20,
    accentIcon: <Flame className="w-6 h-6" />,
  },
];

const difficulties: { value: Difficulty; label: string; description: string; color: string }[] = [
  { value: 'easy', label: '简单', description: '适合新手，提示更多', color: 'text-green-600 bg-green-100 border-green-300 dark:bg-green-900/30 dark:text-green-400 dark:border-green-700' },
  { value: 'normal', label: '普通', description: '标准难度，正常提示', color: 'text-yellow-600 bg-yellow-100 border-yellow-300 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-700' },
  { value: 'hard', label: '困难', description: '挑战模式，提示更少', color: 'text-red-600 bg-red-100 border-red-300 dark:bg-red-900/30 dark:text-red-400 dark:border-red-700' },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: 'spring',
      stiffness: 100,
    },
  },
};

export default function Lobby() {
  const navigate = useNavigate();
  const { startGame, loadProgress, scenario, difficulty, className: savedClassName, isCompleted } = useGameStore();
  const { loadAllData, scenarios } = useDataStore();
  const { addItem } = usePlayerStore();

  const [selectedScenario, setSelectedScenario] = useState<ScenarioType | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('normal');
  const [className, setClassName] = useState('');
  const [hasSavedGame, setHasSavedGame] = useState(false);

  useEffect(() => {
    loadAllData();
    const saved = localStorage.getItem('game-storage');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.state?.scenario && !parsed.state?.isCompleted) {
          setHasSavedGame(true);
        }
      } catch (e) {
        console.error('Failed to check saved game:', e);
      }
    }
  }, [loadAllData]);

  useEffect(() => {
    if (savedClassName) {
      setClassName(savedClassName);
    }
    if (difficulty) {
      setSelectedDifficulty(difficulty);
    }
    if (scenario) {
      setSelectedScenario(scenario);
    }
  }, [savedClassName, difficulty, scenario]);

  const handleStartGame = () => {
    if (!selectedScenario) return;
    if (!className.trim()) return;

    startGame(selectedScenario, selectedDifficulty, className.trim());

    const initialItems = ['water', 'flashlight', 'bandage'];
    initialItems.forEach(itemId => addItem(itemId, 1));

    navigate('/game');
  };

  const handleContinueGame = () => {
    loadProgress();
    navigate('/game');
  };

  const canStart = selectedScenario && className.trim().length > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-dark-950 dark:to-dark-900">
      <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-8"
        >
          <motion.div variants={itemVariants} className="text-center mb-12">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
              className="text-6xl md:text-7xl mb-4"
            >
              🏫
            </motion.div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              校园防灾演练
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              通过沉浸式模拟体验，学习在地震、暴雨、火灾等灾害中的正确应对方法，
              提升安全意识和应急处置能力。
            </p>
          </motion.div>

          <motion.div variants={itemVariants}>
            <div className="flex items-center gap-2 mb-4">
              <Shield className="w-5 h-5 text-primary-500" />
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">选择剧本</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-4 md:gap-6">
              {scenarioCards.map((scenario, index) => (
                <motion.div
                  key={scenario.id}
                  variants={itemVariants}
                  whileHover={{ y: -8, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                >
                  <Card
                    clickable
                    onClick={() => setSelectedScenario(scenario.id)}
                    className={cn(
                      'h-full transition-all duration-300 overflow-hidden relative',
                      selectedScenario === scenario.id
                        ? 'ring-4 ring-primary-400 ring-opacity-50 shadow-xl'
                        : 'hover:shadow-xl'
                    )}
                  >
                    <div className={cn(
                      'absolute top-0 left-0 right-0 h-2 bg-gradient-to-r',
                      scenario.gradient
                    )} />
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="text-4xl mb-2">{scenario.icon}</div>
                        <div className={cn(
                          'p-2 rounded-lg text-white bg-gradient-to-br',
                          scenario.gradient
                        )}>
                          {scenario.accentIcon}
                        </div>
                      </div>
                      <CardTitle>{scenario.name}</CardTitle>
                      <CardDescription className="line-clamp-3">
                        {scenario.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-1 text-gray-500 dark:text-gray-400">
                          <Clock className="w-4 h-4" />
                          <span>{scenario.estimatedDuration}分钟</span>
                        </div>
                        <span className={cn(
                          'px-2 py-1 rounded-full text-xs font-medium capitalize',
                          scenario.difficulty === 'easy' && 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
                          scenario.difficulty === 'normal' && 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400',
                          scenario.difficulty === 'hard' && 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
                        )}>
                          {scenario.difficulty === 'easy' ? '简单' : scenario.difficulty === 'normal' ? '普通' : '困难'}
                        </span>
                      </div>
                    </CardContent>
                    {selectedScenario === scenario.id && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="px-6 pb-4"
                      >
                        <div className="flex items-center gap-2 text-primary-600 dark:text-primary-400 text-sm font-medium">
                          <Play className="w-4 h-4" />
                          已选择此剧本
                        </div>
                      </motion.div>
                    )}
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-yellow-500" />
                  <CardTitle>难度选择</CardTitle>
                </div>
                <CardDescription>选择适合你的难度级别</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-2">
                  {difficulties.map((diff) => (
                    <button
                      key={diff.value}
                      onClick={() => setSelectedDifficulty(diff.value)}
                      className={cn(
                        'p-3 rounded-xl border-2 transition-all duration-300 text-center',
                        'hover:shadow-md',
                        selectedDifficulty === diff.value
                          ? diff.color + ' shadow-lg'
                          : 'border-gray-200 dark:border-dark-700 hover:border-gray-300 dark:hover:border-dark-600'
                      )}
                    >
                      <p className={cn(
                        'font-bold',
                        selectedDifficulty === diff.value ? '' : 'text-gray-700 dark:text-gray-300'
                      )}>
                        {diff.label}
                      </p>
                      <p className={cn(
                        'text-xs mt-1',
                        selectedDifficulty === diff.value ? '' : 'text-gray-500 dark:text-gray-400'
                      )}>
                        {diff.description}
                      </p>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <School className="w-5 h-5 text-primary-500" />
                  <CardTitle>班级信息</CardTitle>
                </div>
                <CardDescription>输入你的班级代号</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      班级代号
                    </label>
                    <input
                      type="text"
                      value={className}
                      onChange={(e) => setClassName(e.target.value)}
                      placeholder="例如：高一(3)班"
                      className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-dark-700 bg-white dark:bg-dark-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-primary-400 transition-colors"
                      maxLength={20}
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                      班级代号将用于成绩排名
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            {hasSavedGame && (
              <Button
                variant="outline"
                size="lg"
                onClick={handleContinueGame}
                leftIcon={<RotateCcw className="w-5 h-5" />}
                className="order-2 sm:order-1"
              >
                继续游戏
              </Button>
            )}
            <Button
              size="lg"
              onClick={handleStartGame}
              disabled={!canStart}
              leftIcon={<Play className="w-5 h-5" />}
              rightIcon={<ChevronRight className="w-5 h-5" />}
              className={cn(
                'order-1 sm:order-2',
                !canStart && 'opacity-50 cursor-not-allowed'
              )}
            >
              开始游戏
            </Button>
          </motion.div>

          {!canStart && (
            <motion.p
              variants={itemVariants}
              className="text-center text-sm text-gray-500 dark:text-gray-400"
            >
              {!selectedScenario ? '请先选择一个剧本' : '请输入班级代号'}
            </motion.p>
          )}

          <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-8">
            <div className="text-center p-4 bg-white dark:bg-dark-800 rounded-xl">
              <Trophy className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-white">3</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">个剧本</p>
            </div>
            <div className="text-center p-4 bg-white dark:bg-dark-800 rounded-xl">
              <Users className="w-8 h-8 text-blue-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-white">30+</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">道题目</p>
            </div>
            <div className="text-center p-4 bg-white dark:bg-dark-800 rounded-xl">
              <Clock className="w-8 h-8 text-green-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-white">15-20</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">分钟/局</p>
            </div>
            <div className="text-center p-4 bg-white dark:bg-dark-800 rounded-xl">
              <Shield className="w-8 h-8 text-purple-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900 dark:text-white">8</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">个成就</p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
