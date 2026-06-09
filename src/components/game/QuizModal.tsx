import { motion } from 'framer-motion';
import { Brain, CheckCircle, XCircle, Clock, Trophy, BookOpen, Lightbulb, Heart } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import ProgressBar from '@/components/ui/ProgressBar';
import { cn } from '@/lib/utils';
import { useGameStore } from '@/store/useGameStore';
import { usePlayerStore } from '@/store/usePlayerStore';
import type { QuizQuestion, QuizRecord } from '@/types';

interface QuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  question?: QuizQuestion;
  onAnswer: (selectedIndex: number, isCorrect: boolean) => void;
}

export default function QuizModal({ isOpen, onClose, question, onAnswer }: QuizModalProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const startTimeRef = useRef<number>(0);

  const {
    completeQuiz,
    recordQuiz,
    currentRoom,
    addScore,
    addKnowledgePoint,
    incrementConsecutiveCorrect,
    resetConsecutiveCorrect,
    checkAndUnlockBadges,
  } = useGameStore();
  const { updateHealth } = usePlayerStore();

  const displayQuestion: QuizQuestion = question || {
    id: 'q1',
    scenario: 'earthquake',
    difficulty: 'normal',
    question: '地震发生时，以下哪种做法是正确的？',
    options: [
      '立刻冲出教室往楼下跑',
      '躲在坚固的课桌下，双手护住头部',
      '站在窗户边观察情况',
      '乘坐电梯快速撤离',
    ],
    correctIndex: 1,
    explanation: '地震发生时应立即躲避在坚固的家具下，保护好头部，等待震动减弱后再有序撤离。千万不能乘坐电梯。',
    knowledgePoint: '地震避险原则',
    timeLimit: 30,
    scoreReward: 10,
    healthPenalty: 10,
    category: 'knowledge',
  };

  useEffect(() => {
    if (isOpen) {
      setTimeLeft(displayQuestion.timeLimit);
      setSelectedIndex(null);
      setShowResult(false);
      startTimeRef.current = Date.now();
    }
  }, [isOpen, displayQuestion]);

  useEffect(() => {
    if (!isOpen || showResult) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setShowResult(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, showResult]);

  const handleOptionClick = (index: number) => {
    if (selectedIndex !== null) return;
    setSelectedIndex(index);
    setShowResult(true);
  };

  const handleContinue = () => {
    const isCorrect = selectedIndex === displayQuestion.correctIndex;
    const timeTaken = Math.round((Date.now() - startTimeRef.current) / 1000);

    const quizRecord: QuizRecord = {
      id: `quiz_${Date.now()}`,
      timestamp: Date.now(),
      questionId: displayQuestion.id,
      question: displayQuestion.question,
      selectedIndex: selectedIndex ?? -1,
      selectedAnswer: selectedIndex !== null ? displayQuestion.options[selectedIndex] : '未作答',
      correctIndex: displayQuestion.correctIndex,
      correctAnswer: displayQuestion.options[displayQuestion.correctIndex],
      isCorrect,
      explanation: displayQuestion.explanation,
      knowledgePoint: displayQuestion.knowledgePoint,
      roomId: currentRoom?.id || '',
      timeTaken,
    };

    completeQuiz(isCorrect, displayQuestion.id, selectedIndex ?? -1, timeTaken);
    recordQuiz(quizRecord);

    if (isCorrect) {
      addScore(displayQuestion.scoreReward || 10);
      addKnowledgePoint();
      incrementConsecutiveCorrect();
    } else {
      updateHealth(-(displayQuestion.healthPenalty || 10));
      resetConsecutiveCorrect();
    }

    checkAndUnlockBadges();

    onAnswer(selectedIndex ?? -1, isCorrect);
    onClose();
  };

  const getOptionStyle = (index: number) => {
    if (!showResult) {
      return 'border-gray-200 dark:border-dark-600 hover:border-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20';
    }
    if (index === displayQuestion.correctIndex) {
      return 'border-green-500 bg-green-50 dark:bg-green-900/20';
    }
    if (index === selectedIndex && index !== displayQuestion.correctIndex) {
      return 'border-red-500 bg-red-50 dark:bg-red-900/20';
    }
    return 'border-gray-200 dark:border-dark-600 opacity-50';
  };

  const isCorrect = selectedIndex === displayQuestion.correctIndex;

  return (
    <Modal isOpen={isOpen} onClose={onClose} showCloseButton={false} closeOnOverlayClick={false}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="text-center mb-6">
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-full mb-4"
          >
            <Brain className="w-8 h-8 text-primary-600 dark:text-primary-400" />
          </motion.div>

          <div className="flex items-center justify-center gap-2 mb-2">
            <BookOpen className="w-4 h-4 text-primary-500" />
            <span className="text-sm font-medium text-primary-600 dark:text-primary-400">知识问答</span>
          </div>

          <div className="flex items-center justify-center gap-2 mb-4">
            <span className={cn(
              'px-2 py-0.5 text-xs rounded-full capitalize',
              displayQuestion.difficulty === 'easy' && 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
              displayQuestion.difficulty === 'normal' && 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400',
              displayQuestion.difficulty === 'hard' && 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
            )}>
              {displayQuestion.difficulty === 'easy' ? '简单' : displayQuestion.difficulty === 'normal' ? '普通' : '困难'}
            </span>
            <span className="px-2 py-0.5 text-xs bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400 rounded-full">
              {displayQuestion.category === 'knowledge' ? '知识' : displayQuestion.category === 'decision' ? '决策' : '协作'}
            </span>
          </div>
        </div>

        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Clock className={cn('w-4 h-4', timeLeft <= 10 ? 'text-red-500 animate-pulse' : 'text-gray-400')} />
              <span className={cn('text-sm font-semibold', timeLeft <= 10 ? 'text-red-500' : 'text-gray-600 dark:text-gray-400')}>
                {timeLeft}秒
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-yellow-500" />
              <span className="text-sm font-semibold text-yellow-600 dark:text-yellow-400">
                +{displayQuestion.scoreReward}分
              </span>
            </div>
          </div>
          <ProgressBar
            value={timeLeft}
            max={displayQuestion.timeLimit}
            color={timeLeft <= 10 ? 'danger' : timeLeft <= 20 ? 'warning' : 'primary'}
            size="sm"
          />
        </div>

        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 text-center">
          {displayQuestion.question}
        </h2>

        <div className="space-y-3 mb-6">
          {displayQuestion.options.map((option, index) => (
            <motion.button
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => handleOptionClick(index)}
              disabled={showResult}
              className={cn(
                'w-full p-4 rounded-xl border-2 text-left transition-all duration-300',
                'flex items-start gap-3',
                getOptionStyle(index),
                !showResult && 'cursor-pointer hover:shadow-md'
              )}
            >
              <span className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-100 dark:bg-dark-700 flex items-center justify-center font-bold text-gray-600 dark:text-gray-400">
                {String.fromCharCode(65 + index)}
              </span>
              <div className="flex-1">
                <p className="font-medium text-gray-900 dark:text-white">{option}</p>
                {showResult && index === selectedIndex && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className={cn(
                      'mt-3 p-4 rounded-lg',
                      isCorrect
                        ? 'bg-green-100 dark:bg-green-900/30'
                        : 'bg-red-100 dark:bg-red-900/30'
                    )}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      {isCorrect ? (
                        <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                      )}
                      <span className={cn(
                        'font-bold',
                        isCorrect
                          ? 'text-green-700 dark:text-green-400'
                          : 'text-red-700 dark:text-red-400'
                      )}>
                        {isCorrect ? '回答正确！' : '回答错误'}
                      </span>
                    </div>
                    <div className="flex items-start gap-2 text-sm">
                      <Lightbulb className="w-4 h-4 text-yellow-500 flex-shrink-0 mt-0.5" />
                      <p className={cn(
                        isCorrect
                          ? 'text-green-700 dark:text-green-400'
                          : 'text-red-700 dark:text-red-400'
                      )}>
                        {displayQuestion.explanation}
                      </p>
                    </div>
                    <div className="mt-3 pt-3 border-t border-current/20 text-xs flex items-center gap-3 flex-wrap">
                      <span className={cn(
                        'flex items-center gap-1 font-medium',
                        isCorrect ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                      )}>
                        {isCorrect ? (
                          <><Trophy className="w-3 h-3" /> +{displayQuestion.scoreReward}分</>
                        ) : (
                          <><Heart className="w-3 h-3" /> -{displayQuestion.healthPenalty}健康</>
                        )}
                      </span>
                      <span className="flex items-center gap-1 text-gray-500 dark:text-gray-400">
                        <Brain className="w-3 h-3" />
                        知识点: {displayQuestion.knowledgePoint}
                      </span>
                    </div>
                  </motion.div>
                )}
                {showResult && index === displayQuestion.correctIndex && index !== selectedIndex && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-2 text-xs text-green-600 dark:text-green-400 flex items-center gap-1"
                  >
                    <CheckCircle className="w-3 h-3" />
                    正确答案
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
