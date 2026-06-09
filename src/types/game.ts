export type ScenarioType = 'earthquake' | 'rainstorm' | 'fire';

export type Difficulty = 'easy' | 'normal' | 'hard';

export type GamePhase = 'exploration' | 'event' | 'quiz' | 'rescue' | 'result';

export type RoomType = 'safe' | 'danger' | 'unknown';

export type RatingGrade = 'S' | 'A' | 'B' | 'C' | 'D';

export interface Scenario {
  id: string;
  type: ScenarioType;
  name: string;
  description: string;
  difficulty: Difficulty;
  estimatedDuration: number;
  icon: string;
  coverImage: string;
}

export interface MapRoom {
  id: string;
  name: string;
  type: RoomType;
  isExplored: boolean;
  isCurrent: boolean;
  x: number;
  y: number;
  items: string[];
  neighbors: string[];
  dangerDescription?: string;
}

export interface ChoiceHistory {
  id: string;
  timestamp: number;
  eventId: string;
  eventTitle: string;
  selectedOption: string;
  isCorrect: boolean;
  correctOption?: string;
  explanation?: string;
  consequence: string;
  roomId: string;
  type: 'event' | 'quiz';
}

export interface QuizRecord {
  id: string;
  timestamp: number;
  questionId: string;
  question: string;
  selectedIndex: number;
  selectedAnswer: string;
  correctIndex: number;
  correctAnswer: string;
  isCorrect: boolean;
  explanation: string;
  knowledgePoint: string;
  roomId: string;
  timeTaken: number;
}

export interface CollectedItemRecord {
  scenario: ScenarioType;
  roomId: string;
  itemId: string;
  collectedAt: number;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: number;
  requirement: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface ClassRanking {
  rank: number;
  className: string;
  averageScore: number;
  playerCount: number;
  bestScore: number;
  isCurrentClass?: boolean;
}

export interface GameState {
  id: string;
  scenario: ScenarioType | null;
  difficulty: Difficulty;
  className?: string;
  score: number;
  timeRemaining: number;
  phase: GamePhase;
  isCompleted: boolean;
  currentRoomId: string;
  unlockedBadges: string[];
  choiceHistory: ChoiceHistory[];
  rating?: RatingGrade;
  survivalTime: number;
  correctChoices: number;
  wrongChoices: number;
  knowledgePoints: number;
  rescuedTeammates: number;
}
