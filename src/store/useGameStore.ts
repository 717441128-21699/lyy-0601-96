import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  ScenarioType,
  Difficulty,
  GamePhase,
  MapRoom,
  ChoiceHistory,
  GameEvent,
  QuizQuestion,
  RatingGrade,
} from '@/types';

interface GameState {
  scenario: ScenarioType | null;
  difficulty: Difficulty;
  className: string | null;
  score: number;
  timeRemaining: number;
  phase: GamePhase;
  currentRoom: MapRoom | null;
  isCompleted: boolean;
  unlockedBadges: string[];
  choiceHistory: ChoiceHistory[];
  currentEvent: GameEvent | null;
  currentQuiz: QuizQuestion | null;
  communicationFixed: boolean;
  rescueProgress: number;
  survivalTime: number;
  correctChoices: number;
  wrongChoices: number;
  knowledgePoints: number;
  rescuedTeammates: number;
  exploredRooms: string[];
  rating: RatingGrade | null;
}

interface GameActions {
  startGame: (scenario: ScenarioType, difficulty: Difficulty, className: string) => void;
  changeRoom: (roomId: string) => void;
  triggerEvent: () => void;
  completeQuiz: (isCorrect: boolean, questionId: string) => void;
  addScore: (points: number) => void;
  unlockBadge: (badgeId: string) => void;
  recordChoice: (choice: ChoiceHistory) => void;
  finishGame: () => void;
  saveProgress: () => void;
  loadProgress: () => void;
  resetGame: () => void;
  setCurrentEvent: (event: GameEvent | null) => void;
  setCurrentQuiz: (quiz: QuizQuestion | null) => void;
  fixCommunication: () => void;
  setTimeRemaining: (time: number) => void;
  setPhase: (phase: GamePhase) => void;
  addKnowledgePoint: () => void;
  rescueTeammate: () => void;
  setRating: (rating: RatingGrade) => void;
}

const initialState: GameState = {
  scenario: null,
  difficulty: 'normal',
  className: null,
  score: 0,
  timeRemaining: 0,
  phase: 'exploration',
  currentRoom: null,
  isCompleted: false,
  unlockedBadges: [],
  choiceHistory: [],
  currentEvent: null,
  currentQuiz: null,
  communicationFixed: false,
  rescueProgress: 0,
  survivalTime: 0,
  correctChoices: 0,
  wrongChoices: 0,
  knowledgePoints: 0,
  rescuedTeammates: 0,
  exploredRooms: [],
  rating: null,
};

export const useGameStore = create<GameState & GameActions>()(
  persist(
    (set, get) => ({
      ...initialState,

      startGame: (scenario, difficulty, className) => {
        set({
          scenario,
          difficulty,
          className,
          score: 0,
          timeRemaining: 1800,
          phase: 'exploration',
          isCompleted: false,
          choiceHistory: [],
          currentEvent: null,
          currentQuiz: null,
          communicationFixed: false,
          rescueProgress: 0,
          survivalTime: 0,
          correctChoices: 0,
          wrongChoices: 0,
          knowledgePoints: 0,
          rescuedTeammates: 0,
          exploredRooms: ['classroom'],
          rating: null,
        });
      },

      changeRoom: (roomId) => {
        const { currentRoom } = get();
        if (currentRoom && currentRoom.id === roomId) return;
        set({
          currentRoom: {
            id: roomId,
            name: roomId,
            type: 'unknown',
            isExplored: true,
            isCurrent: true,
            x: 0,
            y: 0,
            items: [],
            neighbors: [],
          },
        });
      },

      triggerEvent: () => {
        set({ phase: 'event' });
      },

      completeQuiz: (isCorrect, questionId) => {
        const { score } = get();
        if (isCorrect) {
          set({
            score: score + 10,
            phase: 'exploration',
            correctChoices: get().correctChoices + 1,
          });
          get().addKnowledgePoint();
        } else {
          set({ phase: 'exploration', wrongChoices: get().wrongChoices + 1 });
        }
        get().recordChoice({
          id: `choice_${Date.now()}`,
          timestamp: Date.now(),
          eventId: questionId,
          eventTitle: '',
          selectedOption: '',
          isCorrect,
          consequence: '',
          roomId: get().currentRoom?.id || '',
        });
      },

      addScore: (points) => {
        set((state) => ({ score: state.score + points }));
      },

      unlockBadge: (badgeId) => {
        set((state) => ({
          unlockedBadges: state.unlockedBadges.includes(badgeId)
            ? state.unlockedBadges
            : [...state.unlockedBadges, badgeId],
        }));
      },

      recordChoice: (choice) => {
        set((state) => ({
          choiceHistory: [...state.choiceHistory, choice],
        }));
      },

      finishGame: () => {
        set({ isCompleted: true, phase: 'result' });
      },

      saveProgress: () => {
        get();
      },

      loadProgress: () => {
        const saved = localStorage.getItem('game-storage');
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            if (parsed.state) {
              set(parsed.state);
            }
          } catch (e) {
            console.error('Failed to load progress:', e);
          }
        }
      },

      resetGame: () => {
        set(initialState);
      },

      setCurrentEvent: (event) => {
        set({ currentEvent: event, phase: event ? 'event' : 'exploration' });
      },

      setCurrentQuiz: (quiz) => {
        set({ currentQuiz: quiz, phase: quiz ? 'quiz' : 'exploration' });
      },

      fixCommunication: () => {
        set({ communicationFixed: true, rescueProgress: 100 });
        get().addScore(50);
      },

      setTimeRemaining: (time) => {
        set({ timeRemaining: time });
      },

      setPhase: (phase) => {
        set({ phase });
      },

      addKnowledgePoint: () => {
        set((state) => ({ knowledgePoints: state.knowledgePoints + 1 }));
      },

      rescueTeammate: () => {
        set((state) => ({ rescuedTeammates: state.rescuedTeammates + 1 }));
        get().addScore(30);
      },

      setRating: (rating) => {
        set({ rating });
      },
    }),
    {
      name: 'game-storage',
      partialize: (state) => ({
        scenario: state.scenario,
        difficulty: state.difficulty,
        className: state.className,
        score: state.score,
        timeRemaining: state.timeRemaining,
        phase: state.phase,
        currentRoom: state.currentRoom,
        isCompleted: state.isCompleted,
        unlockedBadges: state.unlockedBadges,
        choiceHistory: state.choiceHistory,
        communicationFixed: state.communicationFixed,
        rescueProgress: state.rescueProgress,
        survivalTime: state.survivalTime,
        correctChoices: state.correctChoices,
        wrongChoices: state.wrongChoices,
        knowledgePoints: state.knowledgePoints,
        rescuedTeammates: state.rescuedTeammates,
        exploredRooms: state.exploredRooms,
        rating: state.rating,
      }),
    }
  )
);
