import { motion } from 'framer-motion';
import {
  Home,
  RotateCcw,
  Trophy,
  Clock,
  Brain,
  Users,
  Heart,
  Shield,
  AlertCircle,
  CheckCircle2,
  XCircle,
  ChevronRight,
  Star,
  Medal,
  BookOpen,
  TrendingUp,
  Award,
  Package,
  MapPin,
  Lightbulb,
  Target,
  UserCheck,
  HandHeart,
  ArrowLeft,
} from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import Button from '@/components/ui/Button';
import Card, { CardHeader, CardContent, CardTitle, CardDescription } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { useGameStore } from '@/store/useGameStore';
import { usePlayerStore } from '@/store/usePlayerStore';
import { useDataStore } from '@/store/useDataStore';
import { cn } from '@/lib/utils';
import { calculateScore, calculateGrade, getGradeColor, getGradeDescription, formatScore } from '@/utils/scoring';
import { generateSuggestions } from '@/utils/suggestions';
import type { RatingGrade, ChoiceHistory, ClassRanking, Badge as BadgeType, QuizRecord, CollectedItemRecord, Teammate } from '@/types';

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

export default function Result() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isPreview = searchParams.get('preview') === 'true';
  
  const {
    scenario,
    score,
    difficulty,
    className,
    choiceHistory,
    survivalTime,
    unlockedBadges,
    isCompleted,
    rating,
    resetGame,
    quizRecords,
    collectedItems,
    totalItemsCollected,
    checkAndUnlockBadges,
    exploredRooms,
    rescuedTeammateIds: gameRescuedIds,
  } = useGameStore();

  const { resetPlayer, teammates, itemsUsed, rescuedTeammateIds: playerRescuedIds } = usePlayerStore();

  const rescuedTeammateIds = gameRescuedIds.length > playerRescuedIds.length
    ? gameRescuedIds
    : playerRescuedIds;
  const { badges, classRankings, loadAllData, questions, getItemsByRoom, getRoomsByScenario, getItemsByScenarioAndRoom, getItemById } = useDataStore();

  useEffect(() => {
    loadAllData();
    checkAndUnlockBadges();
    if (!isCompleted && !isPreview) {
      navigate('/');
    }
  }, [loadAllData, isCompleted, isPreview, navigate, checkAndUnlockBadges]);

  const { correctChoices, wrongChoices, knowledgePoints, maxConsecutiveCorrect } = useMemo(() => {
    const correctCount = quizRecords.filter((r: QuizRecord) => r.isCorrect).length;
    const wrongCount = quizRecords.filter((r: QuizRecord) => !r.isCorrect).length;
    const uniqueKnowledgePoints = new Set(
      quizRecords
        .filter((r: QuizRecord) => r.isCorrect)
        .map((r: QuizRecord) => r.knowledgePoint)
    );

    let maxConsecutive = 0;
    let currentConsecutive = 0;
    quizRecords.forEach((r: QuizRecord) => {
      if (r.isCorrect) {
        currentConsecutive++;
        maxConsecutive = Math.max(maxConsecutive, currentConsecutive);
      } else {
        currentConsecutive = 0;
      }
    });

    return {
      correctChoices: correctCount,
      wrongChoices: wrongCount,
      knowledgePoints: uniqueKnowledgePoints.size,
      maxConsecutiveCorrect: maxConsecutive,
    };
  }, [quizRecords]);

  const actualRescuedCount = rescuedTeammateIds.length;

  const scoreBreakdown = useMemo(() => {
    return calculateScore({
      scenario,
      difficulty,
      score,
      timeRemaining: 0,
      correctChoices,
      wrongChoices,
      knowledgePoints,
      rescuedTeammates: actualRescuedCount,
      survivalTime,
      isCompleted,
    } as unknown as Parameters<typeof calculateScore>[0]);
  }, [scenario, difficulty, score, correctChoices, wrongChoices, knowledgePoints, actualRescuedCount, survivalTime, isCompleted]);

  const finalGrade = useMemo((): RatingGrade => {
    return rating || calculateGrade(scoreBreakdown.totalScore);
  }, [rating, scoreBreakdown.totalScore]);

  const gradeColor = useMemo(() => getGradeColor(finalGrade), [finalGrade]);
  const gradeDescription = useMemo(() => getGradeDescription(finalGrade), [finalGrade]);

  const suggestions = useMemo(() => {
    return generateSuggestions(choiceHistory, questions);
  }, [choiceHistory, questions]);

  const radarData = useMemo(() => [
    {
      subject: '决策能力',
      score: Math.round((correctChoices / Math.max(1, correctChoices + wrongChoices)) * 100),
      fullMark: 100,
    },
    {
      subject: '知识掌握',
      score: Math.min(knowledgePoints * 20, 100),
      fullMark: 100,
    },
    {
      subject: '团队协作',
      score: Math.min(actualRescuedCount * 33, 100),
      fullMark: 100,
    },
    {
      subject: '生存能力',
      score: Math.min(survivalTime * 2, 100),
      fullMark: 100,
    },
    {
      subject: '应急反应',
      score: Math.round(scoreBreakdown.timeScore / 2),
      fullMark: 100,
    },
  ], [correctChoices, wrongChoices, knowledgePoints, actualRescuedCount, survivalTime, scoreBreakdown.timeScore]);

  const errorTimeline = useMemo(() => {
    return choiceHistory
      .filter((c: ChoiceHistory) => !c.isCorrect)
      .slice(0, 5)
      .map((choice: ChoiceHistory, index: number) => ({
        ...choice,
        time: `${index + 1}`,
      }));
  }, [choiceHistory]);

  const rankingsWithCurrent = useMemo((): ClassRanking[] => {
    const playerRanking: ClassRanking = {
      rank: 0,
      className: className || '未知班级',
      averageScore: scoreBreakdown.totalScore,
      playerCount: 1,
      bestScore: scoreBreakdown.totalScore,
      isCurrentClass: true,
    };

    const allRankings = [...classRankings, playerRanking].sort(
      (a, b) => b.averageScore - a.averageScore
    );

    return allRankings.map((r, i) => ({ ...r, rank: i + 1 }));
  }, [classRankings, className, scoreBreakdown.totalScore]);

  const handleBackToLobby = () => {
    resetGame();
    resetPlayer();
    navigate('/');
  };

  const handleReplay = () => {
    resetPlayer();
    navigate('/game');
  };

  const handleContinue = () => {
    navigate('/game');
  };

  const scenarioItemCount = useMemo(() => {
    if (!scenario) return 0;
    return collectedItems.filter(c => c.scenario === scenario).length;
  }, [collectedItems, scenario]);

  const badgesWithStatus = useMemo(() => {
    const badgeConditions: Record<string, boolean> = {
      survivalMaster: score >= 800,
      knowledgeExpert: knowledgePoints >= 5,
      teamLeader: actualRescuedCount >= 3,
      firstAidExpert: actualRescuedCount >= 2,
      quickResponse: maxConsecutiveCorrect >= 5,
      perfectClear: wrongChoices === 0 && correctChoices >= 5,
      explorer: exploredRooms.length >= 6,
      safetyOfficer: scenarioItemCount >= 9,
    };

    return badges.map((badge: BadgeType) => {
      const unlockedRecord = unlockedBadges.find(b => b.badgeId === badge.id);
      const shouldBeUnlocked = badgeConditions[badge.id] ?? false;
      const isUnlocked = shouldBeUnlocked || !!unlockedRecord;
      return {
        ...badge,
        isUnlocked,
        unlockedAt: unlockedRecord?.unlockedAt,
      };
    });
  }, [badges, unlockedBadges, score, knowledgePoints, actualRescuedCount, maxConsecutiveCorrect, wrongChoices, correctChoices, exploredRooms, scenarioItemCount]);

  const unlockedCount = useMemo(() => {
    return badgesWithStatus.filter(b => b.isUnlocked).length;
  }, [badgesWithStatus]);

  const itemsByScenarioAndRoom = useMemo(() => {
    const result: Record<string, Record<string, {
      collected: string[];
      total: string[];
      collectedCount: number;
      totalCount: number;
    }>> = {};
    
    (['earthquake', 'rainstorm', 'fire'] as const).forEach(scenario => {
      result[scenario] = {};
      const scenarioRooms = getRoomsByScenario(scenario);
      
      scenarioRooms.forEach(room => {
        const roomItems = getItemsByScenarioAndRoom(scenario, room.id);
        const collectedInRoom = collectedItems
          .filter(c => c.scenario === scenario && c.roomId === room.id)
          .map(c => c.itemId);
        
        result[scenario][room.id] = {
          collected: collectedInRoom,
          total: roomItems.map(i => i.id),
          collectedCount: collectedInRoom.length,
          totalCount: roomItems.length,
        };
      });
    });
    
    return result;
  }, [collectedItems, getRoomsByScenario, getItemsByScenarioAndRoom]);

  const itemCollectionStats = useMemo(() => {
    const stats: Record<string, { collected: number; total: number; items: Array<{ itemId: string; name: string; emoji: string; collected: boolean; collectedAt?: number }> }> = {};

    collectedItems.forEach((collected: CollectedItemRecord) => {
      const roomId = collected.roomId;
      if (!stats[roomId]) {
        const roomItems = getItemsByRoom(roomId);
        stats[roomId] = {
          collected: 0,
          total: roomItems.length,
          items: roomItems.map(item => ({
            itemId: item.id,
            name: item.name,
            emoji: item.emoji,
            collected: false,
          })),
        };
      }
      const itemIndex = stats[roomId].items.findIndex(i => i.itemId === collected.itemId);
      if (itemIndex !== -1) {
        stats[roomId].items[itemIndex].collected = true;
        stats[roomId].items[itemIndex].collectedAt = collected.collectedAt;
      }
      stats[roomId].collected++;
    });

    return stats;
  }, [collectedItems, getItemsByRoom]);

  const rescueStats = useMemo(() => {
    const rescued = teammates.filter((t: Teammate) => 
      rescuedTeammateIds.includes(t.id) || t.status === 'rescued'
    );
    const injured = teammates.filter((t: Teammate) => 
      t.status === 'injured' || t.status === 'unconscious'
    );
    
    return {
      totalTeammates: teammates.length,
      rescuedCount: rescued.length,
      injuredCount: injured.length,
      itemsUsed,
      rescuedTeammates: rescued,
    };
  }, [teammates, rescuedTeammateIds, itemsUsed]);

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  if (!isCompleted && !isPreview) {
    return null;
  }

  const scoreItems = [
    { label: '正确率', value: scoreBreakdown.accuracyScore, icon: <Brain className="w-5 h-5" />, color: 'text-blue-500' },
    { label: '时间奖励', value: scoreBreakdown.timeScore, icon: <Clock className="w-5 h-5" />, color: 'text-green-500' },
    { label: '知识得分', value: scoreBreakdown.knowledgeScore, icon: <BookOpen className="w-5 h-5" />, color: 'text-purple-500' },
    { label: '救援得分', value: scoreBreakdown.rescueScore, icon: <Users className="w-5 h-5" />, color: 'text-yellow-500' },
    { label: '生存得分', value: scoreBreakdown.survivalScore, icon: <Heart className="w-5 h-5" />, color: 'text-red-500' },
    { label: '难度加成', value: scoreBreakdown.difficultyBonus, icon: <Shield className="w-5 h-5" />, color: 'text-orange-500' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-dark-950 dark:to-dark-900 py-8 px-4">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-6xl mx-auto space-y-6"
      >
        <motion.div variants={itemVariants} className="text-center mb-8">
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20, delay: 0.2 }}
            className="inline-block mb-4"
          >
            {isPreview ? (
              <Award className="w-16 h-16 text-primary-500" />
            ) : (
              <Trophy className="w-16 h-16 text-yellow-500" />
            )}
          </motion.div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            {isPreview ? '当前进度' : '演练结束'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {scenario === 'earthquake' && '地震逃生'}
            {scenario === 'fire' && '火灾逃生'}
            {scenario === 'rainstorm' && '暴雨防灾'}
            {' · '}
            {difficulty === 'easy' ? '简单' : difficulty === 'normal' ? '普通' : '困难'}
            {' · '}
            {className}
            {isPreview && ' · 进行中'}
          </p>
        </motion.div>

        <motion.div variants={itemVariants} className="grid md:grid-cols-3 gap-6">
          <Card className="md:col-span-1">
            <CardContent className="text-center py-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 20, delay: 0.3 }}
                className="mb-4"
              >
                {isPreview ? (
                  <div className="text-6xl font-black text-primary-500">
                    {score}
                  </div>
                ) : (
                  <div
                    className="text-8xl font-black"
                    style={{ color: gradeColor }}
                  >
                    {finalGrade}
                  </div>
                )}
              </motion.div>
              <div className="flex items-center justify-center gap-2 mb-2">
                <TrendingUp className="w-5 h-5 text-primary-500" />
                <span className="text-3xl font-bold text-gray-900 dark:text-white tabular-nums">
                  {isPreview ? score : formatScore(scoreBreakdown.totalScore)}
                </span>
                <span className="text-gray-500 dark:text-gray-400">分</span>
              </div>
              <p className="text-gray-600 dark:text-gray-400">
                {isPreview ? '游戏进行中，继续努力！' : gradeDescription}
              </p>

              <div className="mt-6 space-y-3">
                {scoreItems.slice(0, 3).map((item) => (
                  <div key={item.label} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={item.color}>{item.icon}</span>
                      <span className="text-sm text-gray-600 dark:text-gray-400">{item.label}</span>
                    </div>
                    <span className="font-bold text-gray-900 dark:text-white tabular-nums">+{item.value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5 text-primary-500" />
                能力雷达图
              </CardTitle>
              <CardDescription>各项能力指标综合评估</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="currentColor" className="text-gray-200 dark:text-dark-700" />
                    <PolarAngleAxis
                      dataKey="subject"
                      tick={{ fill: 'currentColor', fontSize: 12 }}
                      className="text-gray-600 dark:text-gray-400"
                    />
                    <PolarRadiusAxis
                      angle={30}
                      domain={[0, 100]}
                      tick={{ fill: 'currentColor', fontSize: 10 }}
                      className="text-gray-400 dark:text-gray-500"
                    />
                    <Radar
                      name="得分"
                      dataKey="score"
                      stroke="#6366f1"
                      fill="#6366f1"
                      fillOpacity={0.5}
                      animationDuration={1000}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'rgba(255,255,255,0.9)',
                        border: 'none',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                      }}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4">
                {scoreItems.slice(3).map((item) => (
                  <div key={item.label} className="flex items-center gap-2">
                    <span className={item.color}>{item.icon}</span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">{item.label}</span>
                    <span className="font-bold text-gray-900 dark:text-white tabular-nums ml-auto">+{item.value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants} className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-500" />
                错误回溯
              </CardTitle>
              <CardDescription>回顾你的错误决策</CardDescription>
            </CardHeader>
            <CardContent>
              {errorTimeline.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-2" />
                  <p className="text-green-600 dark:text-green-400 font-medium">完美表现！</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">你没有做出任何错误决策</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {errorTimeline.map((error: ChoiceHistory & { time: string }, index: number) => (
                    <motion.div
                      key={error.id}
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex gap-4"
                    >
                      <div className="flex flex-col items-center">
                        <div className="w-8 h-8 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                          <XCircle className="w-4 h-4 text-red-500" />
                        </div>
                        {index < errorTimeline.length - 1 && (
                          <div className="w-0.5 flex-1 bg-gray-200 dark:bg-dark-700" />
                        )}
                      </div>
                      <div className="flex-1 pb-4">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                            第 {error.time} 个错误
                          </span>
                          <span className="text-xs px-2 py-0.5 bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-gray-400 rounded">
                            {error.roomId}
                          </span>
                        </div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {error.eventTitle || '未命名事件'}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                          你的选择：{error.selectedOption}
                        </p>
                        {error.correctOption && (
                          <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                            正确答案：{error.correctOption}
                          </p>
                        )}
                        {error.consequence && (
                          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                            结果：{error.consequence}
                          </p>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Medal className="w-5 h-5 text-yellow-500" />
                {isPreview ? '徽章解锁进度' : '徽章墙'}
              </CardTitle>
              <CardDescription>已解锁 {unlockedCount} / {badges.length} 个徽章</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-3">
                {badgesWithStatus.map((badge, index: number) => (
                  <motion.div
                    key={badge.id}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ 
                      scale: 1, 
                      opacity: 1,
                      boxShadow: badge.isUnlocked 
                        ? ['0 0 0 rgba(234, 179, 8, 0)', '0 0 20px rgba(234, 179, 8, 0.5)', '0 0 0 rgba(234, 179, 8, 0)']
                        : '0 0 0 rgba(0, 0, 0, 0)'
                    }}
                    transition={{ 
                      delay: index * 0.08, 
                      type: 'spring',
                      boxShadow: {
                        duration: 2,
                        repeat: badge.isUnlocked ? Infinity : 0,
                        repeatType: 'reverse',
                      }
                    }}
                    className={cn(
                      'relative group aspect-square rounded-xl flex flex-col items-center justify-center p-2 transition-all duration-300 cursor-pointer',
                      badge.isUnlocked
                        ? 'bg-gradient-to-br from-yellow-50 to-amber-100 dark:from-yellow-900/30 dark:to-amber-900/30 border-2 border-yellow-400 dark:border-yellow-600 shadow-lg hover:scale-105'
                        : 'bg-gray-100 dark:bg-dark-800 border-2 border-gray-200 dark:border-dark-700 opacity-60 hover:opacity-80'
                    )}
                  >
                    {badge.isUnlocked && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.08 + 0.3 }}
                        className="absolute inset-0 rounded-xl overflow-hidden"
                      >
                        <div className="absolute inset-0 bg-gradient-to-tr from-yellow-300/20 via-transparent to-amber-400/20 dark:from-yellow-500/20 dark:to-amber-500/20" />
                      </motion.div>
                    )}
                    
                    <motion.span
                      animate={badge.isUnlocked ? {
                        scale: [1, 1.1, 1],
                      } : {}}
                      transition={{
                        duration: 2,
                        repeat: badge.isUnlocked ? Infinity : 0,
                        repeatType: 'reverse',
                      }}
                      className={cn('text-3xl relative z-10', !badge.isUnlocked && 'grayscale')}
                    >
                      {badge.icon}
                    </motion.span>
                    
                    <span className={cn(
                      'text-xs font-medium mt-1 text-center truncate w-full relative z-10',
                      badge.isUnlocked ? 'text-yellow-700 dark:text-yellow-400' : 'text-gray-500 dark:text-gray-400'
                    )}>
                      {badge.name}
                    </span>

                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-3 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl">
                      <p className="font-semibold text-sm mb-1">{badge.name}</p>
                      <p className="text-gray-300 mb-2">{badge.description}</p>
                      {badge.isUnlocked ? (
                        <>
                          <p className="text-green-400 font-medium flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            已解锁
                          </p>
                          {badge.unlockedAt && (
                            <p className="text-gray-400 mt-1 text-xs">
                              解锁于 {formatTime(badge.unlockedAt)}
                            </p>
                          )}
                        </>
                      ) : (
                        <p className="text-yellow-400 text-xs">
                          解锁条件：{badge.requirement}
                        </p>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants} className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HandHeart className="w-5 h-5 text-pink-500" />
                救援统计
              </CardTitle>
              <CardDescription>队友救援和物资使用情况</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl text-center">
                  <UserCheck className="w-8 h-8 text-green-500 mx-auto mb-2" />
                  <div className="text-3xl font-bold text-green-600 dark:text-green-400">{rescueStats.rescuedCount}</div>
                  <div className="text-sm text-green-600 dark:text-green-400">已救援队友</div>
                </div>
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl text-center">
                  <Package className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                  <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">{rescueStats.itemsUsed}</div>
                  <div className="text-sm text-blue-600 dark:text-blue-400">使用物资数</div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  队友状态
                </h4>
                {rescueStats.rescuedTeammates.length > 0 ? (
                  rescueStats.rescuedTeammates.map((teammate: Teammate, index: number) => (
                    <motion.div
                      key={teammate.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800"
                    >
                      <span className="text-2xl">{teammate.avatar}</span>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-900 dark:text-white">{teammate.name}</span>
                          <Badge variant="success" size="sm">已救援</Badge>
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {teammate.rescueTime ? `救援时间: ${formatTime(teammate.rescueTime)}` : '成功救援'}
                        </div>
                      </div>
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    </motion.div>
                  ))
                ) : (
                  <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                    <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>暂无救援记录</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="w-5 h-5 text-purple-500" />
                物资收集统计
              </CardTitle>
              <CardDescription>共收集 {totalItemsCollected} 件物资</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6 max-h-96 overflow-y-auto">
                {(Object.entries(itemsByScenarioAndRoom) as [string, Record<string, { collected: string[]; total: string[]; collectedCount: number; totalCount: number }>][]).map(([scenario, rooms], scenarioIndex) => {
                  const scenarioNameMap: Record<string, string> = {
                    earthquake: '地震逃生',
                    rainstorm: '暴雨防灾',
                    fire: '火灾逃生',
                  };
                  const scenarioIconMap: Record<string, string> = {
                    earthquake: '🌋',
                    rainstorm: '🌧️',
                    fire: '🔥',
                  };
                  const scenarioCollected = Object.values(rooms).reduce((sum, r) => sum + r.collectedCount, 0);
                  const scenarioTotal = Object.values(rooms).reduce((sum, r) => sum + r.totalCount, 0);
                  const hasAnyItems = scenarioTotal > 0;
                  
                  if (!hasAnyItems) return null;
                  
                  return (
                    <motion.div
                      key={scenario}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: scenarioIndex * 0.1 }}
                      className="space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{scenarioIconMap[scenario]}</span>
                          <span className="font-bold text-gray-900 dark:text-white text-lg">
                            {scenarioNameMap[scenario]}
                          </span>
                        </div>
                        <Badge variant={scenarioCollected === scenarioTotal ? 'success' : 'info'}>
                          总进度 {scenarioCollected}/{scenarioTotal}
                        </Badge>
                      </div>
                      
                      <div className="space-y-2 pl-4">
                        {(Object.entries(rooms) as [string, { collected: string[]; total: string[]; collectedCount: number; totalCount: number }][]).map(([roomId, roomStats], roomIndex) => {
                          if (roomStats.totalCount === 0) return null;
                          
                          const uncollected = roomStats.total.filter(id => !roomStats.collected.includes(id));
                          const isComplete = roomStats.collectedCount === roomStats.totalCount;
                          
                          const collectedWithEmoji = roomStats.collected.map(itemId => {
                            const item = getItemById(itemId);
                            return item ? `${item.emoji}` : '📦';
                          });
                          
                          const uncollectedWithEmoji = uncollected.map(itemId => {
                            const item = getItemById(itemId);
                            return item ? `${item.emoji}` : '📦';
                          });
                          
                          return (
                            <motion.div
                              key={roomId}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: scenarioIndex * 0.1 + roomIndex * 0.05 }}
                              className="p-3 bg-gray-50 dark:bg-dark-800 rounded-lg border border-gray-200 dark:border-dark-700"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-1">
                                    <MapPin className="w-3.5 h-3.5 text-primary-500 flex-shrink-0" />
                                    <span className="font-semibold text-gray-900 dark:text-white text-sm">
                                      {roomNameMap[roomId] || roomId}
                                    </span>
                                    <Badge variant={isComplete ? 'success' : 'info'} size="sm">
                                      {roomStats.collectedCount}/{roomStats.totalCount}
                                    </Badge>
                                    {isComplete && (
                                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                                    )}
                                  </div>
                                  
                                  <div className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
                                    {collectedWithEmoji.length > 0 && (
                                      <div className="flex items-center gap-1 flex-wrap">
                                        <span className="text-green-600 dark:text-green-400 text-xs mr-1">已收集：</span>
                                        {collectedWithEmoji.map((emoji, i) => (
                                          <span key={i} className="inline-flex items-center">{emoji}</span>
                                        ))}
                                      </div>
                                    )}
                                    {uncollectedWithEmoji.length > 0 && (
                                      <div className="flex items-center gap-1 flex-wrap">
                                        <span className="text-yellow-600 dark:text-yellow-400 text-xs mr-1">还差：</span>
                                        {uncollectedWithEmoji.map((emoji, i) => (
                                          <span key={i} className="inline-flex items-center opacity-60">{emoji}</span>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    </motion.div>
                  );
                })}
                
                {Object.values(itemsByScenarioAndRoom).every(rooms => 
                  Object.values(rooms).every(r => r.totalCount === 0)
                ) && (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <Package className="w-10 h-10 mx-auto mb-2 opacity-50" />
                    <p>暂无物资收集记录</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-orange-500" />
                答题记录
              </CardTitle>
              <CardDescription>
                共完成 {quizRecords.length} 道题目，
                正确 <span className="text-green-600 dark:text-green-400 font-medium">{correctChoices}</span> 道，
                错误 <span className="text-red-600 dark:text-red-400 font-medium">{wrongChoices}</span> 道，
                知识点 <span className="text-purple-600 dark:text-purple-400 font-medium">{knowledgePoints}</span> 个，
                最高连续答对 <span className="text-blue-600 dark:text-blue-400 font-medium">{maxConsecutiveCorrect}</span> 次，
                正确率 {quizRecords.length > 0 ? Math.round((correctChoices / Math.max(1, quizRecords.length)) * 100) : 0}%
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {quizRecords.length > 0 ? (
                  quizRecords.map((record: QuizRecord, index: number) => (
                    <motion.div
                      key={record.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={cn(
                        'p-4 rounded-xl border-2 transition-all',
                        record.isCorrect
                          ? 'bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800'
                          : 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800'
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <div className={cn(
                          'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center',
                          record.isCorrect
                            ? 'bg-green-100 dark:bg-green-900/30'
                            : 'bg-red-100 dark:bg-red-900/30'
                        )}>
                          {record.isCorrect ? (
                            <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
                          ) : (
                            <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2 flex-wrap">
                            <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                              第 {index + 1} 题
                            </span>
                            <span className="text-xs px-2 py-0.5 bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-gray-400 rounded">
                              {roomNameMap[record.roomId] || record.roomId}
                            </span>
                            <span className="text-xs px-2 py-0.5 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded">
                              {record.timeTaken}秒
                            </span>
                          </div>
                          <p className="font-semibold text-gray-900 dark:text-white mb-3">
                            {record.question}
                          </p>
                          <div className="space-y-2 text-sm">
                            <div className="flex items-start gap-2">
                              <span className="text-gray-500 dark:text-gray-400 flex-shrink-0">你的选择：</span>
                              <span className={cn(
                                'font-medium',
                                record.isCorrect
                                  ? 'text-green-600 dark:text-green-400'
                                  : 'text-red-600 dark:text-red-400'
                              )}>
                                {record.selectedAnswer}
                              </span>
                            </div>
                            {!record.isCorrect && (
                              <div className="flex items-start gap-2">
                                <span className="text-gray-500 dark:text-gray-400 flex-shrink-0">正确答案：</span>
                                <span className="font-medium text-green-600 dark:text-green-400">
                                  {record.correctAnswer}
                                </span>
                              </div>
                            )}
                            <div className="flex items-start gap-2">
                              <Lightbulb className="w-4 h-4 text-yellow-500 flex-shrink-0 mt-0.5" />
                              <span className="text-gray-600 dark:text-gray-300">{record.explanation}</span>
                            </div>
                            <div className="flex items-center gap-2 pt-2 border-t border-current/10">
                              <Brain className="w-4 h-4 text-purple-500" />
                              <span className="text-xs text-purple-600 dark:text-purple-400">
                                知识点：{record.knowledgePoint}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <Brain className="w-10 h-10 mx-auto mb-2 opacity-50" />
                    <p>暂无答题记录</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-500" />
                学习建议
              </CardTitle>
              <CardDescription>针对你的表现生成的个性化改进建议</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-4 p-4 bg-primary-50 dark:bg-primary-900/20 rounded-xl border border-primary-200 dark:border-primary-800">
                <p className="text-primary-800 dark:text-primary-300 font-medium">
                  {suggestions.overallAdvice}
                </p>
              </div>

              {suggestions.suggestions.length > 0 ? (
                <div className="space-y-4">
                  {suggestions.suggestions.map((suggestion, index) => (
                    <motion.div
                      key={suggestion.category}
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: index * 0.1 }}
                      className={cn(
                        'p-4 rounded-xl border',
                        suggestion.priority === 'high'
                          ? 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800'
                          : suggestion.priority === 'medium'
                          ? 'bg-yellow-50 dark:bg-yellow-900/10 border-yellow-200 dark:border-yellow-800'
                          : 'bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800'
                      )}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-2xl">
                          {suggestion.category === 'knowledge' ? '📚' : suggestion.category === 'decision' ? '🎯' : '🤝'}
                        </span>
                        <div>
                          <h4 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            {suggestion.title}
                            <span className={cn(
                              'text-xs px-2 py-0.5 rounded-full',
                              suggestion.priority === 'high'
                                ? 'bg-red-200 text-red-700 dark:bg-red-800 dark:text-red-300'
                                : suggestion.priority === 'medium'
                                ? 'bg-yellow-200 text-yellow-700 dark:bg-yellow-800 dark:text-yellow-300'
                                : 'bg-green-200 text-green-700 dark:bg-green-800 dark:text-green-300'
                            )}>
                              {suggestion.priority === 'high' ? '重点改进' : suggestion.priority === 'medium' ? '适当加强' : '持续保持'}
                            </span>
                          </h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {suggestion.description}
                          </p>
                        </div>
                      </div>
                      <ul className="mt-3 space-y-1">
                        {suggestion.tips.slice(0, 3).map((tip, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                            <ChevronRight className="w-4 h-4 flex-shrink-0 mt-0.5" />
                            {tip}
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <CheckCircle2 className="w-10 h-10 text-green-500 mx-auto mb-2" />
                  <p className="text-green-600 dark:text-green-400 font-medium">表现完美！继续保持！</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-500" />
                班级排名
              </CardTitle>
              <CardDescription>你的班级在同年级中的表现排名</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-dark-700">
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">排名</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">班级</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">平均分</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">参与人数</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">最高分</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rankingsWithCurrent.slice(0, 6).map((ranking) => (
                      <tr
                        key={ranking.className}
                        className={cn(
                          'border-b border-gray-100 dark:border-dark-800 transition-colors',
                          ranking.isCurrentClass && 'bg-primary-50 dark:bg-primary-900/20'
                        )}
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            {ranking.rank <= 3 ? (
                              <span className="text-xl">
                                {ranking.rank === 1 ? '🥇' : ranking.rank === 2 ? '🥈' : '🥉'}
                              </span>
                            ) : (
                              <span className="w-8 h-8 rounded-full bg-gray-100 dark:bg-dark-700 flex items-center justify-center font-bold text-gray-600 dark:text-gray-400">
                                {ranking.rank}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className={cn(
                            'font-medium',
                            ranking.isCurrentClass
                              ? 'text-primary-600 dark:text-primary-400'
                              : 'text-gray-900 dark:text-white'
                          )}>
                            {ranking.className}
                            {ranking.isCurrentClass && (
                              <span className="ml-2 text-xs px-2 py-0.5 bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 rounded">
                                你的班级
                              </span>
                            )}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-semibold text-gray-900 dark:text-white tabular-nums">
                          {ranking.averageScore.toFixed(1)}
                        </td>
                        <td className="py-3 px-4 text-gray-600 dark:text-gray-400">
                          {ranking.playerCount} 人
                        </td>
                        <td className="py-3 px-4 font-semibold text-yellow-600 dark:text-yellow-400 tabular-nums">
                          {ranking.bestScore.toFixed(0)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 flex items-center justify-between p-4 bg-gray-50 dark:bg-dark-800 rounded-xl">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">你的得分</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white tabular-nums">
                    {formatScore(scoreBreakdown.totalScore)} 分
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600 dark:text-gray-400">正确率</p>
                  <p className="text-2xl font-bold text-primary-600 dark:text-primary-400 tabular-nums">
                    {Math.round((correctChoices / Math.max(1, correctChoices + wrongChoices)) * 100)}%
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
          {isPreview ? (
            <Button
              size="lg"
              onClick={handleContinue}
              leftIcon={<ArrowLeft className="w-5 h-5" />}
            >
              继续游戏
            </Button>
          ) : (
            <>
              <Button
                variant="outline"
                size="lg"
                onClick={handleReplay}
                leftIcon={<RotateCcw className="w-5 h-5" />}
              >
                重新挑战
              </Button>
              <Button
                size="lg"
                onClick={handleBackToLobby}
                leftIcon={<Home className="w-5 h-5" />}
              >
                返回大厅
              </Button>
            </>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
