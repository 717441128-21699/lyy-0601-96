import { motion, AnimatePresence } from 'framer-motion';
import {
  Lightbulb,
  Backpack,
  Radio,
  Flag,
  AlertCircle,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import GameNavigation from '@/components/layout/GameNavigation';
import MapView from '@/components/game/MapView';
import EventModal from '@/components/game/EventModal';
import QuizModal from '@/components/game/QuizModal';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Card, { CardHeader, CardContent, CardTitle } from '@/components/ui/Card';
import { useGameStore } from '@/store/useGameStore';
import { usePlayerStore } from '@/store/usePlayerStore';
import { useDataStore } from '@/store/useDataStore';
import { cn } from '@/lib/utils';
import type { EventOption, ItemEffect } from '@/types';
import { calculateScore, calculateGrade } from '@/utils/scoring';

type MiniGameState = 'idle' | 'showing' | 'playing' | 'success' | 'failed';

export default function Game() {
  const navigate = useNavigate();
  const {
    scenario,
    phase,
    score,
    timeRemaining,
    communicationFixed,
    currentEvent,
    currentQuiz,
    correctChoices,
    wrongChoices,
    knowledgePoints,
    rescuedTeammates,
    survivalTime,
    isCompleted,
    setCurrentEvent,
    setCurrentQuiz,
    setTimeRemaining,
    addScore,
    fixCommunication,
    finishGame,
    changeRoom,
    setPhase,
    completeQuiz,
    recordChoice,
    setRating,
  } = useGameStore();

  const {
    health,
    stamina,
    updateHealth,
    updateStamina,
    updateMorale,
    inventory,
    useItem,
    initializeTeammates,
  } = usePlayerStore();

  const { getRandomQuestion, loadAllData, getItemById, items } = useDataStore();

  const [showEventModal, setShowEventModal] = useState(false);
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showInventory, setShowInventory] = useState(false);
  const [showMiniGame, setShowMiniGame] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [miniGameState, setMiniGameState] = useState<MiniGameState>('idle');
  const [sequence, setSequence] = useState<number[]>([]);
  const [playerSequence, setPlayerSequence] = useState<number[]>([]);
  const [highlightedButton, setHighlightedButton] = useState<number | null>(null);
  const [miniGameLevel, setMiniGameLevel] = useState(1);

  useEffect(() => {
    loadAllData();
    if (scenario) {
      initializeTeammates(scenario);
    }
  }, [loadAllData, scenario, initializeTeammates]);

  useEffect(() => {
    if (!scenario) {
      navigate('/');
      return;
    }

    const timer = setInterval(() => {
      setTimeRemaining(Math.max(0, timeRemaining - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [scenario, timeRemaining, setTimeRemaining, navigate]);

  useEffect(() => {
    if (timeRemaining <= 0 || health <= 0) {
      handleGameEnd();
    }
  }, [timeRemaining, health]);

  useEffect(() => {
    if (phase === 'event') {
      setShowEventModal(true);
    }
  }, [phase]);

  const handleRoomClick = useCallback((roomId: string) => {
    if (phase !== 'exploration') return;

    updateStamina(-5);
    changeRoom(roomId);

    if (Math.random() < 0.3) {
      triggerRandomEvent();
    } else if (Math.random() < 0.2) {
      triggerRandomQuiz();
    }
  }, [phase, updateStamina, changeRoom]);

  const triggerRandomEvent = useCallback(() => {
    const mockEvents = [
      {
        id: 'evt1',
        title: '发现伤员！',
        description: '你在走廊发现一名受伤的同学，他的腿被坠落物砸伤了。',
        image: '🤕',
        options: [
          {
            id: 'opt1',
            text: '使用绷带为他包扎伤口',
            isCorrect: true,
            effects: [{ type: 'morale' as const, value: 10 }],
            consequence: '正确！及时的包扎可以防止伤口感染，你的士气提升了。',
          },
          {
            id: 'opt2',
            text: '让他自己忍耐一下，先去找救援',
            isCorrect: false,
            effects: [{ type: 'morale' as const, value: -15 }],
            consequence: '错误！伤员需要及时救治，你的冷漠行为降低了团队士气。',
          },
        ],
      },
      {
        id: 'evt2',
        title: '物资补给！',
        description: '你在储物室发现了一个急救包，里面有绷带、药品和手电筒。',
        image: '🎒',
        options: [
          {
            id: 'opt1',
            text: '收集所有物资放入背包',
            isCorrect: true,
            effects: [{ type: 'stamina' as const, value: 10 }],
            consequence: '正确！这些物资在后续的逃生中会非常有用。',
          },
          {
            id: 'opt2',
            text: '只拿自己需要的东西',
            isCorrect: false,
            effects: [{ type: 'morale' as const, value: -5 }],
            consequence: '错误！团队生存需要共享资源，你应该收集更多物资。',
          },
        ],
      },
    ];

    const randomEvent = mockEvents[Math.floor(Math.random() * mockEvents.length)];
    setCurrentEvent(randomEvent as unknown as Parameters<typeof setCurrentEvent>[0]);
  }, [setCurrentEvent]);

  const triggerRandomQuiz = useCallback(() => {
    if (!scenario) return;
    const question = getRandomQuestion(scenario);
    if (question) {
      setCurrentQuiz(question);
      setShowQuizModal(true);
      setPhase('quiz');
    }
  }, [scenario, getRandomQuestion, setCurrentQuiz, setPhase]);

  const handleEventOptionSelect = useCallback((option: EventOption) => {
    option.effects.forEach((effect: ItemEffect) => {
      if (effect.type === 'health') updateHealth(effect.value);
      if (effect.type === 'stamina') updateStamina(effect.value);
      if (effect.type === 'morale') updateMorale(effect.value);
    });

    if (option.isCorrect) {
      addScore(20);
    }

    recordChoice({
      id: `choice_${Date.now()}`,
      timestamp: Date.now(),
      eventId: currentEvent?.id || '',
      eventTitle: currentEvent?.title || '',
      selectedOption: option.text,
      isCorrect: option.isCorrect || false,
      consequence: option.consequence,
      roomId: '',
      type: 'event',
    });

    setShowEventModal(false);
    setCurrentEvent(null);
    setPhase('exploration');
  }, [currentEvent, updateHealth, updateStamina, updateMorale, addScore, recordChoice, setCurrentEvent, setPhase]);

  const handleQuizAnswer = useCallback((selectedIndex: number, isCorrect: boolean) => {
    setShowQuizModal(false);
    setCurrentQuiz(null);
    setPhase('exploration');
  }, [setCurrentQuiz, setPhase]);

  const handleItemCollected = useCallback((itemId: string, itemName: string) => {
    console.log(`收集到物资: ${itemName} (${itemId})`);
  }, []);

  const handleGameEnd = useCallback(() => {
    const finalScore = calculateScore({
      scenario,
      difficulty: 'normal',
      score,
      timeRemaining,
      correctChoices,
      wrongChoices,
      knowledgePoints,
      rescuedTeammates,
      survivalTime,
      isCompleted: true,
    } as unknown as Parameters<typeof calculateScore>[0]);

    const grade = calculateGrade(finalScore.totalScore);

    setRating(grade);
    useGameStore.setState({
      isCompleted: true,
      score: finalScore.totalScore,
    });

    finishGame();
    navigate('/result');
  }, [scenario, score, timeRemaining, correctChoices, wrongChoices, knowledgePoints, rescuedTeammates, survivalTime, finishGame, navigate, setRating]);

  const handleUseItem = useCallback((itemId: string) => {
    const item = getItemById(itemId);
    if (!item) return;

    item.effects.forEach(effect => {
      if (effect.type === 'health') updateHealth(effect.value);
      if (effect.type === 'stamina') updateStamina(effect.value);
      if (effect.type === 'morale') updateMorale(effect.value);
    });

    useItem(itemId);
    setShowInventory(false);
  }, [getItemById, updateHealth, updateStamina, updateMorale, useItem]);

  const startMiniGame = useCallback(() => {
    setMiniGameState('showing');
    setPlayerSequence([]);
    const newSequence = Array.from({ length: miniGameLevel + 2 }, () => Math.floor(Math.random() * 4));
    setSequence(newSequence);
    setShowMiniGame(true);

    let index = 0;
    const showSequence = () => {
      if (index < newSequence.length) {
        setHighlightedButton(newSequence[index]);
        setTimeout(() => {
          setHighlightedButton(null);
          index++;
          setTimeout(showSequence, 300);
        }, 600);
      } else {
        setMiniGameState('playing');
      }
    };
    setTimeout(showSequence, 500);
  }, [miniGameLevel]);

  const handleMiniGameButtonClick = useCallback((buttonIndex: number) => {
    if (miniGameState !== 'playing') return;

    const newPlayerSequence = [...playerSequence, buttonIndex];
    setPlayerSequence(newPlayerSequence);

    const currentIndex = newPlayerSequence.length - 1;
    if (newPlayerSequence[currentIndex] !== sequence[currentIndex]) {
      setMiniGameState('failed');
      updateStamina(-10);
      return;
    }

    if (newPlayerSequence.length === sequence.length) {
      setMiniGameState('success');
      if (miniGameLevel >= 2) {
        fixCommunication();
      }
    }
  }, [miniGameState, playerSequence, sequence, miniGameLevel, updateStamina, fixCommunication]);

  const handleMiniGameContinue = useCallback(() => {
    if (miniGameState === 'success' && miniGameLevel < 2) {
      setMiniGameLevel(prev => prev + 1);
      setTimeout(startMiniGame, 500);
    } else {
      setShowMiniGame(false);
      setMiniGameState('idle');
      setMiniGameLevel(1);
    }
  }, [miniGameState, miniGameLevel, startMiniGame]);

  const handleEndGame = useCallback(() => {
    handleGameEnd();
  }, [handleGameEnd]);

  if (!scenario) {
    return null;
  }

  const inventoryWithDetails = inventory
    .map(inv => {
      const item = items.find(i => i.id === inv.itemId);
      return item ? { ...item, quantity: inv.quantity } : null;
    })
    .filter(Boolean);

  const buttonColors = [
    'bg-red-500 hover:bg-red-600',
    'bg-blue-500 hover:bg-blue-600',
    'bg-green-500 hover:bg-green-600',
    'bg-yellow-500 hover:bg-yellow-600',
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-950">
      <main className="max-w-6xl mx-auto px-4 pt-6 pb-24 space-y-6">
        <MapView onRoomClick={handleRoomClick} onItemCollected={handleItemCollected} />

        <Card>
          <CardHeader>
            <CardTitle>游戏操作</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Button
                variant="outline"
                leftIcon={<Lightbulb className="w-5 h-5" />}
                onClick={() => setShowHint(true)}
              >
                查看提示
              </Button>
              <Button
                variant="outline"
                leftIcon={<Backpack className="w-5 h-5" />}
                onClick={() => setShowInventory(true)}
              >
                使用物品
              </Button>
              <Button
                variant="outline"
                leftIcon={<Radio className="w-5 h-5" />}
                onClick={startMiniGame}
                disabled={communicationFixed}
                className={cn(communicationFixed && 'opacity-50 cursor-not-allowed')}
              >
                {communicationFixed ? '通讯已修复' : '修复通讯'}
              </Button>
              <Button
                variant="danger"
                leftIcon={<Flag className="w-5 h-5" />}
                onClick={handleEndGame}
              >
                结束游戏
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-center gap-2 text-sm text-gray-500 dark:text-gray-400">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-2 hover:bg-gray-100 dark:hover:bg-dark-800 rounded-lg transition-colors"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <span>提示：点击地图上的房间进行移动，有机会触发事件和问答</span>
        </div>
      </main>

      <GameNavigation />

      <EventModal
        isOpen={showEventModal}
        onClose={() => {
          setShowEventModal(false);
          setCurrentEvent(null);
          setPhase('exploration');
        }}
        event={currentEvent || undefined}
        onOptionSelect={handleEventOptionSelect}
      />

      <QuizModal
        isOpen={showQuizModal}
        onClose={() => {
          setShowQuizModal(false);
          setCurrentQuiz(null);
          setPhase('exploration');
        }}
        question={currentQuiz || undefined}
        onAnswer={handleQuizAnswer}
      />

      <Modal isOpen={showHint} onClose={() => setShowHint(false)} title="💡 提示">
        <div className="space-y-3">
          <div className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <AlertCircle className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-blue-800 dark:text-blue-400">逃生原则</p>
              <p className="text-sm text-blue-600 dark:text-blue-300">
                保持冷静，先避险再逃生，优先帮助受伤的同学。
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-green-800 dark:text-green-400">物资使用</p>
              <p className="text-sm text-green-600 dark:text-green-300">
                合理使用背包中的物资，水和药品可以恢复健康，食物可以恢复体力。
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
            <AlertCircle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-yellow-800 dark:text-yellow-400">通讯修复</p>
              <p className="text-sm text-yellow-600 dark:text-yellow-300">
                完成序列记忆小游戏可以修复通讯设备，获得额外分数。
              </p>
            </div>
          </div>
        </div>
      </Modal>

      <Modal isOpen={showInventory} onClose={() => setShowInventory(false)} title="🎒 物资背包">
        {inventoryWithDetails.length === 0 ? (
          <div className="text-center py-8">
            <Backpack className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
            <p className="text-gray-500 dark:text-gray-400">背包空空如也</p>
            <p className="text-sm text-gray-400 dark:text-gray-500">探索房间收集物资吧</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {inventoryWithDetails.map((item) => item && (
              <motion.div
                key={item.id}
                whileHover={{ scale: 1.02 }}
                className="p-3 bg-gray-50 dark:bg-dark-800 rounded-xl border border-gray-200 dark:border-dark-700"
              >
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-3xl">{item.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 dark:text-white truncate">{item.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">x{item.quantity}</p>
                  </div>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-2 line-clamp-2">{item.description}</p>
                {item.usable && (
                  <Button
                    size="sm"
                    className="w-full"
                    onClick={() => handleUseItem(item.id)}
                  >
                    使用
                  </Button>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </Modal>

      <Modal
        isOpen={showMiniGame}
        onClose={() => {
          setShowMiniGame(false);
          setMiniGameState('idle');
          setMiniGameLevel(1);
        }}
        showCloseButton={false}
        closeOnOverlayClick={false}
        title="📡 通讯修复"
      >
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            记住按钮闪烁的顺序，然后按相同顺序点击按钮
          </p>

          <div className="text-sm mb-4">
            关卡 {miniGameLevel} / 3
          </div>

          <div className="grid grid-cols-2 gap-4 max-w-xs mx-auto mb-6">
            {[0, 1, 2, 3].map((index) => (
              <motion.button
                key={index}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleMiniGameButtonClick(index)}
                disabled={miniGameState !== 'playing'}
                className={cn(
                  'aspect-square rounded-2xl transition-all duration-200',
                  buttonColors[index],
                  highlightedButton === index ? 'scale-110 ring-4 ring-white shadow-2xl' : '',
                  miniGameState !== 'playing' && 'opacity-70 cursor-not-allowed'
                )}
                animate={highlightedButton === index ? { scale: [1, 1.1, 1] } : {}}
                transition={{ duration: 0.2 }}
              />
            ))}
          </div>

          <AnimatePresence>
            {miniGameState === 'showing' && (
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-primary-600 dark:text-primary-400 font-medium"
              >
                请记住序列...
              </motion.p>
            )}
            {miniGameState === 'playing' && (
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-blue-600 dark:text-blue-400 font-medium"
              >
                请按顺序点击按钮 ({playerSequence.length}/{sequence.length})
              </motion.p>
            )}
            {miniGameState === 'success' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-3"
              >
                <div className="flex items-center justify-center gap-2 text-green-600 dark:text-green-400">
                  <CheckCircle2 className="w-6 h-6" />
                  <span className="font-bold text-lg">
                    {miniGameLevel >= 2 ? '通讯修复成功！' : '太棒了！继续下一关'}
                  </span>
                </div>
                {miniGameLevel >= 2 && (
                  <p className="text-green-600 dark:text-green-400 text-sm">获得 +50 分奖励！</p>
                )}
                <Button onClick={handleMiniGameContinue} className="mt-4">
                  {miniGameLevel >= 2 ? '完成' : '继续'}
                </Button>
              </motion.div>
            )}
            {miniGameState === 'failed' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-3"
              >
                <div className="flex items-center justify-center gap-2 text-red-600 dark:text-red-400">
                  <XCircle className="w-6 h-6" />
                  <span className="font-bold text-lg">序列错误！</span>
                </div>
                <p className="text-red-600 dark:text-red-400 text-sm">体力 -10</p>
                <div className="flex gap-3 justify-center mt-4">
                  <Button variant="outline" leftIcon={<RotateCcw className="w-4 h-4" />} onClick={startMiniGame}>
                    重试
                  </Button>
                  <Button onClick={handleMiniGameContinue}>
                    取消
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {miniGameState === 'idle' && (
            <Button onClick={startMiniGame} leftIcon={<Play className="w-4 h-4" />} className="mt-4">
              开始
            </Button>
          )}
        </div>
      </Modal>
    </div>
  );
}
