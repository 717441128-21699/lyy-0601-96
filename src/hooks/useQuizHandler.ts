import { useCallback } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { usePlayerStore } from '@/store/usePlayerStore';
import type { QuizQuestion, QuizRecord } from '@/types';

export interface HandleAnswerResult {
  isCorrect: boolean;
  quizRecord: QuizRecord;
}

export function useQuizHandler() {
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

  const handleAnswer = useCallback(
    (
      question: QuizQuestion,
      selectedIndex: number,
      timeTaken: number
    ): HandleAnswerResult => {
      const isCorrect = selectedIndex === question.correctIndex;

      const quizRecord: QuizRecord = {
        id: `quiz_${Date.now()}`,
        timestamp: Date.now(),
        questionId: question.id,
        question: question.question,
        selectedIndex,
        selectedAnswer:
          selectedIndex >= 0
            ? question.options[selectedIndex]
            : '超时未作答',
        correctIndex: question.correctIndex,
        correctAnswer: question.options[question.correctIndex],
        isCorrect,
        explanation: question.explanation,
        knowledgePoint: question.knowledgePoint,
        roomId: currentRoom?.id || '',
        timeTaken,
      };

      completeQuiz(isCorrect, question.id, selectedIndex, timeTaken);
      recordQuiz(quizRecord);

      if (isCorrect) {
        addScore(question.scoreReward || 10);
        addKnowledgePoint();
        incrementConsecutiveCorrect();
      } else {
        updateHealth(-(question.healthPenalty || 10));
        resetConsecutiveCorrect();
      }

      checkAndUnlockBadges();

      return { isCorrect, quizRecord };
    },
    [
      completeQuiz,
      recordQuiz,
      currentRoom,
      addScore,
      addKnowledgePoint,
      incrementConsecutiveCorrect,
      resetConsecutiveCorrect,
      checkAndUnlockBadges,
      updateHealth,
    ]
  );

  return { handleAnswer };
}
