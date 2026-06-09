import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useCallback } from 'react';
import { AlertCircle, CheckCircle2, XCircle, Clock, ArrowLeft, BookOpen, History } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import GamePageLayout from './GamePageLayout';
import Card, { CardHeader, CardContent, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import { useGameStore } from '@/store/useGameStore';
import { usePlayerStore } from '@/store/usePlayerStore';
import { cn } from '@/lib/utils';
import type { GameEvent, EventOption, ChoiceHistory } from '@/types';

const mockEvents: GameEvent[] = [
  {
    id: 'evt_001',
    scenario: 'earthquake',
    type: 'story',
    title: '发现受伤同学！',
    description: '你在走廊拐角处发现一名同学被坠落的天花板碎片砸伤了腿部，他正坐在地上痛苦地呻吟。周围还有一些摇摇欲坠的装饰物，情况有些危险。你需要立即做出决定。',
    image: '🤕',
    options: [
      {
        id: 'opt_001',
        text: '立即冲过去将同学扶到安全区域',
        isCorrect: false,
        effects: [{ type: 'health', value: -15 }],
        consequence: '你在移动过程中被掉落的碎片砸中，自己也受伤了。虽然同学被转移到了安全区域，但你的健康值下降了 15 点。正确的做法应该是先观察周围环境，确保安全后再进行救援。',
      },
      {
        id: 'opt_002',
        text: '先观察周围环境，确认安全后再救援',
        isCorrect: true,
        effects: [{ type: 'morale', value: 10 }],
        consequence: '你冷静地观察了周围环境，确认没有二次危险后，迅速将同学转移到了安全的角落。你的冷静处理提升了团队士气，精神值 +10。',
      },
      {
        id: 'opt_003',
        text: '大声呼救，等待其他人来帮忙',
        isCorrect: false,
        effects: [{ type: 'morale', value: -10 }],
        consequence: '你的呼救没有得到及时响应，同学的伤势可能加重了。在紧急情况下，应该先采取行动而不是等待。团队士气 -10。',
      },
    ],
    roomId: 'hallway',
  },
  {
    id: 'evt_002',
    scenario: 'fire',
    type: 'story',
    title: '浓烟弥漫的走廊',
    description: '你来到走廊，发现前方已经被浓烟笼罩，能见度很低。空气中弥漫着刺鼻的烟味，你能听到远处有人在咳嗽。你必须决定如何通过这段走廊。',
    image: '🌫️',
    options: [
      {
        id: 'opt_004',
        text: '用湿毛巾捂住口鼻，弯腰低姿前进',
        isCorrect: true,
        effects: [{ type: 'stamina', value: 5 }],
        consequence: '正确！浓烟会向上漂浮，贴近地面的空气相对清洁。你用湿毛巾捂住口鼻，弯腰低姿顺利通过了浓烟区域。体力 +5。',
      },
      {
        id: 'opt_005',
        text: '快速奔跑冲过浓烟区域',
        isCorrect: false,
        effects: [{ type: 'health', value: -20 }],
        consequence: '你在奔跑过程中吸入了大量有毒烟雾，剧烈咳嗽不止。健康值 -20。火灾逃生时要保持低姿态，避免吸入有毒烟雾。',
      },
      {
        id: 'opt_006',
        text: '原路返回，寻找其他路线',
        isCorrect: false,
        effects: [{ type: 'stamina', value: -10 }],
        consequence: '你原路返回浪费了宝贵的时间和体力。虽然这是一个安全的选择，但可能会延误逃生时机。体力 -10。',
      },
      {
        id: 'opt_007',
        text: '打电话报警求救',
        isCorrect: false,
        effects: [{ type: 'morale', value: -5 }],
        consequence: '电话无法接通，而且你浪费了宝贵的逃生时间。在火灾现场应该优先逃生，到达安全区域后再报警。士气 -5。',
      },
    ],
    roomId: 'hallway',
  },
  {
    id: 'evt_003',
    scenario: 'rainstorm',
    type: 'story',
    title: '水位持续上涨',
    description: '你发现校园内的积水正在快速上涨，已经没过脚踝。远处传来雷声，暴雨还在继续。你需要决定接下来的行动方向。',
    image: '🌊',
    options: [
      {
        id: 'opt_008',
        text: '前往地势较高的体育馆避难',
        isCorrect: true,
        effects: [{ type: 'morale', value: 15 }],
        consequence: '你做出了正确的选择！体育馆地势较高，空间开阔，是理想的避难场所。你的团队感到很安心，士气 +15。',
      },
      {
        id: 'opt_009',
        text: '继续在低楼层寻找物资',
        isCorrect: false,
        effects: [{ type: 'health', value: -10 }],
        consequence: '水位上涨太快，你被困在了积水区域，虽然最终脱险，但受到了惊吓和轻微感冒。健康值 -10。暴雨天气应优先前往高处避难。',
      },
      {
        id: 'opt_010',
        text: '到窗边观察情况再做决定',
        isCorrect: false,
        effects: [{ type: 'stamina', value: -15 }],
        consequence: '雷电交加，站在窗边非常危险。你被一声惊雷吓得后退了几步。浪费了时间和体力，体力 -15。',
      },
    ],
    roomId: 'hallway',
  },
];

export default function EventPage() {
  const navigate = useNavigate();
  const { scenario, currentEvent, setCurrentEvent, addScore, recordChoice, choiceHistory, currentRoom } = useGameStore();
  const { updateHealth, updateStamina, updateMorale } = usePlayerStore();
  const [event, setEvent] = useState<GameEvent | null>(null);
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(true);
  const [selectedOption, setSelectedOption] = useState<EventOption | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    const availableEvents = mockEvents.filter(e => e.scenario === scenario);
    if (availableEvents.length > 0) {
      const randomEvent = availableEvents[Math.floor(Math.random() * availableEvents.length)];
      setEvent(randomEvent);
      setDisplayedText('');
      setIsTyping(true);
      setSelectedOption(null);
      setShowResult(false);
    } else {
      setEvent(mockEvents[0]);
      setDisplayedText('');
      setIsTyping(true);
    }
  }, [scenario]);

  useEffect(() => {
    if (!event || !isTyping) return;

    let index = 0;
    const text = event.description;
    const timer = setInterval(() => {
      if (index < text.length) {
        setDisplayedText(text.slice(0, index + 1));
        index++;
      } else {
        setIsTyping(false);
        clearInterval(timer);
      }
    }, 30);

    return () => clearInterval(timer);
  }, [event, isTyping]);

  const handleSkipTyping = useCallback(() => {
    if (event) {
      setDisplayedText(event.description);
      setIsTyping(false);
    }
  }, [event]);

  const handleOptionSelect = useCallback((option: EventOption) => {
    if (showResult) return;

    setSelectedOption(option);
    setShowResult(true);

    option.effects.forEach(effect => {
      if (effect.type === 'health') updateHealth(effect.value);
      if (effect.type === 'stamina') updateStamina(effect.value);
      if (effect.type === 'morale') updateMorale(effect.value);
    });

    if (option.isCorrect) {
      addScore(20);
    }

    const correctOption = event?.options.find(o => o.isCorrect);
    const choiceRecord: ChoiceHistory = {
      id: `choice_${Date.now()}`,
      timestamp: Date.now(),
      eventId: event?.id || '',
      eventTitle: event?.title || '',
      selectedOption: option.text,
      isCorrect: option.isCorrect || false,
      correctOption: correctOption?.text,
      explanation: option.consequence,
      consequence: option.consequence,
      roomId: currentRoom?.id || '',
      type: 'event',
    };
    recordChoice(choiceRecord);
  }, [showResult, event, currentRoom, updateHealth, updateStamina, updateMorale, addScore, recordChoice]);

  const handleContinue = useCallback(() => {
    const availableEvents = mockEvents.filter(e => e.scenario === scenario && e.id !== event?.id);
    if (availableEvents.length > 0) {
      const randomEvent = availableEvents[Math.floor(Math.random() * availableEvents.length)];
      setEvent(randomEvent);
      setDisplayedText('');
      setIsTyping(true);
      setSelectedOption(null);
      setShowResult(false);
    } else {
      navigate('/game/map');
    }
  }, [scenario, event, navigate]);

  const handleBackToMap = useCallback(() => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/game');
    }
  }, [navigate]);

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  if (!event) {
    return (
      <GamePageLayout title="事件" className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">加载事件中...</p>
        </div>
      </GamePageLayout>
    );
  }

  return (
    <GamePageLayout title="突发事件" className="space-y-6">
      <div className="flex justify-end">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowHistory(true)}
          leftIcon={<History className="w-4 h-4" />}
        >
          选择历史 ({choiceHistory.filter(c => c.type === 'event').length})
        </Button>
      </div>

      <Card className="overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-primary-500 to-primary-600 text-white">
          <CardTitle className="flex items-center gap-3">
            <span className="text-4xl">{event.image}</span>
            <div>
              <h2 className="text-xl">{event.title}</h2>
              <p className="text-sm opacity-80 flex items-center gap-2 mt-1">
                <Clock className="w-4 h-4" />
                {formatTime(Date.now())}
              </p>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="prose dark:prose-invert max-w-none mb-6">
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-lg">
              {displayedText}
              {isTyping && <span className="inline-block w-2 h-5 bg-primary-500 ml-1 animate-pulse" />}
            </p>
            {isTyping && (
              <button
                onClick={handleSkipTyping}
                className="text-sm text-primary-500 hover:text-primary-600 mt-2"
              >
                点击跳过
              </button>
            )}
          </div>

          {!isTyping && (
            <AnimatePresence mode="wait">
              {!showResult ? (
                <motion.div
                  key="options"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-3"
                >
                  <h4 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-primary-500" />
                    你的选择：
                  </h4>
                  {event.options.map((option, index) => (
                    <motion.button
                      key={option.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      onClick={() => handleOptionSelect(option)}
                      className="w-full text-left p-4 rounded-xl border-2 border-gray-200 dark:border-dark-700 hover:border-primary-400 dark:hover:border-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all group"
                    >
                      <div className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 flex items-center justify-center font-bold group-hover:bg-primary-500 group-hover:text-white transition-colors">
                          {String.fromCharCode(65 + index)}
                        </span>
                        <span className="text-gray-900 dark:text-white font-medium">
                          {option.text}
                        </span>
                      </div>
                    </motion.button>
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <div className={cn(
                    'p-4 rounded-xl',
                    selectedOption?.isCorrect
                      ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800'
                      : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
                  )}>
                    <div className="flex items-start gap-3">
                      {selectedOption?.isCorrect ? (
                        <CheckCircle2 className="w-6 h-6 text-green-500 flex-shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
                      )}
                      <div>
                        <h4 className={cn(
                          'font-bold text-lg mb-2',
                          selectedOption?.isCorrect
                            ? 'text-green-700 dark:text-green-400'
                            : 'text-red-700 dark:text-red-400'
                        )}>
                          {selectedOption?.isCorrect ? '正确！' : '错误！'}
                        </h4>
                        <p className={cn(
                          'text-sm',
                          selectedOption?.isCorrect
                            ? 'text-green-600 dark:text-green-300'
                            : 'text-red-600 dark:text-red-300'
                        )}>
                          你的选择：{selectedOption?.text}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-50 dark:bg-dark-800 rounded-xl">
                    <h5 className="font-semibold text-gray-900 dark:text-white mb-2">结果说明：</h5>
                    <p className="text-gray-700 dark:text-gray-300">{selectedOption?.consequence}</p>
                  </div>

                  {selectedOption?.effects && selectedOption.effects.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {selectedOption.effects.map((effect, index) => {
                        const labels: Record<string, string> = {
                          health: '健康',
                          stamina: '体力',
                          morale: '精神',
                          score: '得分',
                        };
                        return (
                          <span
                            key={index}
                            className={cn(
                              'px-3 py-1 rounded-full text-sm font-medium',
                              effect.value > 0
                                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                            )}
                          >
                            {labels[effect.type] || effect.type} {effect.value > 0 ? '+' : ''}{effect.value}
                          </span>
                        );
                      })}
                      {selectedOption?.isCorrect && (
                        <span className="px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">
                          得分 +20
                        </span>
                      )}
                    </div>
                  )}

                  <div className="flex gap-3 pt-2">
                    <Button
                      variant="outline"
                      leftIcon={<ArrowLeft className="w-4 h-4" />}
                      onClick={handleBackToMap}
                      className="flex-1"
                    >
                      返回地图
                    </Button>
                    <Button
                      onClick={handleContinue}
                      className="flex-1"
                    >
                      继续事件
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </CardContent>
      </Card>

      <Modal
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
        title="选择历史记录"
        className="max-w-2xl"
      >
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {choiceHistory.filter(c => c.type === 'event').length === 0 ? (
            <div className="text-center py-8">
              <History className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400">暂无选择记录</p>
            </div>
          ) : (
            choiceHistory.filter(c => c.type === 'event').slice().reverse().map((record, index) => (
              <motion.div
                key={record.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={cn(
                  'p-4 rounded-xl border',
                  record.isCorrect
                    ? 'bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800'
                    : 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800'
                )}
              >
                <div className="flex items-start gap-3">
                  {record.isCorrect ? (
                    <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h5 className="font-semibold text-gray-900 dark:text-white truncate">
                        {record.eventTitle}
                      </h5>
                      <span className="text-xs text-gray-500 dark:text-gray-400 flex-shrink-0">
                        {formatTime(record.timestamp)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      你的选择：{record.selectedOption}
                    </p>
                    {!record.isCorrect && record.correctOption && (
                      <p className="text-sm text-green-600 dark:text-green-400">
                        正确答案：{record.correctOption}
                      </p>
                    )}
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 line-clamp-2">
                      {record.consequence}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </Modal>
    </GamePageLayout>
  );
}
