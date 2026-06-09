import type { ScenarioType } from './game';
import type { ItemEffect } from './inventory';

export type EventType = 'story' | 'random' | 'teammate' | 'quiz' | 'minigame';

export type QuizDifficulty = 'easy' | 'normal' | 'hard';

export interface EventOption {
  id: string;
  text: string;
  isCorrect?: boolean;
  requiredItem?: string;
  requiredItemQuantity?: number;
  effects: ItemEffect[];
  consequence: string;
  nextEventId?: string;
  triggersQuiz?: boolean;
  knowledgePoint?: string;
}

export interface GameEvent {
  id: string;
  scenario: ScenarioType;
  type: EventType;
  title: string;
  description: string;
  image: string;
  options: EventOption[];
  correctOptionId?: string;
  timeLimit?: number;
  triggerCondition?: string;
  roomId?: string;
  weight?: number;
}

export interface QuizQuestion {
  id: string;
  scenario: ScenarioType;
  difficulty: QuizDifficulty;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  knowledgePoint: string;
  timeLimit: number;
  scoreReward: number;
  healthPenalty: number;
  category: 'knowledge' | 'decision' | 'teamwork';
}

export interface QuizResult {
  questionId: string;
  selectedIndex: number;
  isCorrect: boolean;
  timeTaken: number;
  scoreEarned: number;
  healthLost: number;
}

export interface CommunicationPuzzle {
  id: string;
  sequenceLength: number;
  sequence: number[];
  timeLimit: number;
  staminaPenalty: number;
  successReward: number;
}
