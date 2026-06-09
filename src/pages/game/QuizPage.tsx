import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useCallback, useRef } from 'react';
import { AlertCircle, CheckCircle2, XCircle, Clock, ArrowLeft, BookOpen, History, Lightbulb, Timer } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import GamePageLayout from './GamePageLayout';
import Card, { CardHeader, CardContent, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import ProgressBar from '@/components/ui/ProgressBar';
import { useGameStore } from '@/store/useGameStore';
import { usePlayerStore } from '@/store/usePlayerStore';
import { useDataStore } from '@/store/useDataStore';
import { cn } from '@/lib/utils';
import type { QuizQuestion, QuizRecord } from '@/types';

export default function QuizPage() {
  const navigate = useNavigate();
  const { scenario, addScore, recordQuiz, quizRecords, currentRoom } = useGameStore();
  const { updateHealth } = usePlayerStore();
  const { getRandomQuestion } = useDataStore();
  const [question, setQuestion] = useState<QuizQuestion | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [showHistory, setShowHistory] = useState(false);
  const [questionStartTime, setQuestionStartTime] = useState<number>(0);
  const timerRef = useRef<number | null>(null);

  const loadNewQuestion = useCallback(() => {
    if (!scenario) return;
    const newQuestion = getRandomQuestion(scenario);
    if (newQuestion) {
      setQuestion(newQuestion);
      setSelectedIndex(null);
      setShowResult(false);
      setTimeLeft(newQuestion.timeLimit || 30);
      setQuestionStartTime(Date.now());
    }
  }, [scenario, getRandomQuestion]);

  useEffect(() => {
    loadNewQuestion();
  }, [loadNewQuestion]);

  useEffect(() => {
    if (showResult || !question) return;

    timerRef.current = window.setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          handleAnswer(-1);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [showResult, question]);

  const handleAnswer = useCallback((index: number) => {
    if (showResult || !question) return;

    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    const isCorrect = index === question.correctIndex;
    const timeTaken = Date.now() - questionStartTime;

    setSelectedIndex(index);
    setShowResult(true);

    if (isCorrect) {
      addScore(question.scoreReward || 10);
    } else {
      updateHealth(-(question.healthPenalty || 10));
    }

    const quizRecord: QuizRecord = {
      id: `quiz_${Date.now()}`,
      timestamp: Date.now(),
      questionId: question.id,
      question: question.question,
      selectedIndex: index,
      selectedAnswer: index >= 0 ? question.options[index] : '超时未作答',
      correctIndex: question.correctIndex,
      correctAnswer: question.options[question.correctIndex],
      isCorrect,
      explanation: question.explanation,
      knowledgePoint: question.knowledgePoint,
      roomId: currentRoom?.id || '',
      timeTaken,
    };
    recordQuiz(quizRecord);
  }, [showResult, question, questionStartTime, currentRoom, addScore, updateHealth, recordQuiz]);

  const handleContinue = useCallback(() => {
    loadNewQuestion();
  }, [loadNewQuestion]);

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

  const formatTimeTaken = (ms: number) => {
    return `${(ms / 1000).toFixed(1)} 秒`;
  };

  const getDifficultyLabel = (difficulty: string) => {
    const labels: Record<string, string> = {
      easy: '简单',
      normal: '普通',
      hard: '困难',
    };
    return labels[difficulty] || difficulty;
  };

  const getDifficultyColor = (difficulty: string) => {
    const colors: Record<string, string> = {
      easy: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
      normal: 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400',
      hard: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
    };
    return colors[difficulty] || colors.normal;
  };

  if (!question) {
    return (
      <GamePageLayout title="知识问答" className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">加载题目中...</p>
        </div>
      </GamePageLayout>
    );
  }

  const correctPercentage = quizRecords.length > 0
    ? Math.round((quizRecords.filter(r => r.isCorrect).length / quizRecords.length) * 100)
    : 0;

  return (
    <GamePageLayout title="知识问答" className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm">
            <CheckCircle2 className="w-4 h-4 text-green-500" />
            <span className="text-gray-600 dark:text-gray-400">
              正确: {quizRecords.filter(r => r.isCorrect).length}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <XCircle className="w-4 h-4 text-red-500" />
            <span className="text-gray-600 dark:text-gray-400">
              错误: {quizRecords.filter(r => !r.isCorrect).length}
            </span>
          </div>
          {quizRecords.length > 0 && (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-600 dark:text-gray-400">
                正确率: {correctPercentage}%
              </span>
            </div>
          )}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowHistory(true)}
          leftIcon={<History className="w-4 h-4" />}
        >
          答题记录 ({quizRecords.length})
        </Button>
      </div>

      <Card className="overflow-hidden">
        <CardHeader className={cn(
          'text-white',
          timeLeft <= 10
            ? 'bg-gradient-to-r from-red-500 to-red-600'
            : 'bg-gradient-to-r from-blue-500 to-blue-600'
        )}>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-3">
              <BookOpen className="w-6 h-6" />
              <div>
                <h2 className="text-lg">知识问答</h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className={cn(
                    'px-2 py-0.5 text-xs rounded-full',
                    getDifficultyColor(question.difficulty)
                  )}>
                    {getDifficultyLabel(question.difficulty)}
                  </span>
                  <span className="text-sm opacity-80">
                    +{question.scoreReward} 分 / -{question.healthPenalty} 健康
                  </span>
                </div>
              </div>
            </CardTitle>
            <div className="flex items-center gap-2">
              <Timer className={cn('w-5 h-5', timeLeft <= 10 && 'animate-pulse')} />
              <span className="text-2xl font-bold tabular-nums">{timeLeft}s</span>
            </div>
          </div>
          <div className="mt-3">
            <ProgressBar
              value={timeLeft}
              max={question.timeLimit || 30}
              size="sm"
              color={timeLeft <= 10 ? 'danger' : 'success'}
            />
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="mb-6">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white leading-relaxed">
              {question.question}
            </h3>
          </div>

          <AnimatePresence mode="wait">
            {!showResult ? (
              <motion.div
                key="options"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-3"
              >
                {question.options.map((option, index) => (
                  <motion.button
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    onClick={() => handleAnswer(index)}
                    className="w-full text-left p-4 rounded-xl border-2 border-gray-200 dark:border-dark-700 hover:border-blue-400 dark:hover:border-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all group"
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold group-hover:bg-blue-500 group-hover:text-white transition-colors">
                        {String.fromCharCode(65 + index)}
                      </span>
                      <span className="text-gray-900 dark:text-white font-medium">
                        {option}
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
                  selectedIndex === question.correctIndex
                    ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800'
                    : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
                )}>
                  <div className="flex items-start gap-3">
                    {selectedIndex === question.correctIndex ? (
                      <CheckCircle2 className="w-6 h-6 text-green-500 flex-shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
                    )}
                    <div>
                      <h4 className={cn(
                        'font-bold text-lg mb-2',
                        selectedIndex === question.correctIndex
                          ? 'text-green-700 dark:text-green-400'
                          : 'text-red-700 dark:text-red-400'
                      )}>
                        {selectedIndex === question.correctIndex ? '回答正确！' : selectedIndex === -1 ? '超时未作答！' : '回答错误！'}
                      </h4>
                      <p className={cn(
                        'text-sm',
                        selectedIndex === question.correctIndex
                          ? 'text-green-600 dark:text-green-300'
                          : 'text-red-600 dark:text-red-300'
                      )}>
                        你的答案：{selectedIndex >= 0 ? `${String.fromCharCode(65 + selectedIndex)}. ${question.options[selectedIndex]}` : '未作答'}
                      </p>
                    </div>
                  </div>
                </div>

                {selectedIndex !== question.correctIndex && (
                  <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-green-700 dark:text-green-400">
                          正确答案：{String.fromCharCode(65 + question.correctIndex)}. {question.options[question.correctIndex]}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                  <div className="flex items-start gap-3">
                    <Lightbulb className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-blue-700 dark:text-blue-400 mb-2">答案解析</p>
                      <p className="text-blue-600 dark:text-blue-300 text-sm">{question.explanation}</p>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
                  <div className="flex items-start gap-3">
                    <BookOpen className="w-5 h-5 text-purple-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-purple-700 dark:text-purple-400 mb-2">知识点</p>
                      <p className="text-purple-600 dark:text-purple-300 text-sm">{question.knowledgePoint}</p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {selectedIndex === question.correctIndex ? (
                    <span className="px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                      得分 +{question.scoreReward}
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">
                      健康 -{question.healthPenalty}
                    </span>
                  )}
                  <span className="px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                    用时 {formatTimeTaken(Date.now() - questionStartTime)}
                  </span>
                </div>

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
                    下一题
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>

      <Modal
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
        title="答题记录"
        className="max-w-2xl"
      >
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {quizRecords.length === 0 ? (
            <div className="text-center py-8">
              <History className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400">暂无答题记录</p>
            </div>
          ) : (
            quizRecords.slice().reverse().map((record, index) => (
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
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs text-gray-500 dark:text-gray-400 flex-shrink-0">
                        {formatTime(record.timestamp)}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400 flex-shrink-0">
                        用时 {formatTimeTaken(record.timeTaken)}
                      </span>
                    </div>
                    <h5 className="font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2">
                      {record.question}
                    </h5>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                      你的答案：{record.selectedAnswer}
                    </p>
                    {!record.isCorrect && (
                      <p className="text-sm text-green-600 dark:text-green-400 mb-1">
                        正确答案：{record.correctAnswer}
                      </p>
                    )}
                    <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        💡 {record.knowledgePoint}
                      </p>
                    </div>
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
