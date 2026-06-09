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
  QuizRecord,
  CollectedItemRecord,
} from '@/types';

interface UnlockedBadgeRecord {
  badgeId: string;
  unlockedAt: number;
}

interface GameState {
  scenario: ScenarioType | null;
  difficulty: Difficulty;
  className: string | null;
  score: number;
  timeRemaining: number;
  phase: GamePhase;
  currentRoom: MapRoom | null;
  isCompleted: boolean;
  unlockedBadges: UnlockedBadgeRecord[];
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
  quizRecords: QuizRecord[];
  collectedItems: CollectedItemRecord[];
  consecutiveCorrectAnswers: number;
  totalItemsCollected: number;
  startTime: number | null;
}

interface GameActions {
  startGame: (scenario: ScenarioType, difficulty: Difficulty, className: string) => void;
  changeRoom: (roomId: string) => void;
  triggerEvent: () => void;
  completeQuiz: (
    isCorrect: boolean,
    questionId: string,
    selectedIndex: number,
    timeTaken: number
  ) => void;
  addScore: (points: number) => void;
  unlockBadge: (badgeId: string) => void;
  checkAndUnlockBadges: () => void;
  getBadgeUnlockTime: (badgeId: string) => number | null;
  recordChoice: (choice: ChoiceHistory) => void;
  recordQuiz: (record: QuizRecord) => void;
  collectItem: (roomId: string, itemId: string) => void;
  hasCollectedItem: (roomId: string, itemId: string) => boolean;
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
  rescueTeammate: (teammateId: string) => void;
  setRating: (rating: RatingGrade) => void;
  incrementConsecutiveCorrect: () => void;
  resetConsecutiveCorrect: () => void;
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
  unlockedBadges: [] as UnlockedBadgeRecord[],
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
  quizRecords: [],
  collectedItems: [],
  consecutiveCorrectAnswers: 0,
  totalItemsCollected: 0,
  startTime: null,
};

const BADGE_CONDITIONS: Record<string, (state: GameState) => boolean> = {
  'survivalMaster': (s) => s.score >= 800,
  'knowledgeExpert': (s) => s.knowledgePoints >= 5,
  'teamLeader': (s) => s.rescuedTeammates >= 3,
  'firstAidExpert': (s) => s.rescuedTeammates >= 2,
  'quickResponse': (s) => s.consecutiveCorrectAnswers >= 5,
  'perfectClear': (s) => s.wrongChoices === 0 && s.correctChoices >= 5,
  'explorer': (s) => s.exploredRooms.length >= 6,
  'safetyOfficer': (s) => {
    if (!s.scenario) return false;
    const scenarioItems = s.collectedItems.filter(c => c.scenario === s.scenario);
    return scenarioItems.length >= 9;
  },
};

