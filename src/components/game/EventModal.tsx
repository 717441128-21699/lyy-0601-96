import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle, XCircle, Clock, Zap } from 'lucide-react';
import { useState, useEffect } from 'react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import ProgressBar from '@/components/ui/ProgressBar';
import { cn } from '@/lib/utils';
import type { GameEvent, EventOption } from '@/types';

interface EventModalProps {
  isOpen: boolean;
  onClose: () => void;
  event?: GameEvent;
  onOptionSelect: (option: EventOption) => void;
}

const mockEvents: GameEvent[] = [
  {
    id: 'quake_1',
    scenario: 'earthquake',
    type: 'story',
    title: '地震来袭！',
    description: '教室的灯剧烈摇晃，天花板上的灰尘簌簌落下。同学们惊慌失措，你必须立即做出决定！',
    image: '🌋',
    options: [
      {
        id: 'opt1',
        text: '立即躲到课桌下，双手护住头部',
        isCorrect: true,
        effects: [{ type: 'health', value: 0 }],
        consequence: '正确！地震发生时应立即躲避在坚固的家具下，保护好头部。',
      },
      {
        id: 'opt2',
        text: '立刻冲出教室，往楼梯口跑',
        isCorrect: false,
        effects: [{ type: 'health', value: -20 }],
        consequence: '错误！地震时乱跑可能会被坠落物砸伤，应先躲避等待震动减弱。',
      },
      {
        id: 'opt3',
        text: '站在教室中央观察情况',
        isCorrect: false,
        effects: [{ type: 'health', value: -15 }],
        consequence: '错误！站在空旷处没有掩护，容易被坠落物击中。',
      },
    ],
    correctOptionId: 'opt1',
    timeLimit: 30,
  },
  {
    id: 'fire_1',
    scenario: 'fire',
    type: 'story',
    title: '火灾警报！',
    description: '走廊里传来浓烟和刺鼻的气味，火警铃声大作。你看到门口有烟雾蔓延进来。',
    image: '🔥',
    options: [
      {
        id: 'opt1',
        text: '用湿毛巾捂住口鼻，弯腰低姿前进',
        isCorrect: true,
        effects: [{ type: 'health', value: 0 }],
        consequence: '正确！火灾时烟雾向上漂浮，弯腰低姿可以减少吸入有毒烟雾。',
      },
      {
        id: 'opt2',
        text: '打开窗户大声呼救',
        isCorrect: false,
        effects: [{ type: 'health', value: -10 }],
        consequence: '错误！打开窗户会让更多烟雾涌入，应先判断火势再决定。',
      },
      {
        id: 'opt3',
        text: '乘电梯快速逃离',
        isCorrect: false,
        effects: [{ type: 'health', value: -30 }],
        consequence: '错误！火灾时电梯可能断电或失控，绝对不能乘坐电梯！',
      },
    ],
    correctOptionId: 'opt1',
    timeLimit: 30,
  },
  {
    id: 'rain_1',
    scenario: 'rainstorm',
    type: 'story',
    title: '暴雨红色预警！',
    description: '窗外暴雨如注，水位在快速上涨。广播通知学校可能发生内涝，需要紧急转移。',
    image: '🌧️',
    options: [
      {
        id: 'opt1',
        text: '收拾好应急物资，往地势较高的体育馆转移',
        isCorrect: true,
        effects: [{ type: 'morale', value: 10 }],
        consequence: '正确！暴雨内涝时应往地势较高的地方转移，体育馆是理想的避难场所。',
      },
      {
        id: 'opt2',
        text: '在教室等待救援',
        isCorrect: false,
        effects: [{ type: 'stamina', value: -15 }],
        consequence: '错误！教室可能进水，应主动转移到安全区域。',
      },
      {
        id: 'opt3',
        text: '冒雨冲回家',
        isCorrect: false,
        effects: [{ type: 'health', value: -25 }],
        consequence: '错误！暴雨天气外出非常危险，可能遭遇溺水或触电事故。',
      },
    ],
    correctOptionId: 'opt1',
    timeLimit: 30,
  },
];

