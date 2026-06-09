import { create } from 'zustand';
import type {
  Scenario,
  QuizQuestion,
  GameEvent,
  Item,
  Badge,
  ClassRanking,
  ScenarioType,
} from '@/types';

import fireScenario from '@/data/scenarios/fire.json';
import earthquakeScenario from '@/data/scenarios/earthquake.json';
import rainstormScenario from '@/data/scenarios/rainstorm.json';

import fireQuestions from '@/data/questions/fire.json';
import earthquakeQuestions from '@/data/questions/earthquake.json';
import rainstormQuestions from '@/data/questions/rainstorm.json';

import itemsData from '@/data/items.json';
import badgesData from '@/data/badges.json';
import classRankingsData from '@/data/classRankings.json';

interface DataState {
  scenarios: Scenario[];
  questions: QuizQuestion[];
  events: GameEvent[];
  items: Item[];
  badges: Badge[];
  classRankings: ClassRanking[];
  isLoaded: boolean;
}

interface DataActions {
  loadAllData: () => void;
  getScenarioById: (id: string) => Scenario | undefined;
  getQuestionsByScenario: (scenario: ScenarioType) => QuizQuestion[];
  getRandomQuestion: (scenario: ScenarioType) => QuizQuestion | undefined;
  getItemsByRoom: (roomId: string, scenario?: ScenarioType) => Item[];
  getItemsByScenarioAndRoom: (scenario: ScenarioType, roomId: string) => Item[];
  getRoomsByScenario: (scenario: ScenarioType) => Array<{ id: string; name: string; type: string; items: string[]; neighbors: string[]; dangerTip?: string }>;
  getItemById: (id: string) => Item | undefined;
  getBadgeById: (id: string) => Badge | undefined;
}

const initialState: DataState = {
  scenarios: [],
  questions: [],
  events: [],
  items: [],
  badges: [],
  classRankings: [],
  isLoaded: false,
};