export const useGameStore = create<GameState & GameActions>()(
  persist(
    (set, get) => ({
      ...initialState,

      startGame: (scenario, difficulty, className) => {
        const now = Date.now();
        const existingCollectedItems = get().collectedItems;
        const scenarioItems = existingCollectedItems.filter(c => c.scenario === scenario);
        
        const playerState = localStorage.getItem('player-storage');
        let rescuedCount = 0;
        if (playerState) {
          try {
            const parsed = JSON.parse(playerState);
            if (parsed.state && parsed.state.rescuedTeammateIds) {
              rescuedCount = parsed.state.rescuedTeammateIds.length;
            }
          } catch (e) {
            console.error('Failed to parse player state:', e);
          }
        }
        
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
          rescuedTeammates: rescuedCount,
          exploredRooms: ['classroom'],
          rating: null,
          quizRecords: [],
          collectedItems: existingCollectedItems,
          consecutiveCorrectAnswers: 0,
          totalItemsCollected: scenarioItems.length,
          startTime: now,
          currentRoom: {
            id: 'classroom',
            name: '教室',
            type: 'safe',
            isExplored: true,
            isCurrent: true,
            x: 0,
            y: 0,
            items: [],
            neighbors: ['hallway'],
          },
        });
      },

      changeRoom: (roomId) => {
        const { currentRoom, exploredRooms } = get();
        if (currentRoom && currentRoom.id === roomId) return;

        const newExploredRooms = exploredRooms.includes(roomId)
          ? exploredRooms
          : [...exploredRooms, roomId];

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
          exploredRooms: newExploredRooms,
          survivalTime: get().survivalTime + 1,
        });

        get().checkAndUnlockBadges();
      },

      triggerEvent: () => {
        set({ phase: 'event' });
      },

      completeQuiz: (isCorrect, _questionId, _selectedIndex, _timeTaken) => {
        if (isCorrect) {
          set({
            score: get().score + 10,
            phase: 'exploration',
            correctChoices: get().correctChoices + 1,
          });
          get().addKnowledgePoint();
          get().incrementConsecutiveCorrect();
        } else {
          set({
            phase: 'exploration',
            wrongChoices: get().wrongChoices + 1,
          });
          get().resetConsecutiveCorrect();
        }
        get().checkAndUnlockBadges();
      },

      addScore: (points) => {
        set((state) => ({ score: state.score + points }));
        get().checkAndUnlockBadges();
      },

      unlockBadge: (badgeId) => {
        set((state) => ({
          unlockedBadges: state.unlockedBadges.some(b => b.badgeId === badgeId)
            ? state.unlockedBadges
            : [...state.unlockedBadges, { badgeId, unlockedAt: Date.now() }],
        }));
      },

      checkAndUnlockBadges: () => {
        const state = get();
        Object.entries(BADGE_CONDITIONS).forEach(([badgeId, condition]) => {
          if (!state.unlockedBadges.some(b => b.badgeId === badgeId) && condition(state)) {
            get().unlockBadge(badgeId);
          }
        });
      },

      getBadgeUnlockTime: (badgeId) => {
        const record = get().unlockedBadges.find(b => b.badgeId === badgeId);
        return record ? record.unlockedAt : null;
      },

      recordChoice: (choice) => {
        set((state) => ({
          choiceHistory: [...state.choiceHistory, choice],
        }));
      },

      recordQuiz: (record) => {
        set((state) => ({
          quizRecords: [...state.quizRecords, record],
        }));
      },

      collectItem: (roomId, itemId) => {
        const { collectedItems, scenario } = get();
        if (!scenario) return;
        
        const alreadyCollected = collectedItems.some(
          (c) => c.scenario === scenario && c.roomId === roomId && c.itemId === itemId
        );
        if (alreadyCollected) return;

        set((state) => ({
          collectedItems: [
            ...state.collectedItems,
            { scenario, roomId, itemId, collectedAt: Date.now() },
          ],
          totalItemsCollected: state.totalItemsCollected + 1,
        }));
        get().checkAndUnlockBadges();
      },

      hasCollectedItem: (roomId, itemId) => {
        const { collectedItems, scenario } = get();
        if (!scenario) return false;
        return collectedItems.some(
          (c) => c.scenario === scenario && c.roomId === roomId && c.itemId === itemId
        );
      },

      finishGame: () => {
        set({ isCompleted: true, phase: 'result' });
        get().checkAndUnlockBadges();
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

      rescueTeammate: (teammateId) => {
        const playerState = localStorage.getItem('player-storage');
        let rescuedIds: string[] = [];
        if (playerState) {
          try {
            const parsed = JSON.parse(playerState);
            if (parsed.state && parsed.state.rescuedTeammateIds) {
              rescuedIds = parsed.state.rescuedTeammateIds;
            }
          } catch (e) {
            console.error('Failed to parse player state:', e);
          }
        }
        if (rescuedIds.includes(teammateId)) {
          return;
        }
        set((state) => ({ rescuedTeammates: state.rescuedTeammates + 1 }));
        get().addScore(30);
        get().checkAndUnlockBadges();
      },

      setRating: (rating) => {
        set({ rating });
      },

      incrementConsecutiveCorrect: () => {
        set((state) => ({
          consecutiveCorrectAnswers: state.consecutiveCorrectAnswers + 1,
        }));
      },

      resetConsecutiveCorrect: () => {
        set({ consecutiveCorrectAnswers: 0 });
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
        unlockedBadges: state.unlockedBadges.map(b => ({ badgeId: b.badgeId, unlockedAt: b.unlockedAt })),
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
        quizRecords: state.quizRecords,
        collectedItems: state.collectedItems,
        consecutiveCorrectAnswers: state.consecutiveCorrectAnswers,
        totalItemsCollected: state.totalItemsCollected,
        startTime: state.startTime,
      }),
    }
  )
);