export default function EventModal({ isOpen, onClose, event, onOptionSelect }: EventModalProps) {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);

  const displayEvent = event || mockEvents[0];

  useEffect(() => {
    if (isOpen && displayEvent?.timeLimit) {
      setTimeLeft(displayEvent.timeLimit);
      setSelectedOption(null);
      setShowResult(false);
    }
  }, [isOpen, displayEvent]);

  useEffect(() => {
    if (!isOpen || showResult || !displayEvent?.timeLimit) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, showResult, displayEvent]);

  const handleOptionClick = (option: EventOption) => {
    if (selectedOption) return;
    setSelectedOption(option.id);
    setShowResult(true);
  };

  const handleContinue = () => {
    const option = displayEvent.options.find(o => o.id === selectedOption);
    if (option) {
      onOptionSelect(option);
    }
    onClose();
  };

  const getOptionStyle = (option: EventOption) => {
    if (!showResult) {
      return 'border-gray-200 dark:border-dark-600 hover:border-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20';
    }
    if (option.isCorrect) {
      return 'border-green-500 bg-green-50 dark:bg-green-900/20';
    }
    if (option.id === selectedOption && !option.isCorrect) {
      return 'border-red-500 bg-red-50 dark:bg-red-900/20';
    }
    return 'border-gray-200 dark:border-dark-600 opacity-50';
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} showCloseButton={false} closeOnOverlayClick={false}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
          className="text-6xl mb-4"
        >
          {displayEvent.image}
        </motion.div>

        <div className="flex items-center justify-center gap-2 mb-2">
          <AlertTriangle className="w-5 h-5 text-yellow-500" />
          <span className="text-sm font-medium text-yellow-600 dark:text-yellow-400">紧急事件</span>
        </div>

        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          {displayEvent.title}
        </h2>

        <p className="text-gray-600 dark:text-gray-400 mb-6">
          {displayEvent.description}
        </p>

        {displayEvent.timeLimit && (
          <div className="mb-6">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Clock className={cn('w-4 h-4', timeLeft <= 10 ? 'text-red-500 animate-pulse' : 'text-gray-400')} />
              <span className={cn('text-sm font-semibold', timeLeft <= 10 ? 'text-red-500' : 'text-gray-600 dark:text-gray-400')}>
                剩余时间: {timeLeft}秒
              </span>
            </div>
            <ProgressBar
              value={timeLeft}
              max={displayEvent.timeLimit}
              color={timeLeft <= 10 ? 'danger' : timeLeft <= 20 ? 'warning' : 'primary'}
              size="sm"
            />
          </div>
        )}

        <div className="space-y-3 mb-6">
          {displayEvent.options.map((option, index) => (
            <motion.button
              key={option.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => handleOptionClick(option)}
              disabled={showResult}
              className={cn(
                'w-full p-4 rounded-xl border-2 text-left transition-all duration-300',
                'flex items-start gap-3',
                getOptionStyle(option),
                !showResult && 'cursor-pointer hover:shadow-md'
              )}
            >
              <span className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-100 dark:bg-dark-700 flex items-center justify-center font-bold text-gray-600 dark:text-gray-400">
                {String.fromCharCode(65 + index)}
              </span>
              <div className="flex-1">
                <p className="font-medium text-gray-900 dark:text-white">{option.text}</p>
                {showResult && option.id === selectedOption && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className={cn(
                      'mt-2 p-3 rounded-lg text-sm',
                      option.isCorrect
                        ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                        : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                    )}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      {option.isCorrect ? (
                        <CheckCircle className="w-4 h-4" />
                      ) : (
                        <XCircle className="w-4 h-4" />
                      )}
                      <span className="font-semibold">{option.isCorrect ? '正确！' : '错误！'}</span>
                    </div>
                    <p>{option.consequence}</p>
                    {option.effects.map((effect, i) => (
                      effect.value !== 0 && (
                        <div key={i} className="flex items-center gap-1 mt-2 text-xs">
                          <Zap className={cn('w-3 h-3', effect.value > 0 ? 'text-green-500' : 'text-red-500')} />
                          <span>
                            {effect.type === 'health' && '健康'}
                            {effect.type === 'stamina' && '体力'}
                            {effect.type === 'morale' && '士气'}
                            {effect.value > 0 ? ' +' : ' '}{effect.value}
                          </span>
                        </div>
                      )
                    ))}
                  </motion.div>
                )}
                {showResult && option.isCorrect && option.id !== selectedOption && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-2 text-xs text-green-600 dark:text-green-400 flex items-center gap-1"
                  >
                    <CheckCircle className="w-3 h-3" />
                    这是正确答案
                  </motion.div>
                )}
              </div>
            </motion.button>
          ))}
        </div>

        {showResult && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Button onClick={handleContinue} className="w-full" size="lg">
              继续
            </Button>
          </motion.div>
        )}
      </motion.div>
    </Modal>
  );
}