export const useDataStore = create<DataState & DataActions>()((set, get) => ({
  ...initialState,

  loadAllData: () => {
    const scenarios: Scenario[] = [
      {
        id: 'fire',
        type: 'fire',
        name: fireScenario.name,
        description: fireScenario.description,
        difficulty: 'hard',
        estimatedDuration: fireScenario.estimatedDuration,
        icon: '🔥',
        coverImage: '',
      },
      {
        id: 'earthquake',
        type: 'earthquake',
        name: earthquakeScenario.name,
        description: earthquakeScenario.description,
        difficulty: 'normal',
        estimatedDuration: earthquakeScenario.estimatedDuration,
        icon: '🌋',
        coverImage: '',
      },
      {
        id: 'rainstorm',
        type: 'rainstorm',
        name: rainstormScenario.name,
        description: rainstormScenario.description,
        difficulty: 'easy',
        estimatedDuration: rainstormScenario.estimatedDuration,
        icon: '🌧️',
        coverImage: '',
      },
    ];

    const allQuestions: QuizQuestion[] = [
      ...fireQuestions.map((q: Record<string, unknown>) => ({
        id: q.id as string,
        scenario: 'fire' as ScenarioType,
        difficulty: 'normal' as const,
        question: q.question as string,
        options: q.options as string[],
        correctIndex: q.correctIndex as number,
        explanation: q.explanation as string,
        knowledgePoint: q.knowledgePoint as string,
        timeLimit: 30,
        scoreReward: 10,
        healthPenalty: 10,
        category: 'knowledge' as const,
      })),
      ...earthquakeQuestions.map((q: Record<string, unknown>) => ({
        id: q.id as string,
        scenario: 'earthquake' as ScenarioType,
        difficulty: 'normal' as const,
        question: q.question as string,
        options: q.options as string[],
        correctIndex: q.correctIndex as number,
        explanation: q.explanation as string,
        knowledgePoint: q.knowledgePoint as string,
        timeLimit: 30,
        scoreReward: 10,
        healthPenalty: 10,
        category: 'knowledge' as const,
      })),
      ...rainstormQuestions.map((q: Record<string, unknown>) => ({
        id: q.id as string,
        scenario: 'rainstorm' as ScenarioType,
        difficulty: 'normal' as const,
        question: q.question as string,
        options: q.options as string[],
        correctIndex: q.correctIndex as number,
        explanation: q.explanation as string,
        knowledgePoint: q.knowledgePoint as string,
        timeLimit: 30,
        scoreReward: 10,
        healthPenalty: 10,
        category: 'knowledge' as const,
      })),
    ];

    const items: Item[] = itemsData.map((item: Record<string, unknown>) => {
      const effectType = ((item.effect as Record<string, unknown>)?.type as string) || 'health';
      const validEffectTypes = ['health', 'stamina', 'morale', 'time', 'teammate_health', 'score'] as const;
      const mappedType = validEffectTypes.includes(effectType as typeof validEffectTypes[number])
        ? (effectType as typeof validEffectTypes[number])
        : 'health';
      return {
        id: item.id as string,
        name: item.name as string,
        emoji: item.emoji as string,
        description: item.description as string,
        category: 'tool' as const,
        rarity: 'common' as const,
        maxStack: (item.maxStack as number) || 1,
        effects: [
          {
            type: mappedType,
            value: ((item.effect as Record<string, unknown>)?.value as number) || 0,
          },
        ],
        usable: true,
      };
    });

    const badges: Badge[] = badgesData.map((badge: Record<string, unknown>) => ({
      id: badge.id as string,
      name: badge.name as string,
      description: badge.description as string,
      icon: badge.emoji as string,
      unlocked: false,
      requirement: badge.condition as string,
      rarity: 'common' as const,
    }));

    const classRankings: ClassRanking[] = classRankingsData.map(
      (cr: Record<string, unknown>, index: number) => ({
        rank: index + 1,
        className: cr.className as string,
        averageScore: cr.averageScore as number,
        playerCount: (cr.studentCount as number) || 0,
        bestScore: 0,
      })
    );

    set({
      scenarios,
      questions: allQuestions,
      items,
      badges,
      classRankings,
      isLoaded: true,
    });
  },

  getScenarioById: (id) => {
    const { scenarios } = get();
    return scenarios.find((s) => s.id === id);
  },

  getQuestionsByScenario: (scenario) => {
    const { questions } = get();
    return questions.filter((q) => q.scenario === scenario);
  },

  getRandomQuestion: (scenario) => {
    const scenarioQuestions = get().getQuestionsByScenario(scenario);
    if (scenarioQuestions.length === 0) return undefined;
    const randomIndex = Math.floor(Math.random() * scenarioQuestions.length);
    return scenarioQuestions[randomIndex];
  },

  getItemsByRoom: (roomId, scenario) => {
    const { items } = get();
    
    if (scenario) {
      const scenarioRooms = get().getRoomsByScenario(scenario);
      const room = scenarioRooms.find((r: Record<string, unknown>) => r.id === roomId);
      if (!room || !room.items) return [];
      const roomItemIds = room.items as string[];
      return items.filter((item) => roomItemIds.includes(item.id));
    }
    
    const allRooms = [
      ...(fireScenario.rooms || []),
      ...(earthquakeScenario.rooms || []),
      ...(rainstormScenario.rooms || []),
    ];
    const room = allRooms.find((r: Record<string, unknown>) => r.id === roomId);
    if (!room || !room.items) return [];
    const roomItemIds = room.items as string[];
    return items.filter((item) => roomItemIds.includes(item.id));
  },

  getItemsByScenarioAndRoom: (scenario, roomId) => {
    return get().getItemsByRoom(roomId, scenario);
  },

  getRoomsByScenario: (scenario) => {
    const scenarioMap: Record<ScenarioType, typeof fireScenario> = {
      fire: fireScenario as typeof fireScenario,
      earthquake: earthquakeScenario as typeof fireScenario,
      rainstorm: rainstormScenario as typeof fireScenario,
    };
    const data = scenarioMap[scenario];
    return (data?.rooms as Array<{ id: string; name: string; type: string; items: string[]; neighbors: string[]; dangerTip?: string }>) || [];
  },

  getItemById: (id) => {
    const { items } = get();
    return items.find((item) => item.id === id);
  },

  getBadgeById: (id) => {
    const { badges } = get();
    return badges.find((badge) => badge.id === id);
  },
}));
